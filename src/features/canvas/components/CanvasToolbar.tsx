"use client";

import {
  Diamond,
  Hand,
  Lightbulb,
  MousePointer2,
  Spline,
  SquareCheckBig,
  SquareDashed,
  StickyNote,
  Type,
} from "lucide-react";

import { Tooltip } from "@/components/ui/Tooltip";
import { useCanvasStore } from "@/features/canvas/store/canvas-store";
import type { CanvasTool } from "@/features/canvas/types/flow";
import { cn } from "@/lib/helpers/cn";

const tools: Array<{ id: CanvasTool; label: string; shortcut: string; icon: typeof MousePointer2 }> = [
  { id: "select", label: "Select", shortcut: "V", icon: MousePointer2 },
  { id: "pan", label: "Pan", shortcut: "H", icon: Hand },
  { id: "connect", label: "Connect", shortcut: "C", icon: Spline },
  { id: "idea", label: "Add idea", shortcut: "I", icon: Lightbulb },
  { id: "note", label: "Add note", shortcut: "N", icon: StickyNote },
  { id: "task", label: "Add task", shortcut: "K", icon: SquareCheckBig },
  { id: "decision", label: "Add decision", shortcut: "D", icon: Diamond },
  { id: "group", label: "Add group", shortcut: "G", icon: SquareDashed },
  { id: "text", label: "Add text", shortcut: "T", icon: Type },
];

export function CanvasToolbar() {
  const tool = useCanvasStore((state) => state.tool);
  const setTool = useCanvasStore((state) => state.setTool);

  return (
    <div className="pointer-events-auto flex gap-1 overflow-x-auto rounded-2xl border border-border bg-surface p-1 shadow-card lg:flex-col">
      {tools.map((item) => {
        const Icon = item.icon;
        const active = tool === item.id;
        return (
          <Tooltip key={item.id} label={`${item.label} (${item.shortcut})`}>
            <button
              type="button"
              aria-label={item.label}
              aria-pressed={active}
              onClick={() => setTool(item.id)}
              className={cn(
                "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-foreground",
                active ? "bg-accent-soft text-accent" : "hover:bg-surface-muted",
              )}
            >
              <Icon size={16} />
            </button>
          </Tooltip>
        );
      })}
    </div>
  );
}
