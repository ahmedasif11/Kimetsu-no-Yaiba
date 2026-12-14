'use client';

import { usePlayer } from '@/components/providers/player-provider';

const banners = [
  {
    label: 'Eternal Flame',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuANvTLA4cygLRNNCeO1XqdOYvdjDkMj5sc8TXVQyBRE2cPVUIFWOAYKReN2GYi5u8s-2NRD0HE9HB_t4H8pDdlujA5hVZpeRm_2kddwnuFoCQPBt5s7tEvYHhkF2p65JXFNaFBILIZD-SoF2XC3Svx9Q1ZtBpASB0jFDqudZrNtbjJFbtfpJRqZXEdPDTQlcpMdIRPGWNfCR4RJwOc7qJhcBDt66qcRt3epxdp54QYiXU5QCr3qME4ta8cbV8wVR9KG5tz-GiHcy1K7',
  },
  {
    label: 'Deep Waters',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCkGWvfzniKofrF9q9OsgQ6a3S2_oDplPN8HRo00wLM72_JJqy7-_cJlwPwxPTeDGzrk_2SJozTEm4sbDyVMtLWYuUl5G6Pc7TW24zXUbdZj8vvtEUmh6Ju-7ouV-LbeqwIDpYTIhzL7m7TaCwFDU12XwVbaOC_tgj7ZFzUOoZlHcx3x-zZMPMBapGwyLyxSiVp16FYGTcgUye8zEX4YRI0mthhBRqtWG_rtzPopaTOyH06hSEqvdguv3n0gc92TlfNIUg3GkHmi7kM',
  },
];

export default function ProfileBanner() {
  const { player, updatePlayer } = usePlayer();

  return (
    <section className="glass-panel p-8">
      <h3 className="font-headline-lg text-xl text-primary mb-2 flex items-center gap-3 transition-colors">
        <span className="material-symbols-outlined">wallpaper</span>
        <span className="tracking-widest uppercase text-sm">Profile Banner</span>
      </h3>
      <p className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-widest mb-6">
        Pick a strip. Seal configuration stores the image address. There is no file upload.
      </p>
      {player.bannerUrl && (
        <div className="relative h-16 mb-4 border border-primary/40 overflow-hidden">
          <img alt="Current banner" className="w-full h-full object-cover" src={player.bannerUrl} />
        </div>
      )}
      <div className="space-y-4">
        {banners.map((banner) => {
          const selected = player.bannerUrl === banner.image;
          return (
            <button
              key={banner.label}
              type="button"
              onClick={() => updatePlayer({ bannerUrl: banner.image })}
              className={`relative h-20 w-full border bg-surface-container overflow-hidden text-left transition-colors duration-500 ${
                selected ? 'border-primary' : 'border-primary/20'
              }`}
            >
              <img
                alt={banner.label}
                className="w-full h-full object-cover opacity-40 hover:opacity-100 transition-opacity"
                src={banner.image}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-label-sm text-[10px] uppercase tracking-widest text-white drop-shadow-lg">
                  {banner.label}{selected ? ' · selected' : ''}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
