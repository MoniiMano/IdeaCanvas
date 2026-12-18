import type { XYPosition } from "@xyflow/react";

import type { CanvasNode } from "@/features/canvas/types/flow";

export function nextGraphOrigin(nodes: CanvasNode[]): XYPosition {
  if (nodes.length === 0) return { x: 80, y: 80 };

  let maxX = 0;
  for (const node of nodes) {
    const width = typeof node.style?.width === "number" ? node.style.width : node.initialWidth ?? 240;
    maxX = Math.max(maxX, node.position.x + width);
  }

  return { x: maxX + 140, y: 80 };
}
