"use client";

import type { CanvasNode } from "@/features/canvas/types/flow";
import { nodeColors, type NodeColor } from "@/features/canvas/types/flow";
import { useCanvasStore } from "@/features/canvas/store/canvas-store";

export interface ContextMenuState {
  x: number;
  y: number;
  nodeId: string | null;
}

interface CanvasContextMenuProps {
  menu: ContextMenuState;
  onClose: () => void;
}

export function CanvasContextMenu({ menu, onClose }: CanvasContextMenuProps) {
  const nodes = useCanvasStore((state) => state.nodes);
  const duplicateSelection = useCanvasStore((state) => state.duplicateSelection);
  const deleteSelection = useCanvasStore((state) => state.deleteSelection);
  const updateNodeData = useCanvasStore((state) => state.updateNodeData);
  const setTool = useCanvasStore((state) => state.setTool);
  const node = nodes.find((item) => item.id === menu.nodeId) ?? null;

  function run(action: () => void) {
    action();
    onClose();
  }

  return (
    <div
      role="menu"
      className="fixed z-50 w-48 rounded-xl border border-border bg-surface p-1 shadow-card"
      style={{ left: menu.x, top: menu.y }}
    >
      {node ? (
        <>
          <MenuButton label="Duplicate" onClick={() => run(duplicateSelection)} />
          <MenuButton label="Delete" danger onClick={() => run(deleteSelection)} />
          {node.data.kind === "idea" ? (
            <div className="mt-1 flex gap-1 border-t border-border px-2 py-2">
              {nodeColors.map((color) => (
                <button
                  key={color}
                  type="button"
                  aria-label={`Color ${color}`}
                  className="h-4 w-4 rounded-full border border-black/10"
                  style={{ background: swatch(color) }}
                  onClick={() => run(() => updateNodeData(node.id, { color }))}
                />
              ))}
            </div>
          ) : null}
        </>
      ) : (
        <>
          <MenuButton label="Add idea" onClick={() => run(() => setTool("idea"))} />
          <MenuButton label="Add note" onClick={() => run(() => setTool("note"))} />
          <MenuButton label="Add task" onClick={() => run(() => setTool("task"))} />
        </>
      )}
    </div>
  );
}

function MenuButton({ label, onClick, danger = false }: { label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button
      type="button"
      role="menuitem"
      className={`flex w-full rounded-lg px-2.5 py-2 text-left text-sm hover:bg-surface-muted ${danger ? "text-danger" : ""}`}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

function swatch(color: NodeColor): string {
  if (color === "indigo") return "#4f46e5";
  if (color === "teal") return "#0f766e";
  if (color === "amber") return "#d97706";
  if (color === "rose") return "#e11d48";
  return "#a8a29e";
}

export function selectedNode(nodes: CanvasNode[], id: string | null): CanvasNode | null {
  return nodes.find((node) => node.id === id) ?? null;
}
