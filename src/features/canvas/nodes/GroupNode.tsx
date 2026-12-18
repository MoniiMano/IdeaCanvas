"use client";

import { memo } from "react";
import { NodeResizer, type NodeProps } from "@xyflow/react";

import { nodeColorClasses } from "@/features/canvas/utils/node-styles";
import { useCanvasStore } from "@/features/canvas/store/canvas-store";
import type { GroupFlowNode } from "@/features/canvas/types/flow";

function GroupNodeComponent({ id, data, selected }: NodeProps<GroupFlowNode>) {
  const colors = nodeColorClasses[data.tint];
  const beginCheckpoint = useCanvasStore((state) => state.beginCheckpoint);
  const endCheckpoint = useCanvasStore((state) => state.endCheckpoint);

  return (
    <div className={`h-full w-full rounded-2xl border border-dashed ${colors.soft}`}>
      <NodeResizer
        isVisible={selected}
        minWidth={220}
        minHeight={140}
        lineClassName="!border-indigo-400"
        handleClassName="!h-2 !w-2 !bg-white !border-indigo-500"
        onResizeStart={beginCheckpoint}
        onResizeEnd={endCheckpoint}
      />
      <div className="flex items-center gap-2 px-3 py-2">
        <span className={`h-2 w-2 rounded-full ${colors.bar}`} />
        <p className="text-xs font-semibold uppercase tracking-wide text-stone-600">{data.title}</p>
      </div>
      <span className="sr-only">Group {id}</span>
    </div>
  );
}

export const GroupNode = memo(GroupNodeComponent);
