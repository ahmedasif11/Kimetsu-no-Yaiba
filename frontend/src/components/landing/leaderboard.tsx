'use client'
import Link from 'next/link'

const ranks = [
  {
    rank: 1,
    name: 'RENGOKU_KY0',
    title: 'Flame Pillar',
    cp: '98,450 CP',
    img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC910ylx_I-EWLMVHB4lJeHwqrF8uEuqZ6kGYaKCo89ZF0qTurKa8Rupc2H8e8Ycbd9EDRgPP5LXqyuxyg2Pp0ZrZi8r7fPCGoovNNMeZ2AreFip9Emf7Gk3UJQt7aZe3naNnv4oe1S46bFSuulnZlcT9RCdWLuqlBMzFowj46eyv3Ex5C_FT1_HqHe7GpeYIKwWmoCnzFtuXo0g_eEPFAUczO0uq46kMktFs5wSxJ4YIv6Z-xEeB0LRUpBL9_O8RvFHFgVNSHhbU3A',
  },
  {
    rank: 2,
    name: 'TOMIOKA_G_88',
    title: 'Water Pillar',
    cp: '92,100 CP',
    img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC9c_3lfnIXrrz-vUWc5NiuQnO6Hk65DaQfSUjhkCB78LH2u2Jd8B1-3Up73o07l8FzmTpGDP61AfdRucJ-2qcFca8LtpV-_2ZjfnpSwUPpZL17FGB8NQdjlIr7FQgkZTEIQjVaVmxZp-jol25hsf4QPPjVRLCwJJRpx_U6awItniFZVkJ2EQEmmeX-Q287BfhBIgyhRx8C19z187GhbSre6lpPQBL60JF5c7pOggu19YgylR0exhmzVRMHgjLBNZvHh2BnCUsg1mn_',
  },
  {
    rank: 3,
    name: 'SHINOBU_KO_7',
    title: 'Insect Pillar',
    cp: '89,200 CP',
    img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAozTvdPn88c_SXxVMZexw7oGZfcKwUptBOrrw9whOEbJ8YofFUjUTewhP0PL83JQXAY7Yar19sns-1uN92fEfNjr8rHUXlT1QkenUbxIf6KX1C8ycq-OuMnGYG13liScS1CfhwtHPsqX30_exUgxdauxEmz3IPl8YUUtbXdntGe-4bm7zDOpGzhFKTyj0JmFl9Esv3h10c1ApUF3xUOkB_MkmR26uiIC5_oHLqCm7FIJjJw-XGS4nhZU-_mMkFIaZHrMU-ngbGjha0',
  },
]

export default function Leaderboard() {
  return (
    <section className="py-24 bg-surface-container-lowest border-y border-outline-variant relative">
      <div className="max-w-4xl mx-auto px-margin-mobile">
        <div className="text-center mb-12">
          <h2 className="font-display-xl text-4xl text-on-surface mb-2">HALL OF PILLARS</h2>
          <p className="font-label-sm tracking-widest text-[var(--primary-color)]">
            GLOBAL RANKINGS
          </p>
        </div>
        <div className="space-y-4">
          {ranks.map((item) => {
            const isRank1 = item.rank === 1
            const isRank2 = item.rank === 2
            const isRank3 = item.rank === 3

            return (
              <div
                key={item.rank}
                className={`group flex items-center justify-between p-4 transition-transform hover:translate-x-2 ${isRank1
                  ? 'border-l-4 shadow-[inset_0_0_20px_rgba(255,180,171,0.1)] bg-[var(--primary-color)]/10 border-l-[var(--primary-color)]'
                  : 'border-l-4 border-transparent hover:border-secondary'
                  }`}
              >
                <div className="flex items-center gap-6">
                  <span
                    className="font-display-xl text-2xl w-8 italic"
                    style={{ color: 'var(--primary-color)' }}
                  >
                    {item.rank.toString().padStart(2, '0')}
                  </span>
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-[var(--primary-color)]">
                    <img
                      src={item.img}
                      alt={item.name}
                      width={48}
                      height={48}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div>
                    <div
                      className="font-headline-lg text-lg"
                      style={{ color: 'var(--primary-color)' }}
                    >
                      {item.name}
                    </div>
                    <div className="font-label-sm text-[10px] text-on-surface-variant uppercase">
                      {item.title} • {item.cp}
                    </div>
                  </div>
                </div>
                <div className="flex gap-1">
                  {isRank1 && (
                    <>
                      <div className="w-2 h-6 bg-[var(--primary-color)]"></div>
                      <div className="w-2 h-6 bg-[var(--primary-color)]"></div>
                      <div className="w-2 h-6 bg-[var(--primary-color)]"></div>
                      <div className="w-2 h-6 bg-[var(--primary-color)]/30"></div>
                    </>
                  )}
                  {isRank2 && (
                    <>
                      <div className="w-2 h-6 bg-[var(--accent-color)]"></div>
                      <div className="w-2 h-6 bg-[var(--accent-color)]"></div>
                      <div className="w-2 h-6 bg-[var(--accent-color)]/30"></div>
                      <div className="w-2 h-6 bg-[var(--accent-color)]/10"></div>
                    </>
                  )}
                  {isRank3 && (
                    <>
                      <div className="w-2 h-6 bg-[var(--accent-color)]"></div>
                      <div className="w-2 h-6 bg-[var(--accent-color)]/60"></div>
                      <div className="w-2 h-6 bg-[var(--accent-color)]/30"></div>
                      <div className="w-2 h-6 bg-[var(--accent-color)]/10"></div>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
        <div className="mt-12 text-center">
          <Link
            href="/leaderboard"
            className="font-label-sm transition-colors flex items-center justify-center gap-2"
            style={{ color: 'var(--primary-color)' }}
          >
            VIEW FULL LEADERBOARD <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
