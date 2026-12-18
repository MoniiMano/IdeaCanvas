import type { BoardType } from "@/features/boards/types/board";
import type { CanvasEdge, CanvasNode } from "@/features/canvas/types/flow";

export interface BoardTemplate {
  id: string;
  title: string;
  description: string;
  type: BoardType;
  audience: string;
  nodes: CanvasNode[];
  edges: CanvasEdge[];
}
