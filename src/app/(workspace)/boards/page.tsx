import type { Metadata } from "next";

import { BoardLibrary } from "@/features/boards/components/BoardLibrary";

export const metadata: Metadata = { title: "Boards" };

export default function BoardsPage() {
  return (
    <BoardLibrary
      title="My boards"
      description="Search, sort, and filter the boards saved in this browser."
      mode="active"
    />
  );
}
