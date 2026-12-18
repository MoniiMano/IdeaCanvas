"use client";

import { useState } from "react";

import { PageHeader } from "@/components/layout/PageHeader";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { LocalProfileForm } from "@/features/profile/components/LocalProfileForm";
import { useBoardActions } from "@/features/boards/hooks/use-boards";
import { useToast } from "@/providers/toast-provider";

export function SettingsView() {
  const [confirm, setConfirm] = useState(false);
  const { resetLibrary } = useBoardActions();
  const toast = useToast();

  async function reset() {
    await resetLibrary.mutateAsync();
    setConfirm(false);
    toast({ title: "Sample boards restored", description: "Previous local boards were removed from this browser." });
  }

  return (
    <>
      <PageHeader
        title="Settings"
        description="IdeaCanvas keeps a User Profile and local boards. There is no account server."
        action="none"
      />
      <div className="grid gap-6 px-4 py-6 sm:px-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="text-base font-semibold">User Profile</h2>
          <p className="mt-1 text-sm leading-6 text-muted">This name is only used to greet you on the dashboard.</p>
          <div className="mt-4">
            <LocalProfileForm submitLabel="Save name" redirectTo="/settings" />
          </div>
        </section>
        <section className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="text-base font-semibold">Browser data</h2>
          <p className="mt-1 text-sm leading-6 text-muted">
            Reset deletes every board in this browser and loads the sample set again. It does not affect another device.
          </p>
          <button type="button" className="mt-4 text-sm font-medium text-danger" onClick={() => setConfirm(true)}>
            Reset local boards
          </button>
        </section>
      </div>
      <ConfirmDialog
        open={confirm}
        title="Reset boards in this browser?"
        description="Every board stored here will be replaced by the sample set."
        confirmLabel="Reset boards"
        pending={resetLibrary.isPending}
        onClose={() => setConfirm(false)}
        onConfirm={() => void reset()}
      />
    </>
  );
}
