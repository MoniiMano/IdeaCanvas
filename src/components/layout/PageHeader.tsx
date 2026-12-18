"use client";

import { Menu, Plus } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { useUiStore } from "@/store/ui-store";

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: "create" | "none";
}

export function PageHeader({ title, description, action = "create" }: PageHeaderProps) {
  const openCreate = useUiStore((state) => state.openCreate);
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen);

  return (
    <header className="flex flex-col gap-4 border-b border-border bg-surface/80 px-4 py-4 sm:px-6 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex items-start gap-3">
        <button
          type="button"
          className="mt-0.5 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border lg:hidden"
          aria-label="Open navigation"
          onClick={() => setMobileNavOpen(true)}
        >
          <Menu size={16} />
        </button>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-subtle">Workspace</p>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {description ? <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">{description}</p> : null}
        </div>
      </div>
      {action === "create" ? (
        <Button variant="primary" onClick={() => openCreate(null)}>
          <Plus size={16} />
          Create board
        </Button>
      ) : null}
    </header>
  );
}
