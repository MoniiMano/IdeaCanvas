import type { ReactNode } from "react";
import Link from "next/link";

import { BrandMark } from "@/components/layout/BrandMark";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-screen place-items-center bg-background px-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-card">
        <Link href="/dashboard" className="mb-6 flex items-center gap-2">
          <BrandMark />
          <span className="text-sm font-semibold">IdeaCanvas</span>
        </Link>
        {children}
      </div>
    </main>
  );
}
