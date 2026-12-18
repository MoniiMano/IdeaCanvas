"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { useCanvasStore } from "@/features/canvas/store/canvas-store";
import type { SharePermission } from "@/features/boards/types/board";
import { useToast } from "@/providers/toast-provider";

const permissions: Array<{ id: SharePermission; label: string; detail: string }> = [
  { id: "view", label: "Can view", detail: "Saved locally. Not enforced until sharing exists." },
  { id: "comment", label: "Can comment", detail: "A preview of a future permission. Comments are not available." },
  { id: "edit", label: "Can edit", detail: "Anyone with this browser profile can already edit the board." },
];

export function ShareDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const title = useCanvasStore((state) => state.title);
  const boardId = useCanvasStore((state) => state.boardId);
  const permission = useCanvasStore((state) => state.settings.sharePermission);
  const updateSettings = useCanvasStore((state) => state.updateSettings);
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const link = typeof window === "undefined" || !boardId ? "" : `${window.location.origin}/editor/${boardId}`;

  async function copy() {
    if (!link) return;
    await navigator.clipboard.writeText(link);
    setCopied(true);
    toast({
      title: "Local link copied",
      description: "This opens the board in this browser. It is not a public share link.",
    });
  }

  return (
    <Dialog
      open={open}
      title="Share"
      description="Sharing is not connected to a server. The link below only works in this browser, where the board is already saved."
      onClose={onClose}
    >
      <p className="text-sm font-medium">{title}</p>
      <div className="mt-3 rounded-lg border border-border bg-surface-muted px-3 py-2 text-sm break-all">{link || "Open a saved board to copy its local address."}</div>
      <fieldset className="mt-4 space-y-2">
        <legend className="text-sm font-medium">Permission preview</legend>
        {permissions.map((item) => (
          <label key={item.id} className="flex items-start gap-2 text-sm">
            <input
              type="radio"
              name="share-permission"
              className="mt-1"
              checked={permission === item.id}
              onChange={() => updateSettings({ sharePermission: item.id })}
            />
            <span>
              <span className="block font-medium">{item.label}</span>
              <span className="block text-xs text-muted">{item.detail}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>Close</Button>
        <Button variant="primary" onClick={() => void copy()} disabled={!link}>
          {copied ? "Copied" : "Copy local link"}
        </Button>
      </div>
    </Dialog>
  );
}
