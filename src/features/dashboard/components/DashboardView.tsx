"use client";

import Link from "next/link";
import { X } from "lucide-react";

import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { BoardCard } from "@/features/boards/components/BoardCard";
import { useBoards } from "@/features/boards/hooks/use-boards";
import { boardTemplates } from "@/features/templates/data/templates";
import { useProfileStore } from "@/features/profile/profile-store";
import { useUiStore } from "@/store/ui-store";

function greeting(name: string): string {
  const hour = new Date().getHours();
  const part = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  return name ? `${part}, ${name}` : part;
}

export function DashboardView() {
  const boardsQuery = useBoards();
  const displayName = useProfileStore((state) => state.displayName);
  const hintsDismissed = useUiStore((state) => state.hintsDismissed);
  const dismissHints = useUiStore((state) => state.dismissHints);
  const openCreate = useUiStore((state) => state.openCreate);
  const boards = (boardsQuery.data ?? []).filter((board) => !board.trashed);
  const recent = [...boards].sort((left, right) => right.lastOpenedAt.localeCompare(left.lastOpenedAt)).slice(0, 4);
  const starred = boards.filter((board) => board.starred).slice(0, 3);

  return (
    <>
      <PageHeader
        title={greeting(displayName)}
        description="Capture a rough idea, arrange it on the canvas, and turn the useful parts into a plan."
      />
      <div className="flex flex-col gap-8 px-4 py-6 sm:px-6">
        {boardsQuery.isLoading ? <p className="text-sm text-muted">Loading boards…</p> : null}
        {boardsQuery.isError ? (
          <EmptyState
            title="Boards could not be opened"
            description="IndexedDB did not respond. Refresh the page. If this keeps happening, check that this browser allows site data."
            action={<Button onClick={() => void boardsQuery.refetch()}>Try again</Button>}
          />
        ) : null}

        {!hintsDismissed && !boardsQuery.isLoading ? (
          <section className="flex items-start justify-between gap-4 rounded-2xl border border-border bg-surface px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold">Start with a sample, then make it yours</h2>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">
                The boards already here are examples stored in this browser. Open one, duplicate it, or create a blank board. Nothing is uploaded.
              </p>
            </div>
            <button type="button" aria-label="Dismiss hint" className="rounded-lg p-1 text-muted hover:bg-surface-muted" onClick={dismissHints}>
              <X size={16} />
            </button>
          </section>
        ) : null}

        {!boardsQuery.isLoading && boards.length === 0 ? (
          <EmptyState
            title="No boards yet"
            description="Create a blank board or start from a template. Your work stays on this device until a sync backend exists."
            action={<Button variant="primary" onClick={() => openCreate(null)}>Create a board</Button>}
          />
        ) : null}

        {recent.length > 0 ? (
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold">Recently opened</h2>
              <Link href="/boards" className="text-sm text-accent">All boards</Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {recent.map((board) => (
                <BoardCard key={board.id} board={board} />
              ))}
            </div>
          </section>
        ) : null}

        {starred.length > 0 ? (
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold">Starred</h2>
              <Link href="/starred" className="text-sm text-accent">View starred</Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {starred.map((board) => (
                <BoardCard key={board.id} board={board} />
              ))}
            </div>
          </section>
        ) : null}

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Templates</h2>
            <Link href="/templates" className="text-sm text-accent">Browse templates</Link>
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {boardTemplates.slice(0, 4).map((template) => (
              <button
                key={template.id}
                type="button"
                onClick={() => openCreate(template.id)}
                className="rounded-2xl border border-border bg-surface p-4 text-left hover:border-accent/40"
              >
                <p className="text-sm font-semibold">{template.title}</p>
                <p className="mt-1 line-clamp-2 text-sm leading-5 text-muted">{template.description}</p>
              </button>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
