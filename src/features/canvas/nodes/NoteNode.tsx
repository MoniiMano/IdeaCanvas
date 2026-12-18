"use client";

import { memo } from "react";
import type { NodeProps } from "@xyflow/react";
import { ChevronDown, ChevronUp } from "lucide-react";

import { NodeChrome } from "@/features/canvas/nodes/NodeChrome";
import { useCanvasStore } from "@/features/canvas/store/canvas-store";
import type { NoteFlowNode } from "@/features/canvas/types/flow";

function renderNote(content: string) {
  return content.split("\n").map((line, index) => {
    const bullet = line.match(/^\s*[-*]\s+(.*)/);
    const html = (bullet?.[1] ?? line)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>");

    if (bullet) {
      return <li key={index} className="ml-4 list-disc" dangerouslySetInnerHTML={{ __html: html }} />;
    }
    return <p key={index} dangerouslySetInnerHTML={{ __html: html || "&nbsp;" }} />;
  });
}

function NoteNodeComponent({ id, data, selected }: NodeProps<NoteFlowNode>) {
  const updateNodeData = useCanvasStore((state) => state.updateNodeData);

  return (
    <NodeChrome id={id} selected={selected} className="w-64">
      <div className="flex items-start justify-between gap-2 px-3 py-2.5">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-wide text-stone-400">Note</p>
          <p className="mt-1 text-sm font-semibold leading-5 text-stone-900">{data.title}</p>
        </div>
        <button
          type="button"
          className="nodrag nopan rounded-md p-1 text-stone-400 hover:bg-stone-100"
          aria-label={data.expanded ? "Collapse note" : "Expand note"}
          onClick={() => updateNodeData(id, { expanded: !data.expanded })}
        >
          {data.expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>
      {data.expanded ? (
        <div className="space-y-1 border-t border-stone-100 px-3 py-2 text-xs leading-5 text-stone-600">
          {data.content ? renderNote(data.content) : <p className="text-stone-400">Empty note</p>}
        </div>
      ) : null}
    </NodeChrome>
  );
}

export const NoteNode = memo(NoteNodeComponent);
