"use client";

import { useCallback, useState } from "react";
import {
  Background,
  BackgroundVariant,
  ConnectionLineType,
  ReactFlow,
  type Connection,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import "@/features/canvas/styles/canvas.css";

import { CanvasContextMenu, type ContextMenuState } from "@/features/canvas/components/CanvasContextMenu";
import { CanvasMinimap } from "@/features/canvas/components/CanvasMinimap";
import { CanvasZoomControls } from "@/features/canvas/components/CanvasZoomControls";
import { canvasEdgeTypes } from "@/features/canvas/edges/edge-types";
import { canvasNodeTypes } from "@/features/canvas/nodes/node-types";
import { useCanvasStore } from "@/features/canvas/store/canvas-store";
import { isCreatableTool } from "@/features/canvas/types/flow";
import { useReactFlow } from "@xyflow/react";

export function CanvasSurface() {
  const nodes = useCanvasStore((state) => state.nodes);
  const edges = useCanvasStore((state) => state.edges);
  const tool = useCanvasStore((state) => state.tool);
  const settings = useCanvasStore((state) => state.settings);
  const onNodesChange = useCanvasStore((state) => state.onNodesChange);
  const onEdgesChange = useCanvasStore((state) => state.onEdgesChange);
  const connect = useCanvasStore((state) => state.connect);
  const addNodeAt = useCanvasStore((state) => state.addNodeAt);
  const beginCheckpoint = useCanvasStore((state) => state.beginCheckpoint);
  const endCheckpoint = useCanvasStore((state) => state.endCheckpoint);
  const setConnectSource = useCanvasStore((state) => state.setConnectSource);
  const { screenToFlowPosition } = useReactFlow();
  const [menu, setMenu] = useState<ContextMenuState | null>(null);

  const onConnect = useCallback((connection: Connection) => {
    connect(connection);
  }, [connect]);

  function placeNode(event: React.MouseEvent) {
    if (!isCreatableTool(tool)) return;
    addNodeAt(tool, screenToFlowPosition({ x: event.clientX, y: event.clientY }));
  }

  function handleNodeClick(nodeId: string) {
    if (tool !== "connect") return;
    const source = useCanvasStore.getState().connectSourceId;
    if (!source) {
      setConnectSource(nodeId);
      return;
    }
    if (source !== nodeId) connect({ source, target: nodeId });
    setConnectSource(null);
  }

  return (
    <div className="relative h-full w-full" onClick={() => setMenu(null)}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={canvasNodeTypes}
        edgeTypes={canvasEdgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeDragStart={beginCheckpoint}
        onNodeDragStop={endCheckpoint}
        onSelectionDragStart={beginCheckpoint}
        onSelectionDragStop={endCheckpoint}
        onPaneClick={placeNode}
        onNodeClick={(_, node) => handleNodeClick(node.id)}
        onNodeContextMenu={(event, node) => {
          event.preventDefault();
          setMenu({ x: event.clientX, y: event.clientY, nodeId: node.id });
        }}
        onPaneContextMenu={(event) => {
          event.preventDefault();
          setMenu({ x: event.clientX, y: event.clientY, nodeId: null });
        }}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.25}
        maxZoom={2}
        panOnScroll
        zoomOnScroll={false}
        zoomOnDoubleClick={false}
        zoomActivationKeyCode={["Meta", "Control"]}
        panOnDrag={tool === "pan" ? true : [1]}
        selectionOnDrag={tool === "select"}
        nodesDraggable={tool !== "pan" && tool !== "connect"}
        elementsSelectable={tool !== "pan"}
        snapToGrid={settings.snapToGrid}
        snapGrid={[16, 16]}
        deleteKeyCode={null}
        connectionLineType={ConnectionLineType.SmoothStep}
        connectionLineStyle={{ stroke: "#4f46e5", strokeWidth: 1.5 }}
        proOptions={{ hideAttribution: false }}
      >
        {settings.showGrid ? <Background variant={BackgroundVariant.Dots} gap={18} size={1.2} color="#d6d3d1" /> : null}
        {settings.showMinimap ? <CanvasMinimap /> : null}
      </ReactFlow>
      <div className="pointer-events-none absolute bottom-4 left-4 z-10">
        <div className="pointer-events-auto">
          <CanvasZoomControls />
        </div>
      </div>
      {menu ? <CanvasContextMenu menu={menu} onClose={() => setMenu(null)} /> : null}
    </div>
  );
}
