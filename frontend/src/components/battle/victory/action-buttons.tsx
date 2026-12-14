'use client';

import { useRouter } from 'next/navigation';

export default function ActionButtons() {
  const router = useRouter();

  return (
    <div className="mt-16 flex flex-col md:flex-row gap-6 pb-margin-desktop">
      <button
        onClick={() => router.push('/leaderboard')}
        className="px-12 py-4 bg-primary text-on-primary font-headline-lg text-[16px] font-black uppercase tracking-widest transition-all duration-300 active:scale-95 rounded-sm"
      >
        View the board
      </button>
      <button
        onClick={() => router.push('/battle')}
        className="px-12 py-4 border border-primary/40 text-primary font-headline-lg text-[16px] font-black uppercase tracking-widest bg-transparent hover:bg-primary/10 transition-all duration-300 active:scale-95 rounded-sm"
      >
        Fight again
      </button>
      <button
        onClick={() => router.push('/dojo')}
        className="px-12 py-4 border border-secondary text-secondary font-headline-lg text-[16px] font-black uppercase tracking-widest bg-transparent hover:bg-secondary/10 transition-all duration-300 active:scale-95 rounded-sm"
      >
        Return to the dojo
      </button>
    </div>
  );
}
