import type { XYPosition } from "@xyflow/react";

import { createEdge, createGroupNode, createTaskNode } from "@/features/canvas/utils/node-factory";
import { createId } from "@/lib/helpers/id";
import type { CanvasEdge, CanvasNode, NodeColor } from "@/features/canvas/types/flow";
import type { ProjectPlanDraft } from "@/features/project-conversion/types";

const tints: NodeColor[] = ["teal", "indigo", "amber", "rose"];

export function planToGraph(plan: ProjectPlanDraft, origin: XYPosition): { nodes: CanvasNode[]; edges: CanvasEdge[] } {
  const nodes: CanvasNode[] = [];
  const edges: CanvasEdge[] = [];
  const ids = new Map<string, string>();

  plan.phases.forEach((phase, index) => {
    const height = 90 + phase.tasks.length * 130;
    nodes.push(createGroupNode(createId("node"), { x: origin.x + index * 300, y: origin.y }, {
      title: phase.title,
      tint: tints[index % tints.length] ?? "slate",
      width: 260,
      height,
    }));
    phase.tasks.forEach((task, taskIndex) => {
      const id = createId("node");
      ids.set(task.id, id);
      nodes.push(createTaskNode(id, { x: origin.x + index * 300 + 24, y: origin.y + 64 + taskIndex * 120 }, {
        title: task.title,
        priority: task.priority,
        status: "todo",
      }));
    });
  });

  for (const phase of plan.phases) {
    for (const task of phase.tasks) {
      const target = ids.get(task.id);
      for (const dependency of task.dependsOn) {
        const source = ids.get(dependency);
        if (source && target) edges.push(createEdge(source, target));
      }
    }
  }

  return { nodes, edges };
}
