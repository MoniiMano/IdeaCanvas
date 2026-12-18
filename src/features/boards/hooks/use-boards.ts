"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { Board, CreateBoardInput } from "@/features/boards/types/board";
import { boardKeys } from "@/features/boards/services/board-keys";
import { boardRepository } from "@/lib/storage/indexed-db-board-repository";

function replaceBoard(boards: Board[] | undefined, next: Board): Board[] {
  const current = boards ?? [];
  const exists = current.some((board) => board.id === next.id);
  const updated = exists ? current.map((board) => (board.id === next.id ? next : board)) : [next, ...current];
  return updated.sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
}

export function useBoards() {
  return useQuery({
    queryKey: boardKeys.list,
    queryFn: () => boardRepository.list(),
  });
}

export function useBoard(id: string) {
  return useQuery({
    queryKey: boardKeys.detail(id),
    queryFn: () => boardRepository.get(id),
  });
}

export function useBoardActions() {
  const queryClient = useQueryClient();

  function write(board: Board) {
    queryClient.setQueryData<Board[]>(boardKeys.list, (current) => replaceBoard(current, board));
    queryClient.setQueryData(boardKeys.detail(board.id), board);
  }

  const createBoard = useMutation({
    mutationFn: (input: CreateBoardInput) => boardRepository.create(input),
    onSuccess: write,
  });

  const renameBoard = useMutation({
    mutationFn: (input: { id: string; title: string; description: string }) =>
      boardRepository.rename(input.id, input.title, input.description),
    onSuccess: (board) => {
      if (board) write(board);
    },
  });

  const duplicateBoard = useMutation({
    mutationFn: (id: string) => boardRepository.duplicate(id),
    onSuccess: (board) => {
      if (board) write(board);
    },
  });

  const starBoard = useMutation({
    mutationFn: (input: { id: string; starred: boolean }) => boardRepository.setStarred(input.id, input.starred),
    onSuccess: (board) => {
      if (board) write(board);
    },
  });

  const trashBoard = useMutation({
    mutationFn: (id: string) => boardRepository.trash(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: boardKeys.list });
    },
  });

  const restoreBoard = useMutation({
    mutationFn: (id: string) => boardRepository.restore(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: boardKeys.list });
    },
  });

  const removeBoard = useMutation({
    mutationFn: (id: string) => boardRepository.removePermanent(id),
    onSuccess: async (_result, id) => {
      queryClient.setQueryData<Board[]>(boardKeys.list, (current) => current?.filter((board) => board.id !== id));
      queryClient.removeQueries({ queryKey: boardKeys.detail(id) });
    },
  });

  const importBoard = useMutation({
    mutationFn: (board: Board) => boardRepository.importBoard(board),
    onSuccess: write,
  });

  const resetLibrary = useMutation({
    mutationFn: () => boardRepository.reset(),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: boardKeys.list });
    },
  });

  return {
    createBoard,
    renameBoard,
    duplicateBoard,
    starBoard,
    trashBoard,
    restoreBoard,
    removeBoard,
    importBoard,
    resetLibrary,
  };
}
