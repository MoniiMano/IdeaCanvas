"use client";

import { memo } from "react";
import type { NodeProps } from "@xyflow/react";

import { NodeChrome } from "@/features/canvas/nodes/NodeChrome";
import { nodeColorClasses } from "@/features/canvas/utils/node-styles";
import type { IdeaFlowNode } from "@/features/canvas/types/flow";

function IdeaNodeComponent({ id, data, selected }: NodeProps<IdeaFlowNode>) {
  const colors = nodeColorClasses[data.color];

  return (
    <NodeChrome id={id} selected={selected} className="w-56">
      <div className={`h-1.5 rounded-t-xl ${colors.bar}`} />
      <div className="px-3 py-2.5">
        <p className="text-[11px] font-medium uppercase tracking-wide text-stone-400">Idea</p>
        <p className="mt-1 text-sm font-semibold leading-5 text-stone-900">{data.title}</p>
        {data.description ? <p className="mt-1 line-clamp-3 text-xs leading-5 text-stone-500">{data.description}</p> : null}
        {data.tags.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-1">
            {data.tags.map((tag) => (
              <span key={tag} className={`rounded-md px-1.5 py-0.5 text-[11px] ${colors.chip}`}>
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </NodeChrome>
  );
}

export const IdeaNode = memo(IdeaNodeComponent);
