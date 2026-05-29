'use client';

const avatars = [
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBSE4Az5rPBz1CxOT-K_VI3B70svn8xfZBVJ87T4LRV9kNeztKnns9DUMN-P_IXQoGo6vurEqBwrQrFMmYoLh6X8IhDV7sXoLORGVj3MToSBJ3xe3FYwEU7YoVYLeS3QObxCmrxXLfFpFvOx--yVRBtgGZ0jE_X-8DvAdjp1pJiciW7ipxz-Jte638tmVJTliaA8VxAIFULv1CRXXilt7I55hnPBJXgasd_Tvcqn_Jy22ufxa5zJtgWQVMeldcbC3RfU4bXr7I6DtVv',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBLLowXuWhb_8uFBJ39RXzQiASnRv0qudwkZaSSAlCovj9m41QDyuBB8f1maK8bIAFKiFclhUe1DVKJTBJtwtjvekIqnbXLy5qbyhriKkIL0L6yF8a_GcddWEDtw6XN-3Zu9X-C-rpoiC_HU8Kn7IY_BaKNztHmlfBgyFf0BVhIx67eaws6UGkY4HQvf6IDUw0sDcsqZikjMrV5RNx4DEHBOCSehO1ovJohYDdP5oot93xDdtvNgn-w3OdXhkTEPpYozIjkz90AlcKo',
];

const banners = [
  { label: 'Kyoto Dusk', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDc7kr4zWIB1Zys1czza8O9QfalZjoMKQGwYs2MBXypdyTsVCW1GvB9VsA6D6z-yK4mkSdNM8N7o91rsB62uFnUFKY374zdWL2Y3BmfPrKphvTwKOH9PgPKqIr31WWcasQLs4tnf3tzxQsrmmZeKFsRMYbj1m3CbIAC2CQpgIaEgs8taHKR39KTdTUHSYqubKfrPcumo0_L3NyeBtIrr7OshboPFAUJ-GtV4NBLL_lYL3l8ETaGufvOYhgVoj8Q5v9Xf0k2wPIxAWw-' },
  { label: 'Fuji Peak', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBz1ZzDcAXTom0pDZ532lqRsmzR26hbVIz-AqPJ2xQlNKeO_5HRcfwpdlelmVDzW8q7tdFClGzFmSAnEU0ufvNihoaLEI_ZQOEPd8xL0qixI5GI2QDPkcVUa1kZ3ct4h4qgDkmuupUveoYO-N3eRja7UX-UUzM7cYPRKzGv-ImMFYYS3r5ewh1Aro5nGRcxDfHYLNKg16AcX5uGeHEyPcQLuufLScYSWg4oodOvTj2B0vbLkbVRRENaBihHXkcuUtJ6kl2bofBpsB6T' },
  { label: 'Bamboo Grove', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBFW72fYZhZhuQsk9azb-yIDPBQOqOAgvGxu1a4p7JXuIJow8afhvFfXfqKbTiZKlmBBcZrVHWS6ZS76e-tOY3ccYnb4Fb1UVZCrlRguUEoQTfkM88__EMsn5p6npAdBK8x1RSLyCyZTJb7LTLxaFmOFhR3G78pehFbjPV2LLRqCcK0D6xn1VQ_fj8r3ZEpZ2WgfombN1SpwKsnN3QxfN2DHX2oCLhF6ZXihTkpvRY98gkeSu3Qmf3Uaitgw16STlrJc8Ur12-M1IOA' },
];

const affiliations = [
  { value: 'Demon Slayer Corps', icon: 'swords' },
  { value: 'Academy Student', icon: 'school' },
  { value: 'Independent Wanderer', icon: 'map' },
];

const titles = ['Demon Bane', 'Silent Blade', 'Eternal Flame'];

export default function PhaseVisuals({ formData, updateForm }: any) {
  const selectAvatar = (url: string) => updateForm({ avatarUrl: url });
  const selectBanner = (url: string) => updateForm({ bannerUrl: url });

  return (
    <div className="space-y-12">
      {/* Step 4: Affiliation */}
      <section className="space-y-8">
        <div className="flex items-center gap-4">
          <span className="w-2 h-8 transition-colors duration-500" style={{ backgroundColor: 'var(--accent-color)' }} />
          <h3 className="font-label-sm text-[14px] uppercase tracking-[0.2em] text-on-surface">Step 4: Affiliation Selection</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {affiliations.map((aff) => {
            const isSelected = formData.affiliation === aff.value;
            return (
              <label key={aff.value} className="cursor-pointer">
                <input
                  type="radio"
                  name="affiliation"
                  value={aff.value}
                  checked={isSelected}
                  onChange={() => updateForm({ affiliation: aff.value })}
                  className="peer hidden"
                />
                <div
                  className="p-6 flex flex-col items-center gap-4 text-center rounded-xl transition-all"
                  style={{
                    backgroundColor: isSelected ? 'rgba(var(--accent-color-rgb, 255,188,124), 0.1)' : 'rgba(255,255,255,0.05)',
                    border: isSelected ? '2px solid var(--accent-color)' : '1px solid rgba(255,255,255,0.1)',
                    boxShadow: isSelected ? '0 0 20px var(--accent-color)' : 'none',
                  }}
                >
                  <span className="material-symbols-outlined text-3xl" style={{ color: isSelected ? 'var(--accent-color)' : 'rgba(255,255,255,0.6)' }}>
                    {aff.icon}
                  </span>
                  <p className="font-label-sm text-[11px] uppercase tracking-widest text-on-surface">{aff.value}</p>
                </div>
              </label>
            );
          })}
        </div>
      </section>

      {/* Step 5: Slayer Title */}
      <section className="space-y-8">
        <div className="flex items-center gap-4">
          <span className="w-2 h-8 transition-colors duration-500" style={{ backgroundColor: 'var(--secondary-accent)' }} />
          <h3 className="font-label-sm text-[14px] uppercase tracking-[0.2em] text-on-surface">Step 5: Slayer Title Selection</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {titles.map((title) => {
            const isSelected = formData.slayerTitle === title;
            return (
              <label key={title} className="cursor-pointer">
                <input
                  type="radio"
                  name="slayerTitle"
                  value={title}
                  checked={isSelected}
                  onChange={() => updateForm({ slayerTitle: title })}
                  className="peer hidden"
                />
                <div
                  className="p-6 text-center rounded-xl transition-all"
                  style={{
                    backgroundColor: isSelected ? 'rgba(var(--accent-color-rgb, 255,188,124), 0.1)' : 'rgba(255,255,255,0.05)',
                    border: isSelected ? '2px solid var(--accent-color)' : '1px solid rgba(255,255,255,0.1)',
                    boxShadow: isSelected ? '0 0 20px var(--accent-color)' : 'none',
                  }}
                >
                  <p className="font-label-sm text-[11px] uppercase tracking-widest text-on-surface">{title}</p>
                </div>
              </label>
            );
          })}
        </div>
      </section>

      {/* Step 6: Avatar Gallery */}
      <section className="space-y-8">
        <div className="flex items-center gap-4">
          <span className="w-2 h-8 transition-colors duration-500" style={{ backgroundColor: 'var(--accent-color)' }} />
          <h3 className="font-label-sm text-[14px] uppercase tracking-[0.2em] text-on-surface">Step 6: Spirit Avatar Gallery</h3>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-8 gap-6 justify-items-center">
          {avatars.map((src, idx) => (
            <div
              key={idx}
              className="w-16 h-16 rounded-full p-1 transition-all cursor-pointer"
              style={{
                border: formData.avatarUrl === src ? '2px solid var(--accent-color)' : '2px solid rgba(255,255,255,0.1)',
                boxShadow: formData.avatarUrl === src ? '0 0 15px var(--accent-color)' : 'none',
              }}
              onClick={() => selectAvatar(src)}
            >
              <img src={src} alt="Avatar" className="w-full h-full object-cover rounded-full" />
            </div>
          ))}
          <div className="w-16 h-16 rounded-full border border-dashed border-white/20 flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-all">
            <span className="material-symbols-outlined text-[20px] text-outline">upload</span>
          </div>
        </div>
      </section>

      {/* Step 7: Tactical Banner */}
      <section className="space-y-8">
        <div className="flex items-center gap-4">
          <span className="w-2 h-8 transition-colors duration-500" style={{ backgroundColor: 'var(--secondary-accent)' }} />
          <h3 className="font-label-sm text-[14px] uppercase tracking-[0.2em] text-on-surface">Step 7: Tactical Banner Selection</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {banners.map((banner) => (
            <div
              key={banner.label}
              className="relative h-24 rounded overflow-hidden cursor-pointer transition-all"
              style={{
                border: formData.bannerUrl === banner.image ? '2px solid var(--accent-color)' : '1px solid rgba(255,255,255,0.05)',
                boxShadow: formData.bannerUrl === banner.image ? '0 0 15px var(--accent-color)' : 'none',
              }}
              onClick={() => selectBanner(banner.image)}
            >
              <img src={banner.image} alt={banner.label} className="absolute inset-0 w-full h-full object-cover opacity-40 hover:opacity-80 transition-opacity" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-label-sm text-[9px] uppercase tracking-[0.3em] text-white">{banner.label}</span>
              </div>
            </div>
          ))}
          <div className="relative h-24 rounded border border-dashed border-white/10 flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-all">
            <span className="material-symbols-outlined text-outline">add_photo_alternate</span>
            <span className="font-label-sm text-[8px] uppercase mt-2 text-outline">Custom Upload</span>
          </div>
        </div>
      </section>
    </div>
  );
}
