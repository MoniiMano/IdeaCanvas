import type { TaskPriority } from "@/features/canvas/types/flow";

export interface ProjectTaskDraft {
  id: string;
  title: string;
  priority: TaskPriority;
  phase: string;
  sourceNodeId: string | null;
  dependsOn: string[];
}

export interface ProjectPhaseDraft {
  id: string;
  title: string;
  tasks: ProjectTaskDraft[];
}

export interface ProjectPlanDraft {
  title: string;
  summary: string;
  phases: ProjectPhaseDraft[];
}
