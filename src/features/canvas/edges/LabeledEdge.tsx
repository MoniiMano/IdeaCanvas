"use client";

import { memo } from "react";
import { BaseEdge, EdgeLabelRenderer, getBezierPath, getSmoothStepPath, getStraightPath, type EdgeProps } from "@xyflow/react";

import type { CanvasEdge } from "@/features/canvas/types/flow";

function LabeledEdgeComponent(props: EdgeProps<CanvasEdge>) {
  const route = props.data?.route ?? "smooth";
  const variant = props.data?.variant ?? "solid";
  const pathArgs = {
    sourceX: props.sourceX,
    sourceY: props.sourceY,
    sourcePosition: props.sourcePosition,
    targetX: props.targetX,
    targetY: props.targetY,
    targetPosition: props.targetPosition,
  };
  const [path, labelX, labelY] =
    route === "straight" ? getStraightPath(pathArgs) : route === "curve" ? getBezierPath(pathArgs) : getSmoothStepPath(pathArgs);

  const stroke = props.selected ? "#4f46e5" : variant === "emphasis" ? "#44403c" : "#a8a29e";

  return (
    <>
      <BaseEdge
        id={props.id}
        path={path}
        markerEnd={props.markerEnd}
        interactionWidth={18}
        style={{
          stroke,
          strokeWidth: variant === "emphasis" ? 2 : 1.5,
          strokeDasharray: variant === "dashed" ? "6 4" : undefined,
        }}
      />
      {props.data?.label ? (
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan absolute rounded-md border border-stone-200 bg-white px-1.5 py-0.5 text-[11px] text-stone-600"
            style={{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)` }}
          >
            {props.data.label}
          </div>
        </EdgeLabelRenderer>
      ) : null}
    </>
  );
}

export const LabeledEdge = memo(LabeledEdgeComponent);
