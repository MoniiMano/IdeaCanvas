"use client";

import { useState } from "react";
import Link from "next/link";
import { MoreHorizontal, Star } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import { BoardPreview } from "@/components/shared/BoardPreview";
import { Badge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { Dialog } from "@/components/ui/Dialog";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { boardTypeLabels, type Board } from "@/features/boards/types/board";
import { useBoardActions } from "@/features/boards/hooks/use-boards";
import { formatRelativeTime } from "@/lib/helpers/dates";
import { useToast } from "@/providers/toast-provider";

interface BoardCardProps {
  board: Board;
  mode?: "active" | "trash";
}

export function BoardCard({ board, mode = "active" }: BoardCardProps) {
  const toast = useToast();
  const reduceMotion = useReducedMotion();
  const actions = useBoardActions();
  const [renameOpen, setRenameOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [title, setTitle] = useState(board.title);
  const [description, setDescription] = useState(board.description);

  async function rename() {
    const updated = await actions.renameBoard.mutateAsync({ id: board.id, title, description });
    if (!updated) {
      toast({ title: "Could not rename the board", tone: "danger" });
      return;
    }
    setRenameOpen(false);
    toast({ title: "Board renamed", tone: "success" });
  }

  return (
    <>
      <motion.article
        whileHover={reduceMotion ? undefined : { y: -2 }}
        className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-card"
      >
        <Link href={`/editor/${board.id}`} className="block">
          <div className="h-28 border-b border-border bg-surface-muted">
            <BoardPreview nodes={board.nodes} />
          </div>
          <div className="px-4 pb-2 pt-3">
            <div className="flex items-start justify-between gap-3">
              <h3 className="line-clamp-1 text-sm font-semibold">{board.title}</h3>
              {board.starred ? <Star size={14} className="mt-0.5 shrink-0 fill-amber-400 text-amber-500" /> : null}
            </div>
            <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-muted">
              {board.description || "No description yet."}
            </p>
          </div>
        </Link>
        <div className="mt-auto flex items-center justify-between gap-2 px-4 pb-3">
          <div className="flex items-center gap-2 text-xs text-muted">
            <Badge>{boardTypeLabels[board.type]}</Badge>
            <span>{board.nodes.length} nodes</span>
            <span>{formatRelativeTime(board.updatedAt)}</span>
          </div>
          <DropdownMenu
            label={`Actions for ${board.title}`}
            trigger={
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-surface-muted">
                <MoreHorizontal size={16} />
              </span>
            }
            actions={
              mode === "trash"
                ? [
                    { id: "restore", label: "Restore", onSelect: () => void actions.restoreBoard.mutateAsync(board.id) },
                    { id: "delete", label: "Delete forever", tone: "danger", onSelect: () => setConfirmOpen(true) },
                  ]
                : [
                    { id: "rename", label: "Rename", onSelect: () => setRenameOpen(true) },
                    {
                      id: "duplicate",
                      label: "Duplicate",
                      onSelect: () =>
                        void actions.duplicateBoard.mutateAsync(board.id).then(() => {
                          toast({ title: "Board duplicated", tone: "success" });
                        }),
                    },
                    {
                      id: "star",
                      label: board.starred ? "Unstar" : "Star",
                      onSelect: () => void actions.starBoard.mutateAsync({ id: board.id, starred: !board.starred }),
                    },
                    { id: "trash", label: "Move to trash", tone: "danger", onSelect: () => setConfirmOpen(true) },
                  ]
            }
          />
        </div>
      </motion.article>

      <Dialog open={renameOpen} title="Rename board" onClose={() => setRenameOpen(false)}>
        <div className="flex flex-col gap-3">
          <Input label="Title" value={title} onChange={(event) => setTitle(event.target.value)} />
          <Textarea label="Description" value={description} onChange={(event) => setDescription(event.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setRenameOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => void rename()} disabled={title.trim().length === 0}>
              Save
            </Button>
          </div>
        </div>
      </Dialog>

      <ConfirmDialog
        open={confirmOpen}
        title={mode === "trash" ? "Delete this board forever?" : "Move this board to trash?"}
        description={
          mode === "trash"
            ? "This removes the board from this browser. It cannot be restored."
            : "You can restore it from Trash. Nothing is sent to a server."
        }
        confirmLabel={mode === "trash" ? "Delete forever" : "Move to trash"}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          if (mode === "trash") {
            void actions.removeBoard.mutateAsync(board.id);
          } else {
            void actions.trashBoard.mutateAsync(board.id);
          }
          setConfirmOpen(false);
        }}
      />
    </>
  );
}
