import type { CanvasEdge, CanvasNode } from "@/features/canvas/types/flow";

export const HISTORY_LIMIT = 40;

export interface HistorySnapshot {
  nodes: CanvasNode[];
  edges: CanvasEdge[];
}

export function takeSnapshot(nodes: CanvasNode[], edges: CanvasEdge[]): HistorySnapshot {
  return {
    nodes: structuredClone(nodes),
    edges: structuredClone(edges),
  };
}

export function pushSnapshot(past: HistorySnapshot[], nodes: CanvasNode[], edges: CanvasEdge[]): HistorySnapshot[] {
  return [...past, takeSnapshot(nodes, edges)].slice(-HISTORY_LIMIT);
}
