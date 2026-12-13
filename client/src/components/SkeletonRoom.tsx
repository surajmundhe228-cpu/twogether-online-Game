import { Logo } from "./Logo";

export function SkeletonRoom() {
  return (
    <div className="min-h-screen">
      <div className="border-b border-[color:var(--border)] px-4 py-3">
        <div className="mx-auto flex max-w-7xl items-center gap-3">
          <Logo compact />
          <div className="skeleton h-8 w-24 rounded-full" />
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-3 py-5 sm:px-6">
        <div className="mb-4 grid grid-cols-2 gap-3">
          <div className="skeleton h-20" />
          <div className="skeleton h-20" />
        </div>
        <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
          <div className="space-y-3">
            <div className="skeleton h-40" />
            <div className="grid grid-cols-2 gap-3">
              <div className="skeleton h-36" />
              <div className="skeleton h-36" />
            </div>
          </div>
          <div className="skeleton hidden h-80 lg:block" />
        </div>
        <p className="mt-6 text-center text-sm text-muted" aria-live="polite">
          Reconnecting to your room…
        </p>
      </div>
    </div>
  );
}
