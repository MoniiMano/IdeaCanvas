import { createId } from "@/lib/helpers/id";
import { defaultBoardSettings, type Board } from "@/features/boards/types/board";
import { createSeedBoards } from "@/features/boards/data/seed-boards";
import { instantiateTemplate } from "@/features/templates/utils/instantiate";
import { getTemplate } from "@/features/templates/data/templates";
import type { BoardRepository } from "@/lib/storage/board-repository";
import { getDatabase } from "@/lib/storage/database";

const SEEDED_KEY = "seeded";

let seedPromise: Promise<void> | null = null;

async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      const database = await getDatabase();
      const seeded = await database.get("meta", SEEDED_KEY);
      if (seeded === "true") return;

      const transaction = database.transaction(["boards", "meta"], "readwrite");
      for (const board of createSeedBoards()) {
        await transaction.objectStore("boards").put(board);
      }
      await transaction.objectStore("meta").put("true", SEEDED_KEY);
      await transaction.done;
    })().catch((error: unknown) => {
      seedPromise = null;
      throw error;
    });
  }

  await seedPromise;
}

function timestamp(): string {
  return new Date().toISOString();
}

export const boardRepository: BoardRepository = {
  async list() {
    await ensureSeeded();
    const database = await getDatabase();
    const boards = await database.getAll("boards");
    return boards.sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  },

  async get(id) {
    await ensureSeeded();
    const database = await getDatabase();
    return (await database.get("boards", id)) ?? null;
  },

  async create(input) {
    await ensureSeeded();
    const template = input.templateId ? getTemplate(input.templateId) : undefined;
    const graph = template ? instantiateTemplate(template) : { nodes: [], edges: [] };
    const now = timestamp();
    const board: Board = {
      id: createId("board"),
      title: input.title.trim(),
      description: input.description.trim(),
      type: input.type,
      nodes: graph.nodes,
      edges: graph.edges,
      templateId: template?.id ?? null,
      starred: false,
      trashed: false,
      createdAt: now,
      updatedAt: now,
      lastOpenedAt: now,
      settings: { ...defaultBoardSettings },
    };
    const database = await getDatabase();
    await database.put("boards", board);
    return board;
  },

  async save(board) {
    const database = await getDatabase();
    const existing = await database.get("boards", board.id);
    const now = timestamp();
    const next: Board = {
      ...board,
      title: board.title.trim() || "Untitled board",
      createdAt: existing?.createdAt ?? board.createdAt,
      lastOpenedAt: existing?.lastOpenedAt && existing.lastOpenedAt > board.lastOpenedAt
        ? existing.lastOpenedAt
        : board.lastOpenedAt,
      updatedAt: now,
    };
    await database.put("boards", next);
    return next;
  },

  async touch(id) {
    const database = await getDatabase();
    const board = await database.get("boards", id);
    if (!board) return null;
    const next = { ...board, lastOpenedAt: timestamp() };
    await database.put("boards", next);
    return next;
  },

  async duplicate(id) {
    const database = await getDatabase();
    const board = await database.get("boards", id);
    if (!board) return null;
    const now = timestamp();
    const copy: Board = {
      ...structuredClone(board),
      id: createId("board"),
      title: `${board.title} copy`,
      starred: false,
      trashed: false,
      createdAt: now,
      updatedAt: now,
      lastOpenedAt: now,
    };
    await database.put("boards", copy);
    return copy;
  },

  async rename(id, title, description) {
    const database = await getDatabase();
    const board = await database.get("boards", id);
    if (!board) return null;
    const next = {
      ...board,
      title: title.trim() || "Untitled board",
      description: description.trim(),
      updatedAt: timestamp(),
    };
    await database.put("boards", next);
    return next;
  },

  async setStarred(id, starred) {
    const database = await getDatabase();
    const board = await database.get("boards", id);
    if (!board) return null;
    const next = { ...board, starred, updatedAt: timestamp() };
    await database.put("boards", next);
    return next;
  },

  async trash(id) {
    const database = await getDatabase();
    const board = await database.get("boards", id);
    if (!board) return;
    await database.put("boards", { ...board, trashed: true, starred: false, updatedAt: timestamp() });
  },

  async restore(id) {
    const database = await getDatabase();
    const board = await database.get("boards", id);
    if (!board) return;
    await database.put("boards", { ...board, trashed: false, updatedAt: timestamp() });
  },

  async removePermanent(id) {
    const database = await getDatabase();
    await database.delete("boards", id);
  },

  async importBoard(board) {
    const database = await getDatabase();
    await database.put("boards", board);
    return board;
  },

  async reset() {
    const database = await getDatabase();
    const transaction = database.transaction(["boards", "meta"], "readwrite");
    await transaction.objectStore("boards").clear();
    await transaction.objectStore("meta").delete(SEEDED_KEY);
    await transaction.done;
    seedPromise = null;
    await ensureSeeded();
  },
};
