'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export default function ActionButtons() {
  const router = useRouter();

  const handleViewLoot = () => {
    toast.success('Loot collected! Items added to inventory', { duration: 2000 });
  };

  const handleFightAgain = () => {
    toast.success('Preparing next battle...', { duration: 800 });
    setTimeout(() => router.push('/battle'), 300);
  };

  const handleReturnToCommand = () => {
    toast('Returning to command center...', { duration: 800 });
    setTimeout(() => router.push('/dashboard'), 300);
  };

  return (
    <div className="mt-16 flex flex-col md:flex-row gap-6 pb-margin-desktop">
      <button
        onClick={handleViewLoot}
        className="group relative px-12 py-4 bg-primary text-on-primary font-headline-lg text-[16px] font-black uppercase tracking-widest overflow-hidden transition-all duration-300 hover:shadow-[0_0_30px_rgba(255,180,171,0.5)] active:scale-95 rounded-sm"
      >
        <span className="relative z-10">VIEW LOOT</span>
        <div className="absolute inset-0 shimmer-bg opacity-0 group-hover:opacity-100 transition-opacity" />
      </button>
      <button
        onClick={handleFightAgain}
        className="px-12 py-4 border border-primary/40 text-primary font-headline-lg text-[16px] font-black uppercase tracking-widest bg-transparent hover:bg-primary/10 hover:shadow-[0_0_20px_var(--glow-color)] transition-all duration-300 active:scale-95 rounded-sm"
      >
        FIGHT AGAIN
      </button>
      <button
        onClick={handleReturnToCommand}
        className="px-12 py-4 border border-secondary text-secondary font-headline-lg text-[16px] font-black uppercase tracking-widest bg-transparent hover:bg-secondary/10 hover:shadow-[0_0_20px_rgba(255,188,124,0.3)] transition-all duration-300 active:scale-95 rounded-sm"
      >
        RETURN TO COMMAND
      </button>
    </div>
  );
}
