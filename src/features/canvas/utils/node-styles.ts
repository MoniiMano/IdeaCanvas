import type { NodeColor, TaskPriority, TaskStatus } from "@/features/canvas/types/flow";

export const nodeColorClasses: Record<NodeColor, { bar: string; soft: string; chip: string }> = {
  indigo: { bar: "bg-indigo-500", soft: "bg-indigo-50", chip: "text-indigo-700 bg-indigo-50" },
  teal: { bar: "bg-teal-600", soft: "bg-teal-50", chip: "text-teal-800 bg-teal-50" },
  amber: { bar: "bg-amber-500", soft: "bg-amber-50", chip: "text-amber-800 bg-amber-50" },
  rose: { bar: "bg-rose-500", soft: "bg-rose-50", chip: "text-rose-800 bg-rose-50" },
  slate: { bar: "bg-stone-400", soft: "bg-stone-100", chip: "text-stone-700 bg-stone-100" },
};

export const priorityLabel: Record<TaskPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

export const statusLabel: Record<TaskStatus, string> = {
  todo: "To do",
  "in-progress": "In progress",
  done: "Done",
};

export const statusClass: Record<TaskStatus, string> = {
  todo: "bg-stone-100 text-stone-700",
  "in-progress": "bg-indigo-50 text-indigo-700",
  done: "bg-emerald-50 text-emerald-800",
};
