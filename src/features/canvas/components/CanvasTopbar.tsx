"use client";

import Link from "next/link";
import { ArrowLeft, Keyboard, Redo2, Share2, Star, Undo2 } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { ExportMenu } from "@/features/export/components/ExportMenu";
import { useCanvasStore } from "@/features/canvas/store/canvas-store";

interface CanvasTopbarProps {
  viewportRoot: HTMLElement | null;
  onShare: () => void;
  onHelp: () => void;
  onSave: () => void;
}

export function CanvasTopbar({ viewportRoot, onShare, onHelp, onSave }: CanvasTopbarProps) {
  const title = useCanvasStore((state) => state.title);
  const setTitle = useCanvasStore((state) => state.setTitle);
  const starred = useCanvasStore((state) => state.starred);
  const toggleStar = useCanvasStore((state) => state.toggleStar);
  const saveStatus = useCanvasStore((state) => state.saveStatus);
  const undo = useCanvasStore((state) => state.undo);
  const redo = useCanvasStore((state) => state.redo);
  const canUndo = useCanvasStore((state) => state.past.length > 0);
  const canRedo = useCanvasStore((state) => state.future.length > 0);
  const beginCheckpoint = useCanvasStore((state) => state.beginCheckpoint);
  const endCheckpoint = useCanvasStore((state) => state.endCheckpoint);

  const statusLabel = saveStatus === "saving" ? "Saving…" : saveStatus === "error" ? "Save failed" : "Saved";

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border bg-surface px-3">
      <Link href="/boards" className="inline-flex h-9 items-center gap-1 rounded-lg px-2 text-sm text-muted hover:bg-surface-muted">
        <ArrowLeft size={16} />
      </Link>
      <input
        aria-label="Board title"
        value={title}
        onFocus={beginCheckpoint}
        onBlur={endCheckpoint}
        onChange={(event) => setTitle(event.target.value)}
        className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none"
      />
      <button
        type="button"
        className={`hidden text-xs sm:inline ${saveStatus === "error" ? "text-danger" : "text-muted"}`}
        onClick={saveStatus === "error" ? onSave : undefined}
      >
        {statusLabel}
      </button>
      <IconButton label={starred ? "Unstar board" : "Star board"} active={starred} onClick={toggleStar}>
        <Star size={16} className={starred ? "fill-amber-400 text-amber-500" : ""} />
      </IconButton>
      <IconButton label="Undo" disabled={!canUndo} onClick={undo}>
        <Undo2 size={16} />
      </IconButton>
      <IconButton label="Redo" disabled={!canRedo} onClick={redo}>
        <Redo2 size={16} />
      </IconButton>
      <IconButton label="Keyboard shortcuts" onClick={onHelp}>
        <Keyboard size={16} />
      </IconButton>
      <Button size="sm" onClick={onShare}>
        <Share2 size={14} />
        <span className="hidden md:inline">Share</span>
      </Button>
      <ExportMenu viewportRoot={viewportRoot} />
    </header>
  );
}
