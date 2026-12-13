import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-background text-on-surface flex items-center justify-center p-6">
      <div className="max-w-md text-center space-y-4">
        <p className="text-primary tracking-[0.3em] uppercase text-xs">Lost on the mountain</p>
        <h1 className="text-3xl font-black uppercase tracking-tight">This path does not exist</h1>
        <p className="text-on-surface-variant text-sm">
          The trail you followed is not on the corps map. Return to the gate and choose another route.
        </p>
        <Link
          href="/"
          className="inline-block mt-2 text-primary uppercase tracking-[0.2em] text-sm underline-offset-4 hover:underline"
        >
          Return home
        </Link>
      </div>
    </main>
  );
}
