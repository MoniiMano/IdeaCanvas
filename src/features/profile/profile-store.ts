"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ProfileState {
  displayName: string;
  ready: boolean;
  setDisplayName: (displayName: string) => void;
  markReady: () => void;
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      displayName: "",
      ready: false,
      setDisplayName: (displayName) => set({ displayName: displayName.trim(), ready: true }),
      markReady: () => set({ ready: true }),
    }),
    {
      name: "ideacanvas-profile",
      skipHydration: true,
      partialize: (state) => ({ displayName: state.displayName }),
    },
  ),
);
