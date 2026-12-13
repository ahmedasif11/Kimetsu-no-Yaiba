'use client';

export default function AppError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="min-h-screen bg-background text-on-surface flex items-center justify-center p-6">
      <div className="max-w-md text-center space-y-4">
        <p className="text-primary tracking-[0.3em] uppercase text-xs">Spirit disrupted</p>
        <h1 className="text-3xl font-black uppercase tracking-tight">Something went wrong</h1>
        <p className="text-on-surface-variant text-sm">
          The page could not finish loading. Try again, or return to the command center.
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-block mt-2 px-5 py-3 bg-primary text-on-primary uppercase tracking-[0.15em] text-sm"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
