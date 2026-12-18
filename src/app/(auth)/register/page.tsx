import type { Metadata } from "next";
import Link from "next/link";

import { LocalProfileForm } from "@/features/profile/components/LocalProfileForm";

export const metadata: Metadata = { title: "Create a User Profile" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="text-xl font-semibold tracking-tight">Create a User Profile</h1>
      <p className="mt-2 text-sm leading-6 text-muted">
        No password is sent anywhere. IdeaCanvas does not create a cloud account from this form.
      </p>
      <div className="mt-5">
        <LocalProfileForm submitLabel="Save User Profile" />
      </div>
      <p className="mt-4 text-sm text-muted">
        Already named this browser? <Link href="/login" className="text-accent">Continue</Link>
      </p>
    </>
  );
}
