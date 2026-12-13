'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { leaderboardApi } from '@/lib/api'

type Pillar = {
  rank: number
  name: string
  title: string
  xp: string
}

export default function Leaderboard() {
  const [ranks, setRanks] = useState<Pillar[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    leaderboardApi
      .getTop()
      .then((res) => {
        if (cancelled) return
        const rows = Array.isArray(res.data?.data) ? res.data.data : []
        setRanks(
          rows.map((item: {
            rank?: number
            name?: string
            breathingStyle?: string
            xpFormatted?: string
            xp?: number
          }, index: number) => ({
            rank: item.rank || index + 1,
            name: item.name || 'Unnamed slayer',
            title: (item.breathingStyle || 'flame').toUpperCase(),
            xp: item.xpFormatted || `${item.xp ?? 0} XP`,
          }))
        )
      })
      .catch(() => {
        if (!cancelled) setRanks([])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <section className="py-24 bg-surface-container-lowest border-y border-outline-variant relative">
      <div className="max-w-4xl mx-auto px-margin-mobile">
        <div className="text-center mb-12">
          <h2 className="font-display-xl text-4xl text-on-surface mb-2">HALL OF PILLARS</h2>
          <p className="font-label-sm tracking-widest text-[var(--primary-color)]">
            SEASON 1 · LIVE RANKS
          </p>
        </div>
        <div className="space-y-4">
          {loading ? (
            <p className="text-center font-label-sm text-on-surface-variant uppercase tracking-widest">
              Reading the hall…
            </p>
          ) : ranks.length === 0 ? (
            <p className="text-center font-body-md text-on-surface-variant">
              The hall is empty. Enroll, finish a drill, and take the first place.
            </p>
          ) : (
            ranks.map((item) => (
              <div
                key={item.rank}
                className="group flex items-center justify-between p-4 border-l-4 border-l-[var(--primary-color)] bg-[var(--primary-color)]/10"
              >
                <div className="flex items-center gap-6">
                  <span className="font-display-xl text-2xl w-8 italic" style={{ color: 'var(--primary-color)' }}>
                    {item.rank.toString().padStart(2, '0')}
                  </span>
                  <div>
                    <div className="font-headline-lg text-lg" style={{ color: 'var(--primary-color)' }}>
                      {item.name}
                    </div>
                    <div className="font-label-sm text-[10px] text-on-surface-variant uppercase">
                      {item.title} · {item.xp} XP
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="mt-12 text-center">
          <Link
            href="/auth/signup"
            className="font-label-sm transition-colors flex items-center justify-center gap-2"
            style={{ color: 'var(--primary-color)' }}
          >
            ENROLL AND CLIMB <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
