"use client";

import { useCallback, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

import type { Board } from "@/features/boards/types/board";
import { boardKeys } from "@/features/boards/services/board-keys";
import { useCanvasStore } from "@/features/canvas/store/canvas-store";
import { boardRepository } from "@/lib/storage/indexed-db-board-repository";

export function useAutosave() {
  const revision = useCanvasStore((state) => state.revision);
  const boardId = useCanvasStore((state) => state.boardId);
  const queryClient = useQueryClient();

  const flush = useCallback(async () => {
    const state = useCanvasStore.getState();
    const board = state.toBoard();
    if (!board || state.revision === state.savedRevision) return;
    const savingRevision = state.revision;
    state.setSaveStatus("saving");
    try {
      const saved = await boardRepository.save(board);
      useCanvasStore.getState().markSaved(savingRevision);
      queryClient.setQueryData(boardKeys.detail(saved.id), saved);
      queryClient.setQueryData<Board[]>(boardKeys.list, (current) =>
        current?.map((item) => (item.id === saved.id ? saved : item)),
      );
    } catch {
      if (useCanvasStore.getState().boardId === board.id) {
        useCanvasStore.getState().setSaveStatus("error");
      }
    }
  }, [queryClient]);

  useEffect(() => {
    if (!boardId || revision === 0) return;
    const timer = window.setTimeout(() => {
      void flush();
    }, 700);
    return () => window.clearTimeout(timer);
  }, [boardId, flush, revision]);

  useEffect(() => {
    return () => {
      void flush();
    };
  }, [flush]);

  return { saveNow: flush };
}
