"use client";

import dynamic from "next/dynamic";

function EditorFallback() {
  return <div className="grid h-screen place-items-center text-sm text-muted">Loading canvas…</div>;
}

const EditorShell = dynamic(() => import("@/features/canvas/components/EditorShell").then((module) => module.EditorShell), {
  ssr: false,
  loading: () => <EditorFallback />,
});

export function EditorLoader({ boardId }: { boardId: string }) {
  return <EditorShell boardId={boardId} />;
}
