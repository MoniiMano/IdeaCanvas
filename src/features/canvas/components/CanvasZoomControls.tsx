"use client";

import { Maximize2, Minus, Plus } from "lucide-react";
import { useReactFlow, useViewport } from "@xyflow/react";

import { IconButton } from "@/components/ui/IconButton";

export function CanvasZoomControls() {
  const { zoomIn, zoomOut, fitView } = useReactFlow();
  const { zoom } = useViewport();

  return (
    <div className="flex items-center gap-1 rounded-xl border border-border bg-surface p-1 shadow-card">
      <IconButton label="Zoom out" onClick={() => void zoomOut()}>
        <Minus size={16} />
      </IconButton>
      <span className="w-12 text-center text-xs tabular-nums text-muted">{Math.round(zoom * 100)}%</span>
      <IconButton label="Zoom in" onClick={() => void zoomIn()}>
        <Plus size={16} />
      </IconButton>
      <IconButton label="Fit to screen" onClick={() => void fitView({ padding: 0.2 })}>
        <Maximize2 size={16} />
      </IconButton>
    </div>
  );
}
