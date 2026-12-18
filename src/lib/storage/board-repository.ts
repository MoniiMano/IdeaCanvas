import type { Board, CreateBoardInput } from "@/features/boards/types/board";

export interface BoardRepository {
  list(): Promise<Board[]>;
  get(id: string): Promise<Board | null>;
  create(input: CreateBoardInput): Promise<Board>;
  save(board: Board): Promise<Board>;
  touch(id: string): Promise<Board | null>;
  duplicate(id: string): Promise<Board | null>;
  rename(id: string, title: string, description: string): Promise<Board | null>;
  setStarred(id: string, starred: boolean): Promise<Board | null>;
  trash(id: string): Promise<void>;
  restore(id: string): Promise<void>;
  removePermanent(id: string): Promise<void>;
  importBoard(board: Board): Promise<Board>;
  reset(): Promise<void>;
}
