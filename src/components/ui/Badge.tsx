import { cn } from "@/lib/helpers/cn";

export function Badge({ children, className }: { children: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-md bg-surface-muted px-1.5 py-0.5 text-xs font-medium text-muted", className)}>
      {children}
    </span>
  );
}
