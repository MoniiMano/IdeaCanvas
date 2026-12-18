import type { XYPosition } from "@xyflow/react";

import type { AiResult } from "@/features/ai-assistant/types/ai";
import { createEdge, createGroupNode, createIdeaNode, createTaskNode } from "@/features/canvas/utils/node-factory";
import { createId } from "@/lib/helpers/id";
import type { CanvasEdge, CanvasNode, NodeColor } from "@/features/canvas/types/flow";

const tints: NodeColor[] = ["indigo", "teal", "amber", "rose", "slate"];

export function suggestionToGraph(result: AiResult, origin: XYPosition): { nodes: CanvasNode[]; edges: CanvasEdge[] } {
  const idMap = new Map<string, string>();
  const nodes: CanvasNode[] = [];
  const edges: CanvasEdge[] = [];

  if (result.action === "project-plan" && result.tasks.length > 0) {
    const phases = [...new Set(result.tasks.map((task) => task.phase))];
    phases.forEach((phase, index) => {
      const groupId = createId("node");
      nodes.push(createGroupNode(groupId, { x: origin.x + index * 300, y: origin.y }, {
        title: phase,
        tint: tints[index % tints.length] ?? "slate",
        width: 260,
        height: 80 + result.tasks.filter((task) => task.phase === phase).length * 130,
      }));
      result.tasks.filter((task) => task.phase === phase).forEach((task, taskIndex) => {
        const taskId = createId("node");
        idMap.set(task.id, taskId);
        nodes.push(createTaskNode(taskId, { x: origin.x + index * 300 + 24, y: origin.y + 70 + taskIndex * 120 }, {
          title: task.title,
          priority: task.priority,
          status: "todo",
        }));
      });
    });
    for (const task of result.tasks) {
      const source = idMap.get(task.id);
      for (const dependency of task.dependsOn) {
        const target = idMap.get(dependency);
        if (source && target) edges.push(createEdge(target, source));
      }
    }
    return { nodes, edges };
  }

  const topicId = createId("node");
  idMap.set("topic", topicId);
  nodes.push(createIdeaNode(topicId, origin, {
    title: result.mainTopic,
    description: result.summary,
    color: "indigo",
  }));

  result.categories.forEach((category, index) => {
    const categoryId = createId("node");
    idMap.set(`category-${category}`, categoryId);
    nodes.push(createIdeaNode(categoryId, { x: origin.x + index * 250, y: origin.y + 180 }, {
      title: category,
      description: "",
      color: tints[index % tints.length] ?? "slate",
    }));
  });

  const buckets = new Map<string, number>();
  for (const idea of result.ideas) {
    const ideaId = createId("node");
    idMap.set(idea.id, ideaId);
    const column = Math.max(result.categories.indexOf(idea.category), 0);
    const row = buckets.get(idea.category) ?? 0;
    buckets.set(idea.category, row + 1);
    nodes.push(createIdeaNode(ideaId, { x: origin.x + column * 250, y: origin.y + 360 + row * 150 }, {
      title: idea.title,
      description: idea.description,
      color: tints[column % tints.length] ?? "slate",
    }));
  }

  for (const connection of result.connections) {
    const source = idMap.get(connection.sourceId);
    const target = idMap.get(connection.targetId);
    if (source && target) edges.push(createEdge(source, target, { label: connection.label }));
  }

  return { nodes, edges };
}
