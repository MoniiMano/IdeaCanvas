"use client";

import { memo } from "react";
import type { NodeProps } from "@xyflow/react";

import { NodeChrome } from "@/features/canvas/nodes/NodeChrome";
import { priorityLabel, statusClass, statusLabel } from "@/features/canvas/utils/node-styles";
import type { TaskFlowNode, TaskStatus } from "@/features/canvas/types/flow";
import { useCanvasStore } from "@/features/canvas/store/canvas-store";

const nextStatus: Record<TaskStatus, TaskStatus> = {
  todo: "in-progress",
  "in-progress": "done",
  done: "todo",
};

function TaskNodeComponent({ id, data, selected }: NodeProps<TaskFlowNode>) {
  const updateNodeData = useCanvasStore((state) => state.updateNodeData);

  return (
    <NodeChrome id={id} selected={selected} className="w-60">
      <div className="px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-medium uppercase tracking-wide text-stone-400">Task</p>
          <span className="text-[11px] text-stone-500">{priorityLabel[data.priority]}</span>
        </div>
        <p className="mt-1 text-sm font-semibold leading-5 text-stone-900">{data.title}</p>
        <div className="mt-2 flex items-center justify-between gap-2">
          <button
            type="button"
            className={`nodrag nopan rounded-md px-1.5 py-0.5 text-[11px] font-medium ${statusClass[data.status]}`}
            onClick={() => updateNodeData(id, { status: nextStatus[data.status] })}
          >
            {statusLabel[data.status]}
          </button>
          {data.dueDate ? <span className="text-[11px] text-stone-500">{data.dueDate}</span> : null}
        </div>
      </div>
    </NodeChrome>
  );
}

export const TaskNode = memo(TaskNodeComponent);
