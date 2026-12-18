import type { CanvasNode } from "@/features/canvas/types/flow";

const swatches: Record<string, string> = {
  idea: "#4f46e5",
  note: "#0f766e",
  task: "#b45309",
  decision: "#be123c",
  group: "#d6d3d1",
  start: "#1c1917",
  end: "#a8a29e",
  text: "#78716c",
};

export function BoardPreview({ nodes }: { nodes: CanvasNode[] }) {
  if (nodes.length === 0) {
    return <div className="flex h-full items-center justify-center text-xs text-muted">Empty canvas</div>;
  }

  const xs = nodes.map((node) => node.position.x);
  const ys = nodes.map((node) => node.position.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = Math.max(maxX - minX, 1);
  const spanY = Math.max(maxY - minY, 1);

  return (
    <div className="relative h-full w-full">
      {nodes.slice(0, 18).map((node) => {
        const left = ((node.position.x - minX) / spanX) * 78 + 8;
        const top = ((node.position.y - minY) / spanY) * 68 + 10;
        const wide = node.type === "group" || node.type === "note";
        return (
          <span
            key={node.id}
            className="absolute rounded-sm"
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: wide ? 28 : 18,
              height: node.type === "group" ? 16 : 8,
              background: swatches[node.type] ?? "#a8a29e",
              opacity: node.type === "group" ? 0.45 : 0.9,
            }}
          />
        );
      })}
    </div>
  );
}
