"use client";

import { memo } from "react";
import type { NodeProps } from "@xyflow/react";

import { NodeChrome } from "@/features/canvas/nodes/NodeChrome";
import type { EndFlowNode, StartFlowNode } from "@/features/canvas/types/flow";

function StartEndNodeComponent({ id, data, selected, type }: NodeProps<StartFlowNode | EndFlowNode>) {
  const isStart = type === "start" || data.kind === "start";

  return (
    <NodeChrome
      id={id}
      selected={selected}
      showTarget={!isStart}
      showSource={isStart}
      className={isStart ? "bg-stone-900 text-white" : "bg-white"}
    >
      <div className="px-4 py-2 text-center">
        <p className={`text-[10px] font-medium uppercase tracking-wide ${isStart ? "text-stone-300" : "text-stone-400"}`}>
          {isStart ? "Start" : "End"}
        </p>
        <p className={`text-sm font-semibold ${isStart ? "text-white" : "text-stone-900"}`}>{data.label}</p>
      </div>
    </NodeChrome>
  );
}

export const StartEndNode = memo(StartEndNodeComponent);
