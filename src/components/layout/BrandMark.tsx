export function BrandMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <span className={`grid place-items-center rounded-lg bg-accent text-white ${className}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
        <rect x="3" y="4" width="7" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
        <rect x="14" y="14" width="7" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
        <path d="M10 7h4a3 3 0 0 1 3 3v4" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    </span>
  );
}
