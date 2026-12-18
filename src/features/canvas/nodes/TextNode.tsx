"use client";

import { memo } from "react";
import type { NodeProps } from "@xyflow/react";

import { NodeChrome } from "@/features/canvas/nodes/NodeChrome";
import type { TextFlowNode } from "@/features/canvas/types/flow";

function TextNodeComponent({ id, data, selected }: NodeProps<TextFlowNode>) {
  return (
    <NodeChrome id={id} selected={selected} className="max-w-xs border-transparent bg-transparent shadow-none">
      <p className="px-1 text-sm font-medium text-stone-700">{data.text}</p>
    </NodeChrome>
  );
}

export const TextNode = memo(TextNodeComponent);
