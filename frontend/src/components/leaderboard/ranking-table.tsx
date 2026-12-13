'use client';

import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { leaderboardApi } from '@/lib/api';

type RankEntry = {
  rank: number;
  name: string;
  breathingStyle: string;
  styleColor: string;
  spiritLevel: number;
  xp: number;
  xpFormatted: string;
  demonsSlain: number;
};

function toStyleColor(style: string): string {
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

function mapApiRankings(data: any[]): RankEntry[] {
  return data.map((item, i) => ({
    rank:          item.rank ?? i + 1,
    name:          item.slayerName || item.name || 'Unknown',
    breathingStyle: item.breathingStyle || '—',
    styleColor:    toStyleColor(item.breathingStyle || ''),
    spiritLevel:   item.spiritLevel ?? item.level ?? 1,
    xp:            item.xp ?? 0,
    xpFormatted:   item.xpFormatted ?? (item.xp ?? 0).toLocaleString(),
    demonsSlain:   item.demonsSlain ?? 0,
  }));
}

export default function RankingTable() {
  const [search, setSearch]         = useState('');
  const [visibleCount, setVisible]  = useState(12);

  const { data: apiData, isLoading, isError } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: async () => {
      const res = await leaderboardApi.getRankings(1, 100);
      return res.data?.data ?? [];
    },
    retry: 1,
  });

  const rankings: RankEntry[] = useMemo(() => {
    if (apiData && Array.isArray(apiData) && apiData.length > 0) {
      return mapApiRankings(apiData);
    }
    return [];
  }, [apiData]);

  const filtered = useMemo(() => {
    if (!search.trim()) return rankings;
    const q = search.toLowerCase();
    return rankings.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.breathingStyle.toLowerCase().includes(q)
    );
  }, [search, rankings]);

  const visible = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  return (
    <section className="bg-surface-container-low/40 backdrop-blur-md border border-outline-variant/20 mb-12 overflow-hidden relative z-10">
      {/* Header */}
      <div className="p-6 border-b border-outline-variant/20 flex justify-between items-center flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <h3 className="font-headline-lg text-xl uppercase text-on-surface">Top Slayers</h3>
          {isLoading && (
            <span className="font-label-sm text-[9px] uppercase tracking-widest text-on-surface-variant/50 animate-pulse">
              Loading…
            </span>
          )}
          {isError && (
            <span className="font-label-sm text-[9px] uppercase tracking-widest text-yellow-500/70">
              (offline)
            </span>
          )}
          {!isLoading && !isError && apiData && (
            <span className="font-label-sm text-[9px] uppercase tracking-widest text-primary/50">
              Live
            </span>
          )}
        </div>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-on-surface-variant text-sm">search</span>
          <input
            className="bg-surface-dim border-b-2 border-outline-variant focus:border-primary text-label-sm px-10 py-2 w-48 placeholder:text-on-surface-variant/50 text-on-surface outline-none transition-colors"
            placeholder="FIND SLAYER..."
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setVisible(12); }}
          />
        </div>
      </div>

      {/* Body */}
      {isLoading ? (
        <div className="p-12 text-center space-y-4">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="font-label-sm text-on-surface-variant uppercase tracking-widest text-[10px] animate-pulse">
            Fetching Rankings…
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center">
          <span className="material-symbols-outlined text-4xl text-on-surface-variant mb-3 block">search_off</span>
          <p className="font-label-sm text-on-surface-variant uppercase tracking-widest">
            {isError
              ? 'The board could not be loaded. Is the API running?'
              : search.trim()
                ? `No slayers found for "${search}"`
                : 'The board is empty. Experience from a drill or a hunt shows up here.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto custom-scrollbar-main">
          <table className="w-full border-collapse min-w-[900px]">
            <thead>
              <tr className="text-left border-b border-outline-variant/10">
                <th className="p-6 font-label-sm text-on-surface-variant uppercase text-[10px]">Rank</th>
                <th className="p-6 font-label-sm text-on-surface-variant uppercase text-[10px]">Slayer</th>
                <th className="p-6 font-label-sm text-on-surface-variant uppercase text-[10px]">Breathing Style</th>
                <th className="p-6 font-label-sm text-on-surface-variant uppercase text-[10px]">Spirit Level</th>
                <th className="p-6 font-label-sm text-on-surface-variant uppercase text-[10px]">Demons Slain</th>
                <th className="p-6 font-label-sm text-on-surface-variant uppercase text-[10px] text-right">Combat XP</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((slayer) => (
                <tr
                  key={slayer.rank}
                  className="group hover:bg-primary-container/10 transition-all duration-300 border-b border-outline-variant/5 cursor-default"
                >
                  {/* Rank */}
                  <td className="p-6 relative">
                    <div className="flex items-center gap-2">
                      {slayer.rank <= 3 ? (
                        <span className="material-symbols-outlined text-sm" style={{
                          color: slayer.rank === 1 ? '#FFD700' : slayer.rank === 2 ? '#C0C0C0' : '#CD7F32',
                          fontVariationSettings: "'FILL' 1",
                        }}>
                          military_tech
                        </span>
                      ) : (
                        <span className="font-label-sm text-on-surface-variant">#</span>
                      )}
                      <span className="font-headline-lg text-lg text-on-surface group-hover:text-primary transition-colors">
                        {slayer.rank < 10 ? `0${slayer.rank}` : slayer.rank}
                      </span>
                    </div>
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary-container opacity-0 group-hover:opacity-100 transition-opacity" />
                  </td>

                  {/* Name */}
                  <td className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-surface-container-highest border border-outline-variant/30 flex items-center justify-center group-hover:border-primary/40 transition-colors overflow-hidden">
                        <span className="material-symbols-outlined text-on-surface-variant text-xl group-hover:text-primary transition-colors">person</span>
                      </div>
                      <span className="font-headline-lg text-base uppercase text-on-surface group-hover:tracking-wider transition-all">{slayer.name}</span>
                    </div>
                  </td>

                  {/* Style */}
                  <td className="p-6">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${slayer.styleColor}`} style={{ backgroundColor: 'currentColor' }} />
                      <span className={`font-label-sm ${slayer.styleColor} uppercase`}>{slayer.breathingStyle}</span>
                    </div>
                  </td>

                  {/* Spirit Level */}
                  <td className="p-6">
                    <div className="w-32 bg-surface-container-highest h-2 flex gap-0.5">
                      {Array(10).fill(0).map((_, idx) => (
                        <div
                          key={idx}
                          className={`h-full flex-1 ${idx < Math.max(1, slayer.spiritLevel) ? 'bg-secondary-container' : 'bg-surface-variant'}`}
                        />
                      ))}
                    </div>
                    <span className="font-label-sm text-[10px] text-on-surface-variant mt-1 block">
                      LVL {slayer.spiritLevel}
                    </span>
                  </td>

                  {/* Demons Slain */}
                  <td className="p-6">
                    <div className="flex items-center gap-2">
                      <span
                        className="material-symbols-outlined text-sm text-error/60"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        skull
                      </span>
                      <span className="font-headline-lg text-base text-on-surface group-hover:text-error/80 transition-colors">
                        {slayer.demonsSlain.toLocaleString()}
                      </span>
                    </div>
                  </td>

                  {/* XP */}
                  <td className="p-6 text-right">
                    <span className="font-headline-lg text-lg text-on-surface group-hover:text-primary transition-colors">
                      {slayer.xpFormatted}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {hasMore && !search && (
        <div className="p-6 flex justify-center border-t border-outline-variant/10">
          <button
            onClick={() => setVisible((n) => Math.min(n + 10, filtered.length))}
            className="flex items-center gap-2 font-label-sm text-on-surface-variant hover:text-primary transition-colors group"
          >
            VIEW MORE RANKINGS
            <span className="material-symbols-outlined group-hover:translate-y-1 transition-transform">expand_more</span>
          </button>
        </div>
      )}
    </section>
  );
}
