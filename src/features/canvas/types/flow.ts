import type { Edge, Node } from "@xyflow/react";

export const nodeColors = ["indigo", "teal", "amber", "rose", "slate"] as const;
export type NodeColor = (typeof nodeColors)[number];

export type NodeKind =
  | "idea"
  | "note"
  | "task"
  | "decision"
  | "group"
  | "start"
  | "end"
  | "text";

export type TaskStatus = "todo" | "in-progress" | "done";
export type TaskPriority = "low" | "medium" | "high";

export type IdeaNodeData = {
  kind: "idea";
  title: string;
  description: string;
  tags: string[];
  color: NodeColor;
};

export type NoteNodeData = {
  kind: "note";
  title: string;
  content: string;
  expanded: boolean;
};

export type TaskNodeData = {
  kind: "task";
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
};

export type DecisionBranch = {
  id: string;
  label: string;
};

export type DecisionNodeData = {
  kind: "decision";
  question: string;
  branches: DecisionBranch[];
};

export type GroupNodeData = {
  kind: "group";
  title: string;
  tint: NodeColor;
};

export type FlowMarkerData = {
  kind: "start" | "end";
  label: string;
};

export type TextNodeData = {
  kind: "text";
  text: string;
};

export type CanvasNodeData =
  | IdeaNodeData
  | NoteNodeData
  | TaskNodeData
  | DecisionNodeData
  | GroupNodeData
  | FlowMarkerData
  | TextNodeData;

export type FlowData<T extends object> = T & Record<string, unknown>;

export type IdeaFlowNode = Node<FlowData<IdeaNodeData>, "idea">;
export type NoteFlowNode = Node<FlowData<NoteNodeData>, "note">;
export type TaskFlowNode = Node<FlowData<TaskNodeData>, "task">;
export type DecisionFlowNode = Node<FlowData<DecisionNodeData>, "decision">;
export type GroupFlowNode = Node<FlowData<GroupNodeData>, "group">;
export type StartFlowNode = Node<FlowData<FlowMarkerData>, "start">;
export type EndFlowNode = Node<FlowData<FlowMarkerData>, "end">;
export type TextFlowNode = Node<FlowData<TextNodeData>, "text">;

export type CanvasNode =
  | IdeaFlowNode
  | NoteFlowNode
  | TaskFlowNode
  | DecisionFlowNode
  | GroupFlowNode
  | StartFlowNode
  | EndFlowNode
  | TextFlowNode;

export type EdgeRoute = "smooth" | "curve" | "straight";
export type EdgeVariant = "solid" | "dashed" | "emphasis";

export type CanvasEdgeData = {
  label: string;
  variant: EdgeVariant;
  route: EdgeRoute;
};

export type CanvasEdge = Edge<FlowData<CanvasEdgeData>, "labeled">;

export type CanvasTool =
  | "select"
  | "pan"
  | "connect"
  | "idea"
  | "note"
  | "task"
  | "decision"
  | "group"
  | "text";

export type CreatableKind = Exclude<CanvasTool, "select" | "pan" | "connect">;

export function isCreatableTool(tool: CanvasTool): tool is CreatableKind {
  return tool === "idea" || tool === "note" || tool === "task" || tool === "decision" || tool === "group" || tool === "text";
}

export function flowData<T extends object>(data: T): FlowData<T> {
  return data as FlowData<T>;
}
