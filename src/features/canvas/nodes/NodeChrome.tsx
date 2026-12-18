import type { ReactNode } from "react";
import { Handle, Position } from "@xyflow/react";

import { cn } from "@/lib/helpers/cn";
import { useCanvasStore } from "@/features/canvas/store/canvas-store";

interface NodeChromeProps {
  id: string;
  selected: boolean;
  children: ReactNode;
  className?: string;
  showTarget?: boolean;
  showSource?: boolean;
}

export function NodeChrome({ id, selected, children, className, showTarget = true, showSource = true }: NodeChromeProps) {
  const connectSource = useCanvasStore((state) => state.connectSourceId === id);

  return (
    <div
      className={cn(
        "rounded-xl border bg-white shadow-sm",
        selected || connectSource ? "border-accent ring-2 ring-accent/30" : "border-stone-200",
        className,
      )}
    >
      {showTarget ? <Handle type="target" position={Position.Left} /> : null}
      {children}
      {showSource ? <Handle type="source" position={Position.Right} /> : null}
    </div>
  );
}
