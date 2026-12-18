import { createId } from "@/lib/helpers/id";
import type { CanvasEdge, CanvasNode } from "@/features/canvas/types/flow";
import type { BoardTemplate } from "@/features/templates/types";

export function instantiateTemplate(template: BoardTemplate): { nodes: CanvasNode[]; edges: CanvasEdge[] } {
  const idMap = new Map(template.nodes.map((node) => [node.id, createId("node")]));

  const nodes = template.nodes.map((node) => ({
    ...structuredClone(node),
    id: idMap.get(node.id) ?? createId("node"),
    selected: false,
    dragging: false,
  }));

  const edges = template.edges.map((edge) => ({
    ...structuredClone(edge),
    id: createId("edge"),
    source: idMap.get(edge.source) ?? edge.source,
    target: idMap.get(edge.target) ?? edge.target,
    selected: false,
  }));

  return { nodes, edges };
}
