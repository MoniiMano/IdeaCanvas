"use client";

import { useEffect, type ReactNode } from "react";

import { AppSidebar } from "@/components/layout/AppSidebar";
import { CreateBoardDialog } from "@/features/boards/components/CreateBoardDialog";
import { useProfileStore } from "@/features/profile/profile-store";
import { useUiStore } from "@/store/ui-store";

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const markReady = useProfileStore((state) => state.markReady);

  useEffect(() => {
    const ui = useUiStore as typeof useUiStore & { persist?: { rehydrate: () => Promise<void> } };
    const profile = useProfileStore as typeof useProfileStore & { persist?: { rehydrate: () => Promise<void> } };
    void ui.persist?.rehydrate();
    void profile.persist?.rehydrate().then(() => markReady());
  }, [markReady]);

  return (
    <div className="flex min-h-full bg-background">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
      <CreateBoardDialog />
    </div>
  );
}
