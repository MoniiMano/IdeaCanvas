import type { Metadata } from "next";
import { Suspense } from "react";

import { EditorLoader } from "@/features/canvas/components/EditorLoader";

export const metadata: Metadata = { title: "Editor" };

export default async function EditorPage({ params }: { params: Promise<{ boardId: string }> }) {
  const { boardId } = await params;
  return (
    <Suspense fallback={<div className="grid h-screen place-items-center text-sm text-muted">Opening board…</div>}>
      <EditorLoader boardId={boardId} />
    </Suspense>
  );
}
