"use client";

import { useMemo } from "react";

import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { useCanvasStore } from "@/features/canvas/store/canvas-store";
import { nextGraphOrigin } from "@/features/canvas/utils/layout";
import { convertToProject } from "@/features/project-conversion/services/convert-to-project";
import { planToGraph } from "@/features/project-conversion/utils/plan-graph";
import { priorityLabel } from "@/features/canvas/utils/node-styles";

interface ProjectConversionDialogProps {
  open: boolean;
  onClose: () => void;
}

export function ProjectConversionDialog({ open, onClose }: ProjectConversionDialogProps) {
  const nodes = useCanvasStore((state) => state.nodes);
  const applyGraph = useCanvasStore((state) => state.applyGraph);
  const selectedIds = nodes.filter((node) => node.selected).map((node) => node.id);
  const plan = useMemo(() => convertToProject(nodes, selectedIds), [nodes, selectedIds]);

  function apply() {
    if (plan.phases.length === 0) return;
    const graph = planToGraph(plan, nextGraphOrigin(nodes));
    applyGraph(graph.nodes, graph.edges);
    onClose();
  }

  return (
    <Dialog
      open={open}
      title="Convert to a project plan"
      description="Actionable ideas become tasks, grouped into phases. The original nodes stay on the board. This draft uses keyword rules, not a live model."
      onClose={onClose}
      wide
    >
      <p className="text-sm leading-6 text-muted">{plan.summary}</p>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {plan.phases.map((phase) => (
          <section key={phase.id} className="rounded-xl border border-border p-3">
            <h3 className="text-sm font-semibold">{phase.title}</h3>
            <ul className="mt-2 space-y-2">
              {phase.tasks.map((task) => (
                <li key={task.id} className="text-sm">
                  <span className="font-medium">{task.title}</span>
                  <span className="mt-0.5 block text-xs text-muted">
                    {priorityLabel[task.priority]}
                    {task.dependsOn.length ? " · depends on the previous task in this phase" : ""}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button variant="primary" disabled={plan.phases.length === 0} onClick={apply}>
          Add plan to board
        </Button>
      </div>
    </Dialog>
  );
}
