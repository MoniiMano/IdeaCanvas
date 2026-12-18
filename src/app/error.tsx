"use client";

export default function AppError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <h1 className="text-2xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted">The page failed to render. Your boards are still stored in this browser.</p>
        <button type="button" className="mt-4 text-sm text-accent" onClick={reset}>
          Try again
        </button>
      </div>
    </main>
  );
}
