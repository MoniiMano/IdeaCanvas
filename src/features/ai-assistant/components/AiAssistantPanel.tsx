"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { requestAi } from "@/features/ai-assistant/services/ai-client";
import type { AiAction, AiResult } from "@/features/ai-assistant/types/ai";
import { suggestionToGraph } from "@/features/ai-assistant/utils/suggestion-graph";
import { useCanvasStore } from "@/features/canvas/store/canvas-store";
import { nodeTitle } from "@/features/canvas/utils/node-factory";
import { nextGraphOrigin } from "@/features/canvas/utils/layout";
import { createNoteNode } from "@/features/canvas/utils/node-factory";
import { createId } from "@/lib/helpers/id";

const notesSchema = z.object({
  notes: z.string().trim().min(8, "Add a little more detail.").max(8000),
});

type NotesValues = z.infer<typeof notesSchema>;

const actions: Array<{ id: AiAction; label: string; needsNotes: boolean }> = [
  { id: "organize", label: "Organize notes", needsNotes: true },
  { id: "mind-map", label: "Generate mind map", needsNotes: true },
  { id: "project-plan", label: "Create project plan", needsNotes: true },
  { id: "related", label: "Find related ideas", needsNotes: false },
  { id: "summarize", label: "Summarize board", needsNotes: false },
];

export function AiAssistantPanel() {
  const form = useForm<NotesValues>({
    resolver: zodResolver(notesSchema),
    defaultValues: { notes: "" },
  });
  const [pending, setPending] = useState<AiAction | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AiResult | null>(null);
  const applyGraph = useCanvasStore((state) => state.applyGraph);
  const nodes = useCanvasStore((state) => state.nodes);

  async function run(action: AiAction) {
    setError(null);
    setPending(action);
    try {
      const state = useCanvasStore.getState();
      const board = {
        title: state.title,
        description: state.description,
        nodes: state.nodes.map((node) => ({ id: node.id, type: node.type, title: nodeTitle(node) })),
      };
      if (action === "summarize" || action === "related") {
        const response = await requestAi({ action, board });
        setResult(response.result);
        return;
      }
      const valid = await form.trigger();
      if (!valid) return;
      const response = await requestAi({ action, notes: form.getValues("notes") });
      setResult(response.result);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The assistant could not answer.");
    } finally {
      setPending(null);
    }
  }

  function addToBoard() {
    if (!result) return;
    if (result.action === "summarize") {
      const note = createNoteNode(createId("node"), nextGraphOrigin(nodes), {
        title: "Board summary",
        content: result.summary,
      });
      applyGraph([note], []);
      return;
    }
    const graph = suggestionToGraph(result, nextGraphOrigin(nodes));
    applyGraph(graph.nodes, graph.edges);
    setResult(null);
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-sm font-semibold">Assistant</h2>
        <p className="mt-1 text-xs leading-5 text-muted">
          Mock assistant. Notes are organized on the server by rules, not by an external model. No provider key is used.
        </p>
      </div>
      <Textarea
        label="Messy notes"
        placeholder="I want to create a portfolio, add project pages, include animations..."
        {...form.register("notes")}
        error={form.formState.errors.notes?.message}
      />
      <div className="flex flex-col gap-2">
        {actions.map((action) => (
          <Button key={action.id} size="sm" disabled={pending !== null} onClick={() => void run(action.id)}>
            {pending === action.id ? "Working…" : action.label}
          </Button>
        ))}
      </div>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {result ? (
        <div className="rounded-xl border border-border bg-surface-muted p-3">
          <p className="text-xs font-medium uppercase tracking-wide text-subtle">Mock result</p>
          <p className="mt-1 text-sm font-semibold">{result.mainTopic}</p>
          <p className="mt-1 text-sm leading-6 text-muted">{result.summary}</p>
          {result.ideas.length > 0 ? (
            <ul className="mt-2 space-y-1 text-sm">
              {result.ideas.slice(0, 8).map((idea) => (
                <li key={idea.id}>{idea.title}</li>
              ))}
            </ul>
          ) : null}
          {result.tasks.length > 0 ? (
            <ul className="mt-2 space-y-1 text-sm">
              {result.tasks.slice(0, 8).map((task) => (
                <li key={task.id}>{task.phase}: {task.title}</li>
              ))}
            </ul>
          ) : null}
          <Button className="mt-3" size="sm" variant="primary" onClick={addToBoard}>
            {result.action === "summarize" ? "Add summary note" : "Add to board"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
