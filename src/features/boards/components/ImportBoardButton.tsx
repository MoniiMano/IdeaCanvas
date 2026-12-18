"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/Button";
import { useBoardActions } from "@/features/boards/hooks/use-boards";
import { documentToBoard } from "@/features/export/services/export-board";
import { boardExportSchema, validationMessage } from "@/lib/validation/board-schema";
import { useToast } from "@/providers/toast-provider";

export function ImportBoardButton() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const { importBoard } = useBoardActions();
  const toast = useToast();
  const router = useRouter();

  async function onFile(file: File) {
    setError(null);
    try {
      const parsed = boardExportSchema.safeParse(JSON.parse(await file.text()));
      if (!parsed.success) {
        setError(validationMessage(parsed.error));
        return;
      }
      const board = await importBoard.mutateAsync(documentToBoard(parsed.data));
      toast({ title: "Board imported", description: "Saved in this browser.", tone: "success" });
      router.push(`/editor/${board.id}`);
    } catch {
      setError("That file could not be read as an IdeaCanvas board.");
    }
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void onFile(file);
          event.target.value = "";
        }}
      />
      <Button size="sm" onClick={() => inputRef.current?.click()}>
        Import JSON
      </Button>
      {error ? <p className="text-xs text-danger">{error}</p> : null}
    </div>
  );
}
