import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <p className="text-sm text-muted">404</p>
        <h1 className="mt-2 text-2xl font-semibold">That page is not in IdeaCanvas</h1>
        <Link href="/dashboard" className="mt-4 inline-flex text-sm text-accent">
          Go to the dashboard
        </Link>
      </div>
    </main>
  );
}
