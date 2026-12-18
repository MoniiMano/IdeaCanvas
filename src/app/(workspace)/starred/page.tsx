import type { Metadata } from "next";

import { BoardLibrary } from "@/features/boards/components/BoardLibrary";

export const metadata: Metadata = { title: "Starred" };

export default function StarredPage() {
  return (
    <BoardLibrary
      title="Starred"
      description="Boards you marked to come back to."
      mode="starred"
    />
  );
}
