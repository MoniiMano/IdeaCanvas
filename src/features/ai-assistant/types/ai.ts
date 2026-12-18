import type { TaskPriority } from "@/features/canvas/types/flow";

export type AiAction = "organize" | "mind-map" | "project-plan" | "related" | "summarize";

export interface AiBoardNodeSummary {
  id: string;
  type: string;
  title: string;
}

export interface AiBoardSummary {
  title: string;
  description: string;
  nodes: AiBoardNodeSummary[];
}

export interface AiIdea {
  id: string;
  title: string;
  description: string;
  category: string;
}

export interface AiConnection {
  sourceId: string;
  targetId: string;
  label: string;
}

export interface AiTask {
  id: string;
  title: string;
  priority: TaskPriority;
  phase: string;
  dependsOn: string[];
}

export interface AiResult {
  action: AiAction;
  mainTopic: string;
  summary: string;
  categories: string[];
  ideas: AiIdea[];
  connections: AiConnection[];
  tasks: AiTask[];
}

export type AiRequest =
  | { action: "organize"; notes: string }
  | { action: "mind-map"; notes: string }
  | { action: "project-plan"; notes: string }
  | { action: "summarize"; board: AiBoardSummary }
  | { action: "related"; board: AiBoardSummary };

export interface AiAssistant {
  run(request: AiRequest): Promise<AiResult>;
}
