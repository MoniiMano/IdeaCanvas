"use client";

import { useEffect } from "react";

import { useCanvasStore } from "@/features/canvas/store/canvas-store";
import type { CanvasTool } from "@/features/canvas/types/flow";

const toolKeys: Record<string, CanvasTool> = {
  v: "select",
  h: "pan",
  c: "connect",
  i: "idea",
  n: "note",
  k: "task",
  d: "decision",
  g: "group",
  t: "text",
};

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable;
}

export function useCanvasShortcuts(onSave: () => void, onHelp: () => void) {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (isTypingTarget(event.target)) return;
      const key = event.key.toLowerCase();
      const meta = event.metaKey || event.ctrlKey;

      if (meta && key === "z" && !event.shiftKey) {
        event.preventDefault();
        useCanvasStore.getState().undo();
        return;
      }
      if (meta && (key === "y" || (key === "z" && event.shiftKey))) {
        event.preventDefault();
        useCanvasStore.getState().redo();
        return;
      }
      if (meta && key === "d") {
        event.preventDefault();
        useCanvasStore.getState().duplicateSelection();
        return;
      }
      if (meta && key === "s") {
        event.preventDefault();
        onSave();
        return;
      }
      if (key === "?" || (event.shiftKey && key === "/")) {
        event.preventDefault();
        onHelp();
        return;
      }
      if (key === "escape") {
        useCanvasStore.getState().setTool("select");
        return;
      }
      if (key === "backspace" || key === "delete") {
        event.preventDefault();
        useCanvasStore.getState().deleteSelection();
        return;
      }
      if (!meta && !event.altKey && toolKeys[key]) {
        useCanvasStore.getState().setTool(toolKeys[key]);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onHelp, onSave]);
}
