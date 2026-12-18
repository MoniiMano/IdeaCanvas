"use client";

import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { useCanvasStore } from "@/features/canvas/store/canvas-store";
import { nodeColors, type NodeColor } from "@/features/canvas/types/flow";
import { nodeTitle } from "@/features/canvas/utils/node-factory";

export function CanvasPropertiesPanel({ onConvert }: { onConvert: () => void }) {
  const nodes = useCanvasStore((state) => state.nodes);
  const edges = useCanvasStore((state) => state.edges);
  const settings = useCanvasStore((state) => state.settings);
  const description = useCanvasStore((state) => state.description);
  const selectedNodes = nodes.filter((node) => node.selected);
  const selectedEdge = edges.find((edge) => edge.selected);
  const updateNodeData = useCanvasStore((state) => state.updateNodeData);
  const updateEdgeData = useCanvasStore((state) => state.updateEdgeData);
  const updateSettings = useCanvasStore((state) => state.updateSettings);
  const setDescription = useCanvasStore((state) => state.setDescription);
  const applyEdgeRouteToAll = useCanvasStore((state) => state.applyEdgeRouteToAll);
  const duplicateSelection = useCanvasStore((state) => state.duplicateSelection);
  const deleteSelection = useCanvasStore((state) => state.deleteSelection);
  const beginCheckpoint = useCanvasStore((state) => state.beginCheckpoint);
  const endCheckpoint = useCanvasStore((state) => state.endCheckpoint);

  const focus = { onFocus: beginCheckpoint, onBlur: endCheckpoint };

  if (selectedNodes.length > 1) {
    return (
      <Panel title="Selection">
        <p className="text-sm text-muted">{selectedNodes.length} items selected. They move together when dragged.</p>
        <div className="mt-4 flex gap-2">
          <Button size="sm" onClick={duplicateSelection}>Duplicate</Button>
          <Button size="sm" variant="danger" onClick={deleteSelection}>Delete</Button>
        </div>
      </Panel>
    );
  }

  if (selectedNodes.length === 1) {
    const node = selectedNodes[0];
    if (!node) return null;
    return (
      <Panel title={nodeTitle(node)}>
        <p className="text-xs uppercase tracking-wide text-subtle">{node.data.kind}</p>
        {node.data.kind === "idea" ? (
          <div className="mt-3 flex flex-col gap-3">
            <Field label="Title">
              <input className={fieldClass} value={node.data.title} {...focus} onChange={(event) => updateNodeData(node.id, { title: event.target.value })} />
            </Field>
            <Field label="Description">
              <textarea className={areaClass} value={node.data.description} {...focus} onChange={(event) => updateNodeData(node.id, { description: event.target.value })} />
            </Field>
            <Field label="Tags" hint="Comma separated">
              <input
                className={fieldClass}
                value={node.data.tags.join(", ")}
                {...focus}
                onChange={(event) =>
                  updateNodeData(node.id, {
                    tags: event.target.value.split(",").map((tag) => tag.trim()).filter(Boolean),
                  })
                }
              />
            </Field>
            <ColorRow value={node.data.color} onChange={(color) => updateNodeData(node.id, { color })} />
          </div>
        ) : null}
        {node.data.kind === "note" ? (
          <div className="mt-3 flex flex-col gap-3">
            <Field label="Title">
              <input className={fieldClass} value={node.data.title} {...focus} onChange={(event) => updateNodeData(node.id, { title: event.target.value })} />
            </Field>
            <Field label="Content" hint="Use **bold**, *italic*, and lines starting with -.">
              <textarea className={areaClass} value={node.data.content} {...focus} onChange={(event) => updateNodeData(node.id, { content: event.target.value })} />
            </Field>
          </div>
        ) : null}
        {node.data.kind === "task" ? (
          <div className="mt-3 flex flex-col gap-3">
            <Field label="Title">
              <input className={fieldClass} value={node.data.title} {...focus} onChange={(event) => updateNodeData(node.id, { title: event.target.value })} />
            </Field>
            <Field label="Status">
              <select className={fieldClass} value={node.data.status} onChange={(event) => updateNodeData(node.id, { status: event.target.value as typeof node.data.status })}>
                <option value="todo">To do</option>
                <option value="in-progress">In progress</option>
                <option value="done">Done</option>
              </select>
            </Field>
            <Field label="Priority">
              <select className={fieldClass} value={node.data.priority} onChange={(event) => updateNodeData(node.id, { priority: event.target.value as typeof node.data.priority })}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </Field>
            <Field label="Due date">
              <input className={fieldClass} placeholder="Apr 12" value={node.data.dueDate} {...focus} onChange={(event) => updateNodeData(node.id, { dueDate: event.target.value })} />
            </Field>
          </div>
        ) : null}
        {node.data.kind === "decision" ? (
          <div className="mt-3 flex flex-col gap-3">
            <Field label="Question">
              <textarea className={areaClass} value={node.data.question} {...focus} onChange={(event) => updateNodeData(node.id, { question: event.target.value })} />
            </Field>
            {node.data.branches.map((branch, index) => (
              <Field key={branch.id} label={`Branch ${index + 1}`}>
                <input
                  className={fieldClass}
                  value={branch.label}
                  {...focus}
                  onChange={(event) =>
                    updateNodeData(node.id, {
                      branches: node.data.kind === "decision"
                        ? node.data.branches.map((item) => item.id === branch.id ? { ...item, label: event.target.value } : item)
                        : [],
                    })
                  }
                />
              </Field>
            ))}
          </div>
        ) : null}
        {node.data.kind === "group" ? (
          <div className="mt-3 flex flex-col gap-3">
            <Field label="Title">
              <input className={fieldClass} value={node.data.title} {...focus} onChange={(event) => updateNodeData(node.id, { title: event.target.value })} />
            </Field>
            <ColorRow value={node.data.tint} onChange={(tint) => updateNodeData(node.id, { tint })} />
          </div>
        ) : null}
        {node.data.kind === "start" || node.data.kind === "end" ? (
          <div className="mt-3">
            <Field label="Label">
              <input className={fieldClass} value={node.data.label} {...focus} onChange={(event) => updateNodeData(node.id, { label: event.target.value })} />
            </Field>
          </div>
        ) : null}
        {node.data.kind === "text" ? (
          <div className="mt-3">
            <Field label="Text">
              <textarea className={areaClass} value={node.data.text} {...focus} onChange={(event) => updateNodeData(node.id, { text: event.target.value })} />
            </Field>
          </div>
        ) : null}
        <div className="mt-4 flex gap-2">
          <Button size="sm" onClick={duplicateSelection}>Duplicate</Button>
          <Button size="sm" variant="danger" onClick={deleteSelection}>Delete</Button>
        </div>
      </Panel>
    );
  }

  if (selectedEdge?.data) {
    return (
      <Panel title="Connection">
        <div className="flex flex-col gap-3">
          <Field label="Label">
            <input className={fieldClass} value={selectedEdge.data.label} {...focus} onChange={(event) => updateEdgeData(selectedEdge.id, { label: event.target.value })} />
          </Field>
          <Field label="Style">
            <select className={fieldClass} value={selectedEdge.data.variant} onChange={(event) => updateEdgeData(selectedEdge.id, { variant: event.target.value as typeof selectedEdge.data.variant })}>
              <option value="solid">Solid</option>
              <option value="dashed">Dashed</option>
              <option value="emphasis">Emphasis</option>
            </select>
          </Field>
          <Field label="Route">
            <select className={fieldClass} value={selectedEdge.data.route} onChange={(event) => updateEdgeData(selectedEdge.id, { route: event.target.value as typeof selectedEdge.data.route })}>
              <option value="smooth">Smooth</option>
              <option value="curve">Curve</option>
              <option value="straight">Straight</option>
            </select>
          </Field>
          <Button size="sm" variant="danger" onClick={deleteSelection}>Delete connection</Button>
        </div>
      </Panel>
    );
  }

  return (
    <Panel title="Board">
      <Field label="Description">
        <textarea className={areaClass} value={description} {...focus} onChange={(event) => setDescription(event.target.value)} />
      </Field>
      <div className="mt-4 flex flex-col gap-2 text-sm">
        <Toggle label="Show grid" checked={settings.showGrid} onChange={(showGrid) => updateSettings({ showGrid })} />
        <Toggle label="Show minimap" checked={settings.showMinimap} onChange={(showMinimap) => updateSettings({ showMinimap })} />
        <Toggle label="Snap to grid" checked={settings.snapToGrid} onChange={(snapToGrid) => updateSettings({ snapToGrid })} />
      </div>
      <div className="mt-4">
        <Field label="New connection style">
          <select className={fieldClass} value={settings.edgeRoute} onChange={(event) => updateSettings({ edgeRoute: event.target.value as typeof settings.edgeRoute })}>
            <option value="smooth">Smooth</option>
            <option value="curve">Curve</option>
            <option value="straight">Straight</option>
          </select>
        </Field>
        <Button className="mt-2" size="sm" onClick={applyEdgeRouteToAll}>Apply to all connections</Button>
      </div>
      <Button className="mt-4" size="sm" variant="primary" onClick={onConvert}>Convert ideas to a plan</Button>
    </Panel>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="text-sm font-semibold">{title}</h2>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium">{label}</span>
      {children}
      {hint ? <span className="text-xs text-muted">{hint}</span> : null}
    </label>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-3">
      <span>{label}</span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
    </label>
  );
}

function ColorRow({ value, onChange }: { value: NodeColor; onChange: (color: NodeColor) => void }) {
  return (
    <div className="flex gap-2">
      {nodeColors.map((color) => (
        <button
          key={color}
          type="button"
          aria-label={color}
          aria-pressed={value === color}
          className={`h-5 w-5 rounded-full border ${value === color ? "border-foreground" : "border-transparent"}`}
          style={{ background: color === "indigo" ? "#4f46e5" : color === "teal" ? "#0f766e" : color === "amber" ? "#d97706" : color === "rose" ? "#e11d48" : "#a8a29e" }}
          onClick={() => onChange(color)}
        />
      ))}
    </div>
  );
}

const fieldClass = "h-9 rounded-lg border border-border bg-surface px-2 text-sm outline-none focus:border-accent";
const areaClass = "min-h-20 rounded-lg border border-border bg-surface px-2 py-1.5 text-sm outline-none focus:border-accent";
