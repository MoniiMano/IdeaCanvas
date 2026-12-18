import { MarkerType, type XYPosition } from "@xyflow/react";

import { createId } from "@/lib/helpers/id";
import {
  flowData,
  type CanvasEdge,
  type CanvasEdgeData,
  type CanvasNode,
  type CreatableKind,
  type DecisionBranch,
  type EdgeRoute,
  type EdgeVariant,
  type NodeColor,
  type TaskPriority,
  type TaskStatus,
} from "@/features/canvas/types/flow";

export const edgeMarker = {
  type: MarkerType.ArrowClosed,
  width: 16,
  height: 16,
  color: "#a8a29e",
} as const;

export function createEdge(
  source: string,
  target: string,
  options?: {
    id?: string;
    label?: string;
    route?: EdgeRoute;
    variant?: EdgeVariant;
    sourceHandle?: string;
    targetHandle?: string;
  },
): CanvasEdge {
  const data: CanvasEdgeData = {
    label: options?.label ?? "",
    route: options?.route ?? "smooth",
    variant: options?.variant ?? "solid",
  };

  return {
    id: options?.id ?? createId("edge"),
    source,
    target,
    sourceHandle: options?.sourceHandle,
    targetHandle: options?.targetHandle,
    type: "labeled",
    markerEnd: edgeMarker,
    data: flowData(data),
  };
}

function baseNode(
  id: string,
  type: CanvasNode["type"],
  position: XYPosition,
  data: CanvasNode["data"],
  extras?: Pick<CanvasNode, "style" | "zIndex" | "initialWidth" | "initialHeight">,
): CanvasNode {
  return {
    id,
    type,
    position,
    data,
    selected: false,
    ...extras,
  } as CanvasNode;
}

export function createIdeaNode(
  id: string,
  position: XYPosition,
  input?: { title?: string; description?: string; tags?: string[]; color?: NodeColor },
): CanvasNode {
  return baseNode(id, "idea", position, flowData({
    kind: "idea",
    title: input?.title ?? "New idea",
    description: input?.description ?? "",
    tags: input?.tags ?? [],
    color: input?.color ?? "indigo",
  }));
}

export function createNoteNode(
  id: string,
  position: XYPosition,
  input?: { title?: string; content?: string; expanded?: boolean },
): CanvasNode {
  return baseNode(id, "note", position, flowData({
    kind: "note",
    title: input?.title ?? "Note",
    content: input?.content ?? "",
    expanded: input?.expanded ?? true,
  }));
}

export function createTaskNode(
  id: string,
  position: XYPosition,
  input?: { title?: string; status?: TaskStatus; priority?: TaskPriority; dueDate?: string },
): CanvasNode {
  return baseNode(id, "task", position, flowData({
    kind: "task",
    title: input?.title ?? "New task",
    status: input?.status ?? "todo",
    priority: input?.priority ?? "medium",
    dueDate: input?.dueDate ?? "",
  }));
}

export function createDecisionNode(
  id: string,
  position: XYPosition,
  input?: { question?: string; branches?: Array<string | DecisionBranch> },
): CanvasNode {
  const branches = (input?.branches ?? ["Yes", "No"]).map((branch, index) =>
    typeof branch === "string" ? { id: `branch-${index + 1}`, label: branch } : branch,
  );

  return baseNode(id, "decision", position, flowData({
    kind: "decision",
    question: input?.question ?? "What should we decide?",
    branches,
  }));
}

export function createGroupNode(
  id: string,
  position: XYPosition,
  input?: { title?: string; tint?: NodeColor; width?: number; height?: number },
): CanvasNode {
  const width = input?.width ?? 460;
  const height = input?.height ?? 280;
  return baseNode(
    id,
    "group",
    position,
    flowData({
      kind: "group",
      title: input?.title ?? "Group",
      tint: input?.tint ?? "slate",
    }),
    {
      zIndex: -1,
      initialWidth: width,
      initialHeight: height,
      style: { width, height },
    },
  );
}

export function createMarkerNode(
  id: string,
  kind: "start" | "end",
  position: XYPosition,
  label?: string,
): CanvasNode {
  return baseNode(id, kind, position, flowData({
    kind,
    label: label ?? (kind === "start" ? "Start" : "End"),
  }));
}

export function createTextNode(id: string, position: XYPosition, text?: string): CanvasNode {
  return baseNode(id, "text", position, flowData({
    kind: "text",
    text: text ?? "Add a label",
  }));
}

export function createNode(kind: CreatableKind, position: XYPosition, id = createId("node")): CanvasNode {
  switch (kind) {
    case "idea":
      return createIdeaNode(id, position);
    case "note":
      return createNoteNode(id, position);
    case "task":
      return createTaskNode(id, position);
    case "decision":
      return createDecisionNode(id, position);
    case "group":
      return createGroupNode(id, position);
    case "text":
      return createTextNode(id, position);
  }
}

export function nodeTitle(node: CanvasNode): string {
  switch (node.data.kind) {
    case "idea":
    case "note":
    case "task":
      return node.data.title;
    case "decision":
      return node.data.question;
    case "group":
      return node.data.title;
    case "start":
    case "end":
      return node.data.label;
    case "text":
      return node.data.text;
  }
}
