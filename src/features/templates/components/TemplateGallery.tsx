"use client";

import { Button } from "@/components/ui/Button";
import { boardTypeLabels } from "@/features/boards/types/board";
import { boardTemplates } from "@/features/templates/data/templates";
import { useUiStore } from "@/store/ui-store";

export function TemplateGallery() {
  const openCreate = useUiStore((state) => state.openCreate);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {boardTemplates.map((template) => (
        <article key={template.id} className="flex flex-col rounded-2xl border border-border bg-surface p-4 shadow-card">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold">{template.title}</h2>
            <span className="text-xs text-muted">{boardTypeLabels[template.type]}</span>
          </div>
          <p className="mt-2 flex-1 text-sm leading-6 text-muted">{template.description}</p>
          <p className="mt-3 text-xs text-subtle">
            {template.audience} · {template.nodes.length} nodes · {template.edges.length} connections
          </p>
          <Button className="mt-4 self-start" variant="secondary" onClick={() => openCreate(template.id)}>
            Use template
          </Button>
        </article>
      ))}
    </div>
  );
}
