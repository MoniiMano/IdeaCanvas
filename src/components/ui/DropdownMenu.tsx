"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/helpers/cn";

export interface MenuAction {
  id: string;
  label: string;
  tone?: "default" | "danger";
  onSelect: () => void;
}

interface DropdownMenuProps {
  label: string;
  trigger: ReactNode;
  actions: MenuAction[];
  align?: "left" | "right";
}

export function DropdownMenu({ label, trigger, actions, align = "right" }: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <div onClick={(event) => event.stopPropagation()}>
        <button
          type="button"
          aria-label={label}
          aria-expanded={open}
          aria-haspopup="menu"
          className="inline-flex"
          onClick={() => setOpen((value) => !value)}
        >
          {trigger}
        </button>
      </div>
      {open ? (
        <div
          role="menu"
          className={cn(
            "absolute z-30 mt-1 min-w-40 rounded-xl border border-border bg-surface p-1 shadow-card",
            align === "right" ? "right-0" : "left-0",
          )}
        >
          {actions.map((action) => (
            <button
              key={action.id}
              type="button"
              role="menuitem"
              className={cn(
                "flex w-full rounded-lg px-2.5 py-2 text-left text-sm hover:bg-surface-muted",
                action.tone === "danger" && "text-danger",
              )}
              onClick={(event) => {
                event.stopPropagation();
                setOpen(false);
                action.onSelect();
              }}
            >
              {action.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
