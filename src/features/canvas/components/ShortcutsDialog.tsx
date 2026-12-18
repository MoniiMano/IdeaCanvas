"use client";

import { Dialog } from "@/components/ui/Dialog";

const rows = [
  ["V", "Select"],
  ["H", "Pan"],
  ["C", "Connect two nodes"],
  ["I / N / K", "Idea, note, task"],
  ["D / G / T", "Decision, group, text"],
  ["Delete", "Delete selection"],
  ["Ctrl or Cmd + Z", "Undo"],
  ["Ctrl or Cmd + Shift + Z", "Redo"],
  ["Ctrl or Cmd + D", "Duplicate"],
  ["Ctrl or Cmd + S", "Save now"],
  ["Ctrl or Cmd + scroll", "Zoom"],
  ["Scroll", "Pan"],
  ["Escape", "Return to select"],
];

export function ShortcutsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} title="Keyboard shortcuts" description="Shortcuts stay quiet while you are typing in a field." onClose={onClose}>
      <dl className="grid grid-cols-[8rem_1fr] gap-y-2 text-sm">
        {rows.map(([key, label]) => (
          <div key={key} className="contents">
            <dt className="font-medium">{key}</dt>
            <dd className="text-muted">{label}</dd>
          </div>
        ))}
      </dl>
    </Dialog>
  );
}
