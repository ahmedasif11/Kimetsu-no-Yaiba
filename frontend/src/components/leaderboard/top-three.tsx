'use client';

import { useQuery } from '@tanstack/react-query';
import { leaderboardApi } from '@/lib/api';

type TopEntry = {
  rank: number;
  name: string;
  breathingStyle: string;
  avatarUrl?: string;
  xp: number;
  xpFormatted: string;
};

const PILLAR_LABELS: Record<number, string> = {
  1: 'Supreme Hashira',
  2: 'Silver Pillar',
  3: 'Bronze Pillar',
};

const GLOW_CLASSES: Record<number, string> = {
  1: 'gold-glow',
  2: 'silver-glow',
  3: 'bronze-glow',
};

function styleColor(style: string): string {
  if (!style) return 'text-on-surface-variant';
  const s = style.toLowerCase();
  if (s.includes('flame') || s.includes('fire')) return 'text-red-400';
  if (s.includes('water')) return 'text-cyan-400';
  if (s.includes('sun') || s.includes('hinokami')) return 'text-yellow-400';
  if (s.includes('wind')) return 'text-green-400';
  if (s.includes('thunder') || s.includes('lightning')) return 'text-purple-400';
  if (s.includes('mist')) return 'text-blue-300';
  if (s.includes('insect')) return 'text-emerald-400';
  return 'text-on-surface-variant';
}

const FALLBACK_TOPS: TopEntry[] = [
  { rank: 1, name: 'Rengoku_Fan_99', breathingStyle: 'Flame Breathing',   xp: 120400, xpFormatted: '120,400' },
  { rank: 2, name: 'Kyo-Slayer',     breathingStyle: 'Mist Breathing',    xp: 98200,  xpFormatted: '98,200'  },
  { rank: 3, name: 'Zen_Static',     breathingStyle: 'Thunder Breathing', xp: 85700,  xpFormatted: '85,700'  },
];

// Display order on screen: rank2, rank1(center, scaled), rank3
const DISPLAY_ORDER = [1, 0, 2]; // index into sorted top3

export default function TopThree() {
  const { data: raw, isLoading } = useQuery({
    queryKey: ['leaderboard-top'],
    queryFn: async () => {
      const res = await leaderboardApi.getTop();
      return res.data?.data as TopEntry[] | undefined;
    },
    retry: 1,
  });

  const tops: TopEntry[] = (raw && Array.isArray(raw) && raw.length >= 3)
    ? raw.slice(0, 3).map((item: any, i: number) => ({
        rank:           item.rank ?? i + 1,
        name:           item.slayerName || item.name || 'Unknown',
        breathingStyle: item.breathingStyle || '—',
        avatarUrl:      item.avatarUrl || '',
        xp:             item.xp ?? 0,
        xpFormatted:    item.xpFormatted ?? (item.xp ?? 0).toLocaleString(),
      }))
    : FALLBACK_TOPS;

  if (isLoading) {
    return (
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20 items-end relative z-10">
        {[2, 1, 3].map((n) => (
          <div key={n} className={`relative w-full aspect-[3/4] bg-surface-container-low/60 backdrop-blur-xl ${n === 1 ? 'scale-105 ' + GLOW_CLASSES[1] : GLOW_CLASSES[n]} animate-pulse`} />
        ))}
      </section>
    );
  }

  // Arrange: rank-2 left, rank-1 center, rank-3 right
  const left   = tops[1]; // rank 2
  const center = tops[0]; // rank 1
  const right  = tops[2]; // rank 3

  const Card = ({
    entry,
    center: isCenter,
  }: {
    entry: TopEntry;
    center: boolean;
  }) => (
    <div className={`flex flex-col items-center ${isCenter ? 'scale-105' : ''}`}>
      <div className={`relative w-full aspect-[3/4] bg-surface-container-low/80 backdrop-blur-xl ${GLOW_CLASSES[entry.rank]} group overflow-hidden`}>
        <div className="scanline" />
        {isCenter && (
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-secondary-container/10 via-transparent to-transparent pointer-events-none" />
        )}
        {entry.avatarUrl ? (
          <img
            src={entry.avatarUrl}
            alt={entry.name}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            style={{ opacity: isCenter ? 1 : 0.8 }}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="material-symbols-outlined text-on-surface-variant/30" style={{ fontSize: '120px' }}>person</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-surface-dim via-transparent to-transparent" />
        <div className={`absolute bottom-0 left-0 right-0 ${isCenter ? 'p-8' : 'p-6'}`}>
          <div className="flex justify-between items-end mb-2">
            <span
              className={`font-display-xl ${isCenter ? 'text-6xl text-secondary-container drop-shadow-[0_0_15px_rgba(254,148,0,0.6)]' : 'text-4xl text-on-surface/40'}`}
            >
              0{entry.rank}
            </span>
            <div className={`${isCenter ? 'bg-secondary-container px-4 py-1' : 'bg-surface-dim/80 px-3 py-1 border border-outline-variant/50'}`}>
              <span className={`font-label-sm text-xs uppercase ${isCenter ? 'text-on-secondary font-bold' : 'text-on-surface'}`}>
                {PILLAR_LABELS[entry.rank]}
              </span>
            </div>
          </div>
          <h3 className={`font-headline-lg uppercase mb-1 ${isCenter ? 'text-3xl' : 'text-2xl'}`}>{entry.name}</h3>
          <p className={`font-label-sm uppercase text-sm ${styleColor(entry.breathingStyle)}`}>{entry.breathingStyle}</p>
          <p className="font-label-sm text-[10px] text-on-surface-variant mt-1 uppercase tracking-widest">{entry.xpFormatted} XP</p>
        </div>
      </div>
    </div>
  );

  return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20 items-end relative z-10">
      {/* rank 2 — left */}
      <div className="order-2 md:order-1"><Card entry={left}   center={false} /></div>
      {/* rank 1 — center, scaled up */}
      <div className="order-1 md:order-2"><Card entry={center} center={true}  /></div>
      {/* rank 3 — right */}
      <div className="order-3 md:order-3"><Card entry={right}  center={false} /></div>
    </section>
  );
}
