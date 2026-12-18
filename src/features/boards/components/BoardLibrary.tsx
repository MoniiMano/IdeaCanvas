"use client";

import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { BoardCollection } from "@/features/boards/components/BoardCollection";
import { ImportBoardButton } from "@/features/boards/components/ImportBoardButton";
import { useBoards } from "@/features/boards/hooks/use-boards";

interface BoardLibraryProps {
  title: string;
  description: string;
  mode: "active" | "starred" | "trash";
}

export function BoardLibrary({ title, description, mode }: BoardLibraryProps) {
  const query = useBoards();
  const boards = (query.data ?? []).filter((board) => {
    if (mode === "trash") return board.trashed;
    if (mode === "starred") return board.starred && !board.trashed;
    return !board.trashed;
  });

  const empty = {
    active: {
      title: "No boards yet",
      description: "Create a board to start arranging ideas. Sample boards appear the first time this browser opens IdeaCanvas.",
    },
    starred: {
      title: "No starred boards",
      description: "Star a board from its card menu when you want it close by.",
    },
    trash: {
      title: "Trash is empty",
      description: "Boards you remove stay here until you restore them or delete them forever.",
    },
  }[mode];

  return (
    <>
      <PageHeader title={title} description={description} action={mode === "trash" ? "none" : "create"} />
      <div className="flex flex-col gap-4 px-4 py-6 sm:px-6">
        {mode === "active" ? <ImportBoardButton /> : null}
        {query.isLoading ? <p className="text-sm text-muted">Loading boards…</p> : null}
        {query.isError ? (
          <EmptyState
            title="Boards could not be opened"
            description="The local database did not respond."
            action={<Button onClick={() => void query.refetch()}>Try again</Button>}
          />
        ) : null}
        {!query.isLoading && !query.isError ? (
          <BoardCollection
            boards={boards}
            mode={mode === "trash" ? "trash" : "active"}
            emptyTitle={empty.title}
            emptyDescription={empty.description}
          />
        ) : null}
      </div>
    </>
  );
}
