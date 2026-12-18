import { create } from "zustand";
import type { Connection, EdgeChangeset, NodeChangeset, XYPosition } from "@xyflow/react";

import type { Board, BoardSettings } from "@/features/boards/types/board";
import { createEdge, createNode } from "@/features/canvas/utils/node-factory";
import { pushSnapshot, type HistorySnapshot } from "@/features/canvas/utils/history";
import { createId } from "@/lib/helpers/id";
import {
  isCreatableTool,
  type CanvasEdge,
  type CanvasNode,
  type CanvasNodeData,
  type CanvasTool,
} from "@/features/canvas/types/flow";

export type SaveStatus = "saved" | "saving" | "error";

interface CanvasState {
  boardId: string | null;
  title: string;
  description: string;
  boardType: Board["type"];
  templateId: string | null;
  starred: boolean;
  trashed: boolean;
  createdAt: string;
  lastOpenedAt: string;
  settings: BoardSettings;
  nodes: CanvasNode[];
  edges: CanvasEdge[];
  tool: CanvasTool;
  connectSourceId: string | null;
  saveStatus: SaveStatus;
  revision: number;
  savedRevision: number;
  hydrated: boolean;
  past: HistorySnapshot[];
  future: HistorySnapshot[];
  checkpointActive: boolean;
  loadBoard: (board: Board) => void;
  setTitle: (title: string) => void;
  setDescription: (description: string) => void;
  updateSettings: (patch: Partial<BoardSettings>) => void;
  toggleStar: () => void;
  setTool: (tool: CanvasTool) => void;
  setConnectSource: (nodeId: string | null) => void;
  onNodesChange: (changes: NodeChangeset<CanvasNode>) => void;
  onEdgesChange: (changes: EdgeChangeset<CanvasEdge>) => void;
  connect: (connection: Connection | { source: string; target: string; sourceHandle?: string | null }) => void;
  addNodeAt: (tool: CanvasTool, position: XYPosition) => void;
  updateNodeData: (id: string, patch: Partial<CanvasNodeData>) => void;
  updateEdgeData: (id: string, patch: Partial<CanvasEdge["data"]>) => void;
  deleteSelection: () => void;
  duplicateSelection: () => void;
  applyGraph: (nodes: CanvasNode[], edges: CanvasEdge[]) => void;
  applyEdgeRouteToAll: () => void;
  beginCheckpoint: () => void;
  endCheckpoint: () => void;
  undo: () => void;
  redo: () => void;
  setSaveStatus: (status: SaveStatus) => void;
  markSaved: (revision: number) => void;
  toBoard: () => Board | null;
}

function dirtyPatch(revision: number) {
  return { revision: revision + 1, saveStatus: "saved" as const };
}

function withHistory(state: CanvasState) {
  if (state.checkpointActive) {
    return { past: state.past, future: state.future };
  }
  return {
    past: pushSnapshot(state.past, state.nodes, state.edges),
    future: [],
  };
}

function stripSelection(nodes: CanvasNode[]): CanvasNode[] {
  return nodes.map((node) => ({ ...node, selected: false, dragging: false }));
}

export const useCanvasStore = create<CanvasState>((set, get) => ({
  boardId: null,
  title: "",
  description: "",
  boardType: "blank",
  templateId: null,
  starred: false,
  trashed: false,
  createdAt: "",
  lastOpenedAt: "",
  settings: {
    showGrid: true,
    showMinimap: true,
    snapToGrid: false,
    edgeRoute: "smooth",
    sharePermission: "edit",
  },
  nodes: [],
  edges: [],
  tool: "select",
  connectSourceId: null,
  saveStatus: "saved",
  revision: 0,
  savedRevision: 0,
  hydrated: false,
  past: [],
  future: [],
  checkpointActive: false,

  loadBoard: (board) => {
    set({
      boardId: board.id,
      title: board.title,
      description: board.description,
      boardType: board.type,
      templateId: board.templateId,
      starred: board.starred,
      trashed: board.trashed,
      createdAt: board.createdAt,
      lastOpenedAt: board.lastOpenedAt,
      settings: board.settings,
      nodes: stripSelection(board.nodes),
      edges: board.edges.map((edge) => ({ ...edge, selected: false })),
      tool: "select",
      connectSourceId: null,
      saveStatus: "saved",
      revision: 0,
      savedRevision: 0,
      hydrated: true,
      past: [],
      future: [],
      checkpointActive: false,
    });
  },

  setTitle: (title) => set((state) => ({ ...withHistory(state), title, ...dirtyPatch(state.revision) })),
  setDescription: (description) => set((state) => ({ ...withHistory(state), description, ...dirtyPatch(state.revision) })),
  updateSettings: (patch) =>
    set((state) => ({
      ...withHistory(state),
      settings: { ...state.settings, ...patch },
      ...dirtyPatch(state.revision),
    })),
  toggleStar: () => set((state) => ({ ...withHistory(state), starred: !state.starred, ...dirtyPatch(state.revision) })),
  setTool: (tool) => set({ tool, connectSourceId: tool === "connect" ? get().connectSourceId : null }),
  setConnectSource: (nodeId) => set({ connectSourceId: nodeId }),

  onNodesChange: (changes) => {
    set((state) => {
      const kinds = changes.toArray().map((change) => change.type);
      const onlySelect = kinds.length > 0 && kinds.every((kind) => kind === "select");
      const structural = kinds.some((kind) => kind === "remove" || kind === "add" || kind === "replace");
      const positions = changes.getByType("position");
      const dimensions = changes.getByType("dimensions");
      const intermediate =
        !structural &&
        ((positions.length > 0 && positions.every((change) => change.dragging === true) && dimensions.length === 0) ||
          (dimensions.length > 0 && dimensions.every((change) => change.resizing === true) && positions.length === 0));

      return {
        ...(structural ? withHistory(state) : {}),
        nodes: changes.applyTo(state.nodes),
        ...(onlySelect || intermediate ? {} : dirtyPatch(state.revision)),
      };
    });
  },

  onEdgesChange: (changes) => {
    set((state) => {
      const kinds = changes.toArray().map((change) => change.type);
      const onlySelect = kinds.length > 0 && kinds.every((kind) => kind === "select");
      const structural = kinds.some((kind) => kind === "remove" || kind === "add" || kind === "replace");
      return {
        ...(structural ? withHistory(state) : {}),
        edges: changes.applyTo(state.edges),
        ...(onlySelect ? {} : dirtyPatch(state.revision)),
      };
    });
  },

  connect: (connection) => {
    if (!connection.source || !connection.target || connection.source === connection.target) return;
    const targetHandle = "targetHandle" in connection ? connection.targetHandle : undefined;
    set((state) => {
      const duplicate = state.edges.some(
        (edge) =>
          edge.source === connection.source &&
          edge.target === connection.target &&
          edge.sourceHandle === connection.sourceHandle,
      );
      if (duplicate) return state;
      return {
        ...withHistory(state),
        edges: [
          ...state.edges,
          createEdge(connection.source, connection.target, {
            sourceHandle: connection.sourceHandle ?? undefined,
            targetHandle: targetHandle ?? undefined,
            route: state.settings.edgeRoute,
          }),
        ],
        connectSourceId: null,
        ...dirtyPatch(state.revision),
      };
    });
  },

  addNodeAt: (tool, position) => {
    if (!isCreatableTool(tool)) return;
    set((state) => ({
      ...withHistory(state),
      nodes: [
        ...state.nodes.map((node) => ({ ...node, selected: false }) as CanvasNode),
        { ...createNode(tool, position), selected: true },
      ],
      ...dirtyPatch(state.revision),
    }));
  },

  updateNodeData: (id, patch) => {
    set((state) => ({
      ...withHistory(state),
      nodes: state.nodes.map((node) =>
        node.id === id ? ({ ...node, data: { ...node.data, ...patch } } as CanvasNode) : node,
      ),
      ...dirtyPatch(state.revision),
    }));
  },

  updateEdgeData: (id, patch) => {
    set((state) => ({
      ...withHistory(state),
      edges: state.edges.map((edge) =>
        edge.id === id && edge.data ? { ...edge, data: { ...edge.data, ...patch } } : edge,
      ),
      ...dirtyPatch(state.revision),
    }));
  },

  deleteSelection: () => {
    set((state) => {
      const nodeIds = new Set(state.nodes.filter((node) => node.selected).map((node) => node.id));
      const edgeIds = new Set(state.edges.filter((edge) => edge.selected).map((edge) => edge.id));
      if (nodeIds.size === 0 && edgeIds.size === 0) return state;
      return {
        ...withHistory(state),
        nodes: state.nodes.filter((node) => !nodeIds.has(node.id)),
        edges: state.edges.filter(
          (edge) => !edgeIds.has(edge.id) && !nodeIds.has(edge.source) && !nodeIds.has(edge.target),
        ),
        ...dirtyPatch(state.revision),
      };
    });
  },

  duplicateSelection: () => {
    set((state) => {
      const selected = state.nodes.filter((node) => node.selected);
      if (selected.length === 0) return state;
      const idMap = new Map(selected.map((node) => [node.id, createId("node")]));
      const copies = selected.map((node) => ({
        ...structuredClone(node),
        id: idMap.get(node.id) ?? createId("node"),
        position: { x: node.position.x + 36, y: node.position.y + 36 },
        selected: true,
        dragging: false,
      }));
      const copiedEdges = state.edges
        .filter((edge) => idMap.has(edge.source) && idMap.has(edge.target))
        .map((edge) => ({
          ...structuredClone(edge),
          id: createId("edge"),
          source: idMap.get(edge.source) ?? edge.source,
          target: idMap.get(edge.target) ?? edge.target,
          selected: false,
        }));

      return {
        ...withHistory(state),
        nodes: [...state.nodes.map((node) => ({ ...node, selected: false })), ...copies],
        edges: [...state.edges, ...copiedEdges],
        ...dirtyPatch(state.revision),
      };
    });
  },

  applyGraph: (nodes, edges) => {
    set((state) => ({
      ...withHistory(state),
      nodes: [...state.nodes.map((node) => ({ ...node, selected: false })), ...nodes],
      edges: [...state.edges, ...edges],
      ...dirtyPatch(state.revision),
    }));
  },

  applyEdgeRouteToAll: () => {
    set((state) => ({
      ...withHistory(state),
      edges: state.edges.map((edge) =>
        edge.data ? { ...edge, data: { ...edge.data, route: state.settings.edgeRoute } } : edge,
      ),
      ...dirtyPatch(state.revision),
    }));
  },

  beginCheckpoint: () => {
    const state = get();
    if (state.checkpointActive) return;
    set({
      past: pushSnapshot(state.past, state.nodes, state.edges),
      future: [],
      checkpointActive: true,
    });
  },

  endCheckpoint: () => set({ checkpointActive: false }),

  undo: () => {
    const state = get();
    const previous = state.past[state.past.length - 1];
    if (!previous) return;
    set({
      past: state.past.slice(0, -1),
      future: [{ nodes: state.nodes, edges: state.edges }, ...state.future].slice(0, 40),
      nodes: previous.nodes,
      edges: previous.edges,
      checkpointActive: false,
      ...dirtyPatch(state.revision),
    });
  },

  redo: () => {
    const state = get();
    const next = state.future[0];
    if (!next) return;
    set({
      past: pushSnapshot(state.past, state.nodes, state.edges),
      future: state.future.slice(1),
      nodes: next.nodes,
      edges: next.edges,
      checkpointActive: false,
      ...dirtyPatch(state.revision),
    });
  },

  setSaveStatus: (saveStatus) => set({ saveStatus }),
  markSaved: (revision) => {
    const state = get();
    if (state.revision === revision) {
      set({ savedRevision: revision, saveStatus: "saved" });
    } else {
      set({ savedRevision: revision });
    }
  },

  toBoard: () => {
    const state = get();
    if (!state.boardId) return null;
    return {
      id: state.boardId,
      title: state.title,
      description: state.description,
      type: state.boardType,
      nodes: state.nodes.map((node) => ({ ...node, selected: false, dragging: false })),
      edges: state.edges.map((edge) => ({ ...edge, selected: false })),
      templateId: state.templateId,
      starred: state.starred,
      trashed: state.trashed,
      createdAt: state.createdAt,
      updatedAt: new Date().toISOString(),
      lastOpenedAt: state.lastOpenedAt,
      settings: state.settings,
    };
  },
}));

export function canUndo(): boolean {
  return useCanvasStore.getState().past.length > 0;
}
