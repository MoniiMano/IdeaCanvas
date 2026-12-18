import type { Metadata } from "next";
import Link from "next/link";

import { LocalProfileForm } from "@/features/profile/components/LocalProfileForm";

export const metadata: Metadata = { title: "User Profile" };

export default function LoginPage() {
  return (
    <>
      <h1 className="text-xl font-semibold tracking-tight">Continue on this device</h1>
      <p className="mt-2 text-sm leading-6 text-muted">
        This does not sign you into an account. It stores a name in this browser so the workspace can greet you. Boards stay on this device.
      </p>
      <div className="mt-5">
        <LocalProfileForm submitLabel="Continue" />
      </div>
      <p className="mt-4 text-sm text-muted">
        New here? <Link href="/register" className="text-accent">Create a User Profile</Link>
      </p>
    </>
  );
}
