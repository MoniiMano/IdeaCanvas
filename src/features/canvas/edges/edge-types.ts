import type { EdgeTypes } from "@xyflow/react";

import { LabeledEdge } from "@/features/canvas/edges/LabeledEdge";

export const canvasEdgeTypes = {
  labeled: LabeledEdge,
} satisfies EdgeTypes;
