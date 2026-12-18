import { toPng, toSvg } from "html-to-image";

import type { Board } from "@/features/boards/types/board";
import { flowData, type CanvasEdge, type CanvasNode } from "@/features/canvas/types/flow";
import { edgeMarker } from "@/features/canvas/utils/node-factory";
import { createId } from "@/lib/helpers/id";
import { downloadBlob, safeFilename } from "@/lib/helpers/download";
import { defaultBoardSettings } from "@/features/boards/types/board";
import { boardExportSchema, type BoardExportDocument } from "@/lib/validation/board-schema";

export function toExportDocument(board: Board): BoardExportDocument {
  return {
    format: "ideacanvas-board",
    version: 1,
    exportedAt: new Date().toISOString(),
    board: {
      title: board.title,
      description: board.description,
      type: board.type,
      templateId: board.templateId,
      settings: board.settings,
      nodes: board.nodes.map((node) => ({
        id: node.id,
        type: node.type,
        position: node.position,
        data: node.data,
        style: node.style?.width || node.style?.height
          ? { width: node.style.width, height: node.style.height }
          : undefined,
        zIndex: node.zIndex,
        initialWidth: node.initialWidth,
        initialHeight: node.initialHeight,
      })),
      edges: board.edges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        sourceHandle: edge.sourceHandle,
        targetHandle: edge.targetHandle,
        data: edge.data
          ? { label: edge.data.label, variant: edge.data.variant, route: edge.data.route }
          : undefined,
      })),
    },
  };
}

export function exportBoardJson(board: Board): void {
  const document = toExportDocument(board);
  const blob = new Blob([JSON.stringify(document, null, 2)], { type: "application/json" });
  downloadBlob(safeFilename(board.title, "json"), blob);
}

export async function exportViewport(element: HTMLElement, title: string, kind: "png" | "svg"): Promise<void> {
  const options = { backgroundColor: "#f6f5f2", pixelRatio: kind === "png" ? 2 : 1, cacheBust: true };
  const dataUrl = kind === "png" ? await toPng(element, options) : await toSvg(element, options);
  const response = await fetch(dataUrl);
  downloadBlob(safeFilename(title, kind), await response.blob());
}

export function documentToBoard(document: BoardExportDocument): Board {
  const parsed = boardExportSchema.parse(document);
  const idMap = new Map(parsed.board.nodes.map((node) => [node.id, createId("node")]));
  const now = new Date().toISOString();
  const nodes: CanvasNode[] = parsed.board.nodes.map((node) => ({
    id: idMap.get(node.id) ?? createId("node"),
    type: node.type,
    position: node.position,
    data: flowData(node.data),
    style: node.style,
    zIndex: node.zIndex,
    initialWidth: node.initialWidth,
    initialHeight: node.initialHeight,
    selected: false,
  })) as CanvasNode[];
  const edges: CanvasEdge[] = parsed.board.edges.map((edge) => ({
    id: createId("edge"),
    source: idMap.get(edge.source) ?? edge.source,
    target: idMap.get(edge.target) ?? edge.target,
    sourceHandle: edge.sourceHandle,
    targetHandle: edge.targetHandle,
    type: "labeled",
    markerEnd: edgeMarker,
    data: flowData({
      label: edge.data?.label ?? "",
      variant: edge.data?.variant ?? "solid",
      route: edge.data?.route ?? "smooth",
    }),
    selected: false,
  }));

  return {
    id: createId("board"),
    title: parsed.board.title,
    description: parsed.board.description,
    type: parsed.board.type,
    nodes,
    edges,
    templateId: parsed.board.templateId ?? null,
    starred: false,
    trashed: false,
    createdAt: now,
    updatedAt: now,
    lastOpenedAt: now,
    settings: { ...defaultBoardSettings, ...parsed.board.settings },
  };
}
