import { z } from "zod";

export const aiRequestSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.enum(["organize", "mind-map", "project-plan"]),
    notes: z.string().trim().min(8, "Add a little more detail.").max(8000),
  }),
  z.object({
    action: z.enum(["summarize", "related"]),
    board: z.object({
      title: z.string(),
      description: z.string(),
      nodes: z.array(z.object({
        id: z.string(),
        type: z.string(),
        title: z.string(),
      })).max(400),
    }),
  }),
]);
