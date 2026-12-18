import type { Board, BoardType } from "@/features/boards/types/board";

export type BoardSort = "updated" | "title" | "nodes";

export function sortBoards(boards: Board[], sort: BoardSort): Board[] {
  const copy = [...boards];
  if (sort === "title") {
    return copy.sort((left, right) => left.title.localeCompare(right.title));
  }
  if (sort === "nodes") {
    return copy.sort((left, right) => right.nodes.length - left.nodes.length);
  }
  return copy.sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
}

export function filterBoards(boards: Board[], query: string, type: BoardType | "all"): Board[] {
  const needle = query.trim().toLowerCase();
  return boards.filter((board) => {
    const matchesType = type === "all" || board.type === type;
    const matchesQuery =
      needle.length === 0 ||
      board.title.toLowerCase().includes(needle) ||
      board.description.toLowerCase().includes(needle);
    return matchesType && matchesQuery;
  });
}

export function paginate<T>(items: T[], page: number, pageSize: number): { items: T[]; pages: number; page: number } {
  const pages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(Math.max(page, 1), pages);
  const start = (safePage - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), pages, page: safePage };
}
