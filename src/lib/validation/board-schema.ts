import { z } from "zod";

import { boardTypes } from "@/features/boards/types/board";
import { nodeColors } from "@/features/canvas/types/flow";

const edgeRouteSchema = z.enum(["smooth", "curve", "straight"]);
const edgeVariantSchema = z.enum(["solid", "dashed", "emphasis"]);

export const boardSettingsSchema = z.object({
  showGrid: z.boolean(),
  showMinimap: z.boolean(),
  snapToGrid: z.boolean(),
  edgeRoute: edgeRouteSchema,
  sharePermission: z.enum(["view", "comment", "edit"]),
});

const ideaDataSchema = z.object({
  kind: z.literal("idea"),
  title: z.string(),
  description: z.string(),
  tags: z.array(z.string()),
  color: z.enum(nodeColors),
});

const noteDataSchema = z.object({
  kind: z.literal("note"),
  title: z.string(),
  content: z.string(),
  expanded: z.boolean(),
});

const taskDataSchema = z.object({
  kind: z.literal("task"),
  title: z.string(),
  status: z.enum(["todo", "in-progress", "done"]),
  priority: z.enum(["low", "medium", "high"]),
  dueDate: z.string(),
});

const decisionDataSchema = z.object({
  kind: z.literal("decision"),
  question: z.string(),
  branches: z.array(z.object({ id: z.string(), label: z.string() })).min(1),
});

const groupDataSchema = z.object({
  kind: z.literal("group"),
  title: z.string(),
  tint: z.enum(nodeColors),
});

const markerDataSchema = z.object({
  kind: z.enum(["start", "end"]),
  label: z.string(),
});

const textDataSchema = z.object({
  kind: z.literal("text"),
  text: z.string(),
});

export const nodeDataSchema = z.discriminatedUnion("kind", [
  ideaDataSchema,
  noteDataSchema,
  taskDataSchema,
  decisionDataSchema,
  groupDataSchema,
  markerDataSchema,
  textDataSchema,
]);

export const exportNodeSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["idea", "note", "task", "decision", "group", "start", "end", "text"]),
  position: z.object({
    x: z.number(),
    y: z.number(),
  }),
  data: nodeDataSchema,
  style: z
    .object({
      width: z.union([z.number(), z.string()]).optional(),
      height: z.union([z.number(), z.string()]).optional(),
    })
    .optional(),
  zIndex: z.number().optional(),
  initialWidth: z.number().optional(),
  initialHeight: z.number().optional(),
}).superRefine((node, context) => {
  if (node.data.kind !== node.type) {
    context.addIssue({
      code: "custom",
      path: ["data", "kind"],
      message: `Node ${node.id} has type "${node.type}" but data.kind "${node.data.kind}".`,
    });
  }
});

export const exportEdgeSchema = z.object({
  id: z.string().min(1),
  source: z.string().min(1),
  target: z.string().min(1),
  sourceHandle: z.string().nullable().optional(),
  targetHandle: z.string().nullable().optional(),
  data: z
    .object({
      label: z.string().optional(),
      variant: edgeVariantSchema.optional(),
      route: edgeRouteSchema.optional(),
    })
    .optional(),
});

export const boardExportSchema = z
  .object({
    format: z.literal("ideacanvas-board"),
    version: z.literal(1),
    exportedAt: z.string().optional(),
    board: z.object({
      title: z.string().trim().min(1).max(80),
      description: z.string().max(240),
      type: z.enum(boardTypes),
      templateId: z.string().nullable().optional(),
      settings: boardSettingsSchema.partial().optional(),
      nodes: z.array(exportNodeSchema),
      edges: z.array(exportEdgeSchema),
    }),
  })
  .superRefine((document, context) => {
    const ids = new Set(document.board.nodes.map((node) => node.id));
    for (const edge of document.board.edges) {
      if (!ids.has(edge.source) || !ids.has(edge.target)) {
        context.addIssue({
          code: "custom",
          path: ["board", "edges"],
          message: `Connection ${edge.id} points at a missing node.`,
        });
      }
    }
  });

export type BoardExportDocument = z.infer<typeof boardExportSchema>;

export function validationMessage(error: z.ZodError): string {
  return error.issues
    .slice(0, 3)
    .map((issue) => issue.message)
    .join(" ");
}
