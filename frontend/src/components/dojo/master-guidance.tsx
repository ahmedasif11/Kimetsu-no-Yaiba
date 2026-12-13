'use client';

import Link from 'next/link';

export default function MasterGuidance() {
  return (
    <div className="glass-panel bg-surface-container-lowest/40 border border-outline-variant/30 rounded-xl p-8 relative overflow-hidden group h-full primary-glow transition-all duration-500">
      <div className="scanline" />
      <div className="flex gap-8 items-start relative z-10">
        <div className="relative flex-shrink-0 w-24 h-24">
          <div className="w-full h-full rounded-lg overflow-hidden border-2 border-primary/50 relative">
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAYaB4HKFnOcNAvtYmg8O6v7suaSo4n2tO-R63kSpAp8NbcmNR7VF_NLGq226n8RV3RBm0iJEeaymw9BGvVwTwQijsGyDtC9itK6w6prw_o4NcI-Rz1KFNE5jw5axgtaCc7ZwlgigxbGh295AG3VEJg2s2Qnkbb5nF2cbH7e408JjsEH27sjJXZ1qGX2VENj14zQXau3KHJ8SoG5u0UpBAtvi0UewhH7hjoS2-dk9MqXBIxVZ8QhUAIuantWloK007vqZFpMmxEY0Lj"
              alt="Master Sensei Illustration"
              className="absolute inset-0 w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
            />
          </div>
          <div className="absolute -bottom-2 -right-2 bg-primary text-on-primary text-[10px] font-bold px-2 py-0.5 rounded uppercase z-10">
            Master
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <h3 className="font-headline-lg text-2xl text-primary font-black uppercase italic tracking-tighter">
            Master Guidance
          </h3>
          <p className="font-body-md text-on-surface-variant leading-relaxed italic max-w-2xl">
            &quot;Welcome, trainee. Your spirit is raw, but your potential is vast. Choose your discipline.
            Every breath counts. Every strike defines your legacy in the archives of the Kimetsu academy.&quot;
          </p>
          <div className="flex flex-wrap gap-4 mt-2">
            <div className="px-3 py-1 bg-primary/10 border border-primary/30 rounded flex items-center gap-2">
              <span className="material-symbols-outlined text-xs text-primary">history_edu</span>
              <span className="font-label-sm text-[10px] text-primary uppercase">Breathing, sword, and focus are separate drills</span>
            </div>
            <Link
              href="/dojo/training?module=breathing"
              className="px-4 py-2 bg-primary/20 border border-primary/40 text-primary font-label-sm text-[10px] uppercase tracking-widest hover:bg-primary/30 transition-all active:scale-95"
            >
              Start the breathing drill
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
