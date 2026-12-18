import type { CanvasNode, TaskPriority } from "@/features/canvas/types/flow";
import { nodeTitle } from "@/features/canvas/utils/node-factory";
import type { ProjectPlanDraft, ProjectTaskDraft } from "@/features/project-conversion/types";

const phases = [
  { id: "discover", title: "Discover", keywords: ["research", "explore", "problem", "audience", "why", "learn", "interview"] },
  { id: "define", title: "Define", keywords: ["design", "scope", "decide", "architecture", "flow", "spec"] },
  { id: "build", title: "Build", keywords: ["add", "create", "build", "write", "page", "include", "make", "implement"] },
  { id: "refine", title: "Refine", keywords: ["improve", "performance", "responsive", "test", "polish", "fix", "animation", "launch"] },
];

function priorityFor(text: string, existing?: TaskPriority): TaskPriority {
  if (existing) return existing;
  const value = text.toLowerCase();
  if (/(performance|launch|critical|auth)/.test(value)) return "high";
  if (/(later|maybe|nice|animation)/.test(value)) return "low";
  return "medium";
}

function phaseFor(text: string, index: number): (typeof phases)[number] {
  const value = text.toLowerCase();
  const match = phases.find((phase) => phase.keywords.some((keyword) => value.includes(keyword)));
  return match ?? phases[index % phases.length] ?? phases[2];
}

export function convertToProject(nodes: CanvasNode[], selectedIds: string[]): ProjectPlanDraft {
  const chosen = selectedIds.length
    ? nodes.filter((node) => selectedIds.includes(node.id))
    : nodes;
  const actionable = chosen.filter((node) => node.data.kind === "idea" || node.data.kind === "note" || node.data.kind === "task");

  const tasks: ProjectTaskDraft[] = actionable.map((node, index) => {
    const title = nodeTitle(node);
    const phase = phaseFor(title, index);
    return {
      id: `draft-${index + 1}`,
      title,
      priority: priorityFor(title, node.data.kind === "task" ? node.data.priority : undefined),
      phase: phase.title,
      sourceNodeId: node.id,
      dependsOn: [],
    };
  });

  for (const phase of phases) {
    const group = tasks.filter((task) => task.phase === phase.title);
    group.forEach((task, index) => {
      const previous = group[index - 1];
      if (previous) task.dependsOn = [previous.id];
    });
  }

  const grouped = phases
    .map((phase) => ({
      id: phase.id,
      title: phase.title,
      tasks: tasks.filter((task) => task.phase === phase.title),
    }))
    .filter((phase) => phase.tasks.length > 0);

  return {
    title: "Project plan",
    summary: actionable.length
      ? `${actionable.length} ideas and tasks were grouped into ${grouped.length} phases. This is a rule-based draft, not a model response.`
      : "Select ideas, notes, or tasks first. Groups and labels are left as they are.",
    phases: grouped,
  };
}
