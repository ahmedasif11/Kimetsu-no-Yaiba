// src/components/victory/RewardCards.tsx
'use client';

export default function RewardCards() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter max-w-6xl w-full">
      {/* Experience Card */}
      <div className="bg-surface-container-lowest/60 backdrop-blur-xl border border-outline-variant p-8 flex flex-col items-center text-center transform hover:-translate-y-2 transition-transform duration-300">
        <div className="w-16 h-16 bg-surface-container rounded-full flex items-center justify-center mb-4 border border-outline-variant/30">
          <span className="material-symbols-outlined text-on-surface text-4xl">auto_awesome</span>
        </div>
        <h4 className="font-label-sm text-label-sm text-on-surface-variant uppercase mb-2">Experience Gained</h4>
        <p className="font-headline-lg text-headline-lg text-on-surface font-black">5,000 XP</p>
        <div className="w-full h-1 bg-surface-container-highest mt-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-primary w-3/4 shadow-[0_0_10px_var(--primary-color)]" />
        </div>
        <span className="font-label-sm text-[10px] mt-2 text-primary tracking-widest">LEVEL UP IMMINENT</span>
      </div>

      {/* Rank Promotion Card (Epic/Ember Glow) */}
      <div className="bg-surface-container-lowest/80 backdrop-blur-xl border-2 border-primary p-8 flex flex-col items-center text-center relative overflow-hidden transform scale-105 shadow-[0_0_30px_rgba(255,180,171,0.2)]">
        <div className="absolute -top-10 -right-10 w-24 h-24 bg-primary/20 rotate-45" />
        <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mb-4 border border-primary shadow-[inset_0_0_15px_var(--primary-color)]">
          <span className="material-symbols-outlined text-primary text-5xl">military_tech</span>
        </div>
        <h4 className="font-label-sm text-label-sm text-primary uppercase mb-2 tracking-widest">Rank Advancement</h4>
        <p className="font-headline-lg text-headline-lg text-on-surface font-black uppercase tracking-tighter">KINOE PROMOTION</p>
        <p className="font-label-sm text-[10px] text-on-surface-variant mt-4 italic">
          &quot;Strength forged in the heat of battle.&quot;
        </p>
      </div>

      {/* Legendary Drop Card (Gold Glow) */}
      <div className="bg-surface-container-lowest/60 backdrop-blur-xl border-2 border-secondary p-8 flex flex-col items-center text-center legendary-pulse transform hover:-translate-y-2 transition-transform duration-300">
        <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mb-4 border border-secondary/50">
          <span className="material-symbols-outlined text-secondary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>
            diamond
          </span>
        </div>
        <h4 className="font-label-sm text-label-sm text-secondary uppercase mb-2">Legendary Drop</h4>
        <p className="font-headline-lg text-headline-lg text-on-surface font-black">NICHIRIN ORE</p>
        <div className="mt-4 flex gap-1">
          <span className="w-2 h-2 bg-secondary shadow-[0_0_4px_var(--accent-color)]" />
          <span className="w-2 h-2 bg-secondary shadow-[0_0_4px_var(--accent-color)]" />
          <span className="w-2 h-2 bg-secondary shadow-[0_0_4px_var(--accent-color)]" />
          <span className="w-2 h-2 bg-secondary/30" />
          <span className="w-2 h-2 bg-secondary/30" />
        </div>
        <span className="font-label-sm text-[10px] mt-2 text-secondary tracking-widest">MYSTICAL GRADE</span>
      </div>
    </div>
  );
}