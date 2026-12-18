"use client";

import { useEffect, type ReactNode } from "react";

import { useProfileStore } from "@/features/profile/profile-store";
import { QueryProvider } from "@/providers/query-provider";
import { ToastProvider } from "@/providers/toast-provider";
import { useUiStore } from "@/store/ui-store";

export function AppProviders({ children }: { children: ReactNode }) {
  useEffect(() => {
    const ui = useUiStore as typeof useUiStore & { persist?: { rehydrate: () => Promise<void> } };
    const profile = useProfileStore as typeof useProfileStore & { persist?: { rehydrate: () => Promise<void> } };
    void ui.persist?.rehydrate();
    void profile.persist?.rehydrate().then(() => {
      useProfileStore.getState().markReady();
    });
  }, []);

  return (
    <QueryProvider>
      <ToastProvider>{children}</ToastProvider>
    </QueryProvider>
  );
}
