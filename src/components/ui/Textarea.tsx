import type { TextareaHTMLAttributes } from "react";

import { cn } from "@/lib/helpers/cn";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export function Textarea({ label, hint, error, id, className, ...props }: TextareaProps) {
  const inputId = id ?? props.name;
  return (
    <label className="flex flex-col gap-1.5 text-sm" htmlFor={inputId}>
      {label ? <span className="font-medium text-foreground">{label}</span> : null}
      <textarea
        id={inputId}
        className={cn(
          "min-h-28 resize-y rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none",
          "placeholder:text-subtle focus:border-accent focus:ring-2 focus:ring-accent/20",
          error && "border-danger",
          className,
        )}
        {...props}
      />
      {error ? <span className="text-xs text-danger">{error}</span> : null}
      {!error && hint ? <span className="text-xs text-muted">{hint}</span> : null}
    </label>
  );
}
