"use client";

import { useState } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { exportBoardJson, exportViewport } from "@/features/export/services/export-board";
import { useCanvasStore } from "@/features/canvas/store/canvas-store";
import { useToast } from "@/providers/toast-provider";

export function ExportMenu({ viewportRoot }: { viewportRoot: HTMLElement | null }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<"png" | "svg" | "json" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  async function run(kind: "png" | "svg" | "json") {
    const board = useCanvasStore.getState().toBoard();
    if (!board) return;
    setError(null);
    setPending(kind);
    try {
      if (kind === "json") {
        exportBoardJson(board);
      } else {
        const viewport = viewportRoot?.querySelector(".react-flow__viewport");
        if (!(viewport instanceof HTMLElement)) {
          throw new Error("The canvas is not ready to export.");
        }
        await exportViewport(viewport, board.title, kind);
      }
      toast({ title: `${kind.toUpperCase()} exported`, tone: "success" });
      setOpen(false);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Export failed.");
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="relative">
      <Button size="sm" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
        <Download size={14} />
        Export
      </Button>
      {open ? (
        <div className="absolute right-0 z-30 mt-2 w-64 rounded-xl border border-border bg-surface p-2 shadow-card">
          <p className="px-2 py-1 text-xs text-muted">PNG and SVG capture the current canvas view.</p>
          {(["png", "svg", "json"] as const).map((kind) => (
            <button
              key={kind}
              type="button"
              className="flex w-full rounded-lg px-2 py-2 text-left text-sm hover:bg-surface-muted disabled:opacity-50"
              disabled={pending !== null}
              onClick={() => void run(kind)}
            >
              {pending === kind ? "Preparing…" : kind.toUpperCase()}
            </button>
          ))}
          {error ? <p className="px-2 py-1 text-xs text-danger">{error}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
