"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UiState {
  sidebarCollapsed: boolean;
  mobileNavOpen: boolean;
  createOpen: boolean;
  createTemplateId: string | null;
  hintsDismissed: boolean;
  toggleSidebar: () => void;
  setMobileNavOpen: (open: boolean) => void;
  openCreate: (templateId?: string | null) => void;
  closeCreate: () => void;
  dismissHints: () => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      mobileNavOpen: false,
      createOpen: false,
      createTemplateId: null,
      hintsDismissed: false,
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
      openCreate: (templateId = null) => set({ createOpen: true, createTemplateId: templateId }),
      closeCreate: () => set({ createOpen: false, createTemplateId: null }),
      dismissHints: () => set({ hintsDismissed: true }),
    }),
    {
      name: "ideacanvas-ui",
      skipHydration: true,
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        hintsDismissed: state.hintsDismissed,
      }),
    },
  ),
);
