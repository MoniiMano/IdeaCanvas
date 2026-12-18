"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { BoardCard } from "@/features/boards/components/BoardCard";
import { boardTypeLabels, boardTypes, type Board, type BoardType } from "@/features/boards/types/board";
import { filterBoards, paginate, sortBoards, type BoardSort } from "@/features/boards/utils/board-view";
import { useUiStore } from "@/store/ui-store";

const PAGE_SIZE = 12;

interface BoardCollectionProps {
  boards: Board[];
  mode?: "active" | "trash";
  emptyTitle: string;
  emptyDescription: string;
}

export function BoardCollection({ boards, mode = "active", emptyTitle, emptyDescription }: BoardCollectionProps) {
  const openCreate = useUiStore((state) => state.openCreate);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<BoardSort>("updated");
  const [type, setType] = useState<BoardType | "all">("all");
  const [page, setPage] = useState(1);

  const visible = useMemo(() => {
    const filtered = filterBoards(boards, query, type);
    return sortBoards(filtered, sort);
  }, [boards, query, sort, type]);

  const paged = paginate(visible, page, PAGE_SIZE);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search boards</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-subtle" />
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Search by title or description"
            className="h-10 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm outline-none focus:border-accent"
          />
        </label>
        <div className="flex gap-2">
          <select
            aria-label="Filter by type"
            value={type}
            onChange={(event) => {
              setType(event.target.value as BoardType | "all");
              setPage(1);
            }}
            className="h-10 rounded-lg border border-border bg-surface px-3 text-sm"
          >
            <option value="all">All types</option>
            {boardTypes.map((boardType) => (
              <option key={boardType} value={boardType}>
                {boardTypeLabels[boardType]}
              </option>
            ))}
          </select>
          <select
            aria-label="Sort boards"
            value={sort}
            onChange={(event) => setSort(event.target.value as BoardSort)}
            className="h-10 rounded-lg border border-border bg-surface px-3 text-sm"
          >
            <option value="updated">Last modified</option>
            <option value="title">Title</option>
            <option value="nodes">Node count</option>
          </select>
        </div>
      </div>

      {paged.items.length === 0 ? (
        <EmptyState
          title={query || type !== "all" ? "No boards match" : emptyTitle}
          description={
            query || type !== "all"
              ? "Try a different title, description, or board type."
              : emptyDescription
          }
          action={
            mode === "active" && !query ? (
              <Button variant="primary" onClick={() => openCreate(null)}>
                Create a board
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {paged.items.map((board) => (
            <BoardCard key={board.id} board={board} mode={mode} />
          ))}
        </div>
      )}

      {paged.pages > 1 ? (
        <div className="flex items-center justify-between text-sm text-muted">
          <span>
            Page {paged.page} of {paged.pages}
          </span>
          <div className="flex gap-2">
            <Button size="sm" disabled={paged.page === 1} onClick={() => setPage((current) => current - 1)}>
              Previous
            </Button>
            <Button size="sm" disabled={paged.page === paged.pages} onClick={() => setPage((current) => current + 1)}>
              Next
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
