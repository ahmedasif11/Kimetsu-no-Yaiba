'use client';

export default function AuthLoadingScreen({ message = 'Verifying spirit…' }: { message?: string }) {
  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ background: 'var(--surface, #0e0e0f)' }}
    >
      <div className="flex flex-col items-center gap-4">
        <span
          className="material-symbols-outlined text-[40px] animate-spin"
          style={{ color: 'var(--accent-color, #ff4d4d)' }}
        >
          autorenew
        </span>
        <p
          className="font-label-sm text-[10px] uppercase tracking-widest"
          style={{ color: 'rgba(255,255,255,0.35)' }}
        >
          {message}
        </p>
      </div>
    </div>
  );
}
