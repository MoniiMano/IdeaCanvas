import type { Metadata } from "next";

import { BoardLibrary } from "@/features/boards/components/BoardLibrary";

export const metadata: Metadata = { title: "Trash" };

export default function TrashPage() {
  return (
    <BoardLibrary
      title="Trash"
      description="Restore a board or delete it from this browser."
      mode="trash"
    />
  );
}
