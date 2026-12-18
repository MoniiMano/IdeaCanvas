"use client";

import { MiniMap } from "@xyflow/react";

const colors: Record<string, string> = {
  idea: "#4f46e5",
  note: "#0f766e",
  task: "#b45309",
  decision: "#be123c",
  group: "#e7e5e4",
  start: "#1c1917",
  end: "#a8a29e",
  text: "#78716c",
};

export function CanvasMinimap() {
  return (
    <MiniMap
      pannable
      zoomable
      ariaLabel="Canvas minimap"
      className="!m-0"
      maskColor="rgb(28 25 23 / 0.08)"
      nodeColor={(node) => colors[node.type ?? ""] ?? "#a8a29e"}
    />
  );
}
