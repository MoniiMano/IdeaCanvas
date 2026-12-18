import type { CanvasEdge, CanvasNode, EdgeRoute } from "@/features/canvas/types/flow";

export const boardTypes = [
  "blank",
  "mind-map",
  "project-plan",
  "flowchart",
  "brainstorm",
  "study",
  "architecture",
  "journey",
  "decision",
] as const;

export type BoardType = (typeof boardTypes)[number];
export type SharePermission = "view" | "comment" | "edit";

export interface BoardSettings {
  showGrid: boolean;
  showMinimap: boolean;
  snapToGrid: boolean;
  edgeRoute: EdgeRoute;
  sharePermission: SharePermission;
}

export interface Board {
  id: string;
  title: string;
  description: string;
  type: BoardType;
  nodes: CanvasNode[];
  edges: CanvasEdge[];
  templateId: string | null;
  starred: boolean;
  trashed: boolean;
  createdAt: string;
  updatedAt: string;
  lastOpenedAt: string;
  settings: BoardSettings;
}

export interface CreateBoardInput {
  title: string;
  description: string;
  type: BoardType;
  templateId?: string | null;
}

export const defaultBoardSettings: BoardSettings = {
  showGrid: true,
  showMinimap: true,
  snapToGrid: false,
  edgeRoute: "smooth",
  sharePermission: "edit",
};

export const boardTypeLabels: Record<BoardType, string> = {
  blank: "Blank",
  "mind-map": "Mind map",
  "project-plan": "Project plan",
  flowchart: "Flowchart",
  brainstorm: "Brainstorm",
  study: "Study notes",
  architecture: "Architecture",
  journey: "User journey",
  decision: "Decision tree",
};
