"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";

import { cn } from "@/lib/helpers/cn";
import { useCanvasStore } from "@/features/canvas/store/canvas-store";
import type { DecisionFlowNode } from "@/features/canvas/types/flow";

function DecisionNodeComponent({ id, data, selected }: NodeProps<DecisionFlowNode>) {
  const connectSource = useCanvasStore((state) => state.connectSourceId === id);

  return (
    <div
      className={cn(
        "w-64 rounded-xl border bg-white shadow-sm",
        selected || connectSource ? "border-accent ring-2 ring-accent/30" : "border-rose-200",
      )}
    >
      <Handle type="target" position={Position.Left} />
      <div className="px-3 py-2.5">
        <p className="text-[11px] font-medium uppercase tracking-wide text-rose-500">Decision</p>
        <p className="mt-1 text-sm font-semibold leading-5 text-stone-900">{data.question}</p>
        <div className="relative mt-3 space-y-1">
          {data.branches.map((branch, index) => (
            <div key={branch.id} className="flex items-center justify-between pr-3 text-xs text-stone-600">
              <span>{branch.label}</span>
              <Handle
                id={branch.id}
                type="source"
                position={Position.Right}
                style={{ top: 46 + index * 22 }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export const DecisionNode = memo(DecisionNodeComponent);
