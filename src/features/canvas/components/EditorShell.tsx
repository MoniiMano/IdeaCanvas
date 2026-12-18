"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { ReactFlowProvider } from "@xyflow/react";
import { PanelRight, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { AiAssistantPanel } from "@/features/ai-assistant/components/AiAssistantPanel";
import { CanvasPropertiesPanel } from "@/features/canvas/components/CanvasPropertiesPanel";
import { CanvasSurface } from "@/features/canvas/components/CanvasSurface";
import { CanvasToolbar } from "@/features/canvas/components/CanvasToolbar";
import { CanvasTopbar } from "@/features/canvas/components/CanvasTopbar";
import { ShortcutsDialog } from "@/features/canvas/components/ShortcutsDialog";
import { useAutosave } from "@/features/canvas/hooks/use-autosave";
import { useCanvasShortcuts } from "@/features/canvas/hooks/use-canvas-shortcuts";
import { useCanvasStore } from "@/features/canvas/store/canvas-store";
import { useBoard } from "@/features/boards/hooks/use-boards";
import { boardKeys } from "@/features/boards/services/board-keys";
import { boardRepository } from "@/lib/storage/indexed-db-board-repository";
import type { Board } from "@/features/boards/types/board";
import { ShareDialog } from "@/features/export/components/ShareDialog";
import { ProjectConversionDialog } from "@/features/project-conversion/components/ProjectConversionDialog";
import { cn } from "@/lib/helpers/cn";

export function EditorShell({ boardId }: { boardId: string }) {
  return (
    <ReactFlowProvider>
      <EditorExperience boardId={boardId} />
    </ReactFlowProvider>
  );
}

function EditorExperience({ boardId }: { boardId: string }) {
  const query = useBoard(boardId);
  const queryClient = useQueryClient();
  const loadBoard = useCanvasStore((state) => state.loadBoard);
  const hydrated = useCanvasStore((state) => state.hydrated && state.boardId === boardId);
  const { saveNow } = useAutosave();
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const [panel, setPanel] = useState<"properties" | "assistant" | "closed">("properties");
  const [shareOpen, setShareOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [convertOpen, setConvertOpen] = useState(false);
  const tool = useCanvasStore((state) => state.tool);

  useCanvasShortcuts(saveNow, () => setHelpOpen(true));

  useEffect(() => {
    if (!query.data || query.data.id !== boardId) return;
    const state = useCanvasStore.getState();
    if (state.hydrated && state.boardId === boardId) return;
    loadBoard(query.data);
    void boardRepository.touch(boardId).then((board) => {
      if (!board) return;
      queryClient.setQueryData<Board[]>(boardKeys.list, (current) =>
        current?.map((item) => (item.id === board.id ? board : item)),
      );
    });
  }, [boardId, loadBoard, query.data, queryClient]);

  if (query.isLoading) {
    return <div className="grid h-screen place-items-center text-sm text-muted">Opening board…</div>;
  }

  if (query.isError || !query.data) {
    return (
      <div className="grid h-screen place-items-center px-6 text-center">
        <div>
          <h1 className="text-lg font-semibold">This board is not on this device</h1>
          <p className="mt-2 text-sm text-muted">It may have been deleted, or it was saved in another browser.</p>
          <Link href="/boards" className="mt-4 inline-flex text-sm text-accent">Back to boards</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      <CanvasTopbar viewportRoot={root} onShare={() => setShareOpen(true)} onHelp={() => setHelpOpen(true)} onSave={() => void saveNow()} />
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div ref={setRoot} className="relative min-h-0 min-w-0 flex-1">
          <div className="pointer-events-none absolute bottom-16 left-3 z-20 lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2">
            <CanvasToolbar />
          </div>
          {hydrated ? <CanvasSurface /> : null}
          <p className="pointer-events-none absolute left-16 top-3 hidden max-w-xs rounded-lg bg-surface/90 px-2 py-1 text-xs text-muted shadow-card md:block">
            {toolHint(tool)}
          </p>
          {panel === "closed" ? (
            <button
              type="button"
              className="absolute right-3 top-3 z-10 hidden rounded-lg border border-border bg-surface px-2 py-1 text-xs lg:inline-flex"
              onClick={() => setPanel("properties")}
            >
              Show panel
            </button>
          ) : null}
          <p className="pointer-events-none absolute inset-x-3 top-3 rounded-lg bg-surface/95 px-3 py-2 text-xs leading-5 text-muted shadow-card lg:hidden">
            The canvas is easier with a wide screen. You can still pan, select, and edit from here.
          </p>
        </div>
        <aside className={cn("max-h-[46vh] w-full shrink-0 overflow-y-auto border-t border-border bg-surface p-4 lg:max-h-none lg:w-80 lg:border-t-0 lg:border-l", panel === "closed" && "hidden")}>
          <PanelSwitch panel={panel} onChange={setPanel} />
          <div className="mt-4">
            {panel === "assistant" ? <AiAssistantPanel /> : <CanvasPropertiesPanel onConvert={() => setConvertOpen(true)} />}
          </div>
        </aside>
      </div>
      <div className="flex items-center justify-between border-t border-border bg-surface px-3 py-2 lg:hidden">
        <Button size="sm" onClick={() => setPanel(panel === "properties" ? "closed" : "properties")}>
          <PanelRight size={14} /> Properties
        </Button>
        <Button size="sm" onClick={() => setPanel(panel === "assistant" ? "closed" : "assistant")}>
          <Sparkles size={14} /> Assistant
        </Button>
      </div>
      <ShareDialog open={shareOpen} onClose={() => setShareOpen(false)} />
      <ShortcutsDialog open={helpOpen} onClose={() => setHelpOpen(false)} />
      <ProjectConversionDialog open={convertOpen} onClose={() => setConvertOpen(false)} />
    </div>
  );
}

function PanelSwitch({
  panel,
  onChange,
}: {
  panel: "properties" | "assistant" | "closed";
  onChange: (panel: "properties" | "assistant" | "closed") => void;
}) {
  return (
    <div className="flex gap-1 rounded-lg bg-surface-muted p-1">
      <button type="button" className={tabClass(panel === "properties")} onClick={() => onChange("properties")}>Properties</button>
      <button type="button" className={tabClass(panel === "assistant")} onClick={() => onChange("assistant")}>Assistant</button>
      <button type="button" className={tabClass(false)} onClick={() => onChange("closed")}>Hide</button>
    </div>
  );
}

function tabClass(active: boolean): string {
  return `flex-1 rounded-md px-2 py-1 text-xs font-medium ${active ? "bg-surface text-foreground" : "text-muted"}`;
}

function toolHint(tool: string): string {
  if (tool === "connect") return "Click a node, then click another to connect them. Handles still work.";
  if (tool === "pan") return "Drag to move around the board.";
  if (tool === "select") return "Drag on empty space to select. Scroll to pan.";
  return "Click the canvas to place this node. Press Escape to go back to select.";
}
