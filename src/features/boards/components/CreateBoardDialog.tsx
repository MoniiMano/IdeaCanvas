"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { boardTypeLabels, boardTypes, type BoardType } from "@/features/boards/types/board";
import { useBoardActions } from "@/features/boards/hooks/use-boards";
import { getTemplate } from "@/features/templates/data/templates";
import { useUiStore } from "@/store/ui-store";
import { useToast } from "@/providers/toast-provider";

const createBoardSchema = z.object({
  title: z.string().trim().min(1, "Give the board a title.").max(80),
  description: z.string().trim().max(240),
  type: z.enum(boardTypes),
});

type CreateBoardValues = z.infer<typeof createBoardSchema>;

export function CreateBoardDialog() {
  const router = useRouter();
  const toast = useToast();
  const open = useUiStore((state) => state.createOpen);
  const templateId = useUiStore((state) => state.createTemplateId);
  const closeCreate = useUiStore((state) => state.closeCreate);
  const { createBoard } = useBoardActions();
  const template = templateId ? getTemplate(templateId) : undefined;

  const form = useForm<CreateBoardValues>({
    resolver: zodResolver(createBoardSchema),
    defaultValues: { title: "", description: "", type: "blank" },
  });

  useEffect(() => {
    if (!open) return;
    form.reset({
      title: template?.title ?? "",
      description: template?.description ?? "",
      type: template?.type ?? "blank",
    });
  }, [open, template, form]);

  async function onSubmit(values: CreateBoardValues) {
    try {
      const board = await createBoard.mutateAsync({
        title: values.title,
        description: values.description,
        type: values.type,
        templateId: template?.id ?? null,
      });
      closeCreate();
      router.push(`/editor/${board.id}`);
    } catch {
      toast({ title: "Could not create the board", tone: "danger" });
    }
  }

  return (
    <Dialog
      open={open}
      title={template ? `Create from ${template.title}` : "Create a board"}
      description="Boards are saved in this browser. A template starts you with sample nodes you can edit."
      onClose={closeCreate}
    >
      <form className="flex flex-col gap-4" onSubmit={form.handleSubmit(onSubmit)}>
        <Input
          label="Title"
          {...form.register("title")}
          error={form.formState.errors.title?.message}
        />
        <Textarea
          label="Description"
          {...form.register("description")}
          error={form.formState.errors.description?.message}
        />
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">Board type</span>
          <select
            className="h-10 rounded-lg border border-border bg-surface px-3"
            {...form.register("type")}
          >
            {boardTypes.map((type) => (
              <option key={type} value={type}>
                {boardTypeLabels[type as BoardType]}
              </option>
            ))}
          </select>
        </label>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={closeCreate}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={createBoard.isPending}>
            {createBoard.isPending ? "Creating…" : "Create board"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
