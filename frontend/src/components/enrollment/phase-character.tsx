import { FormData } from './types';
import { Label } from '@/components/ui/label';

export default function PhaseCharacter({ formData, updateForm }: { formData: FormData; updateForm: (data: Partial<FormData>) => void }) {
  const affiliations = [
    { value: 'Demon Slayer Corps', icon: 'swords', color: 'primary' },
    { value: 'Academy Student', icon: 'school', color: 'secondary' },
    { value: 'Independent Wanderer', icon: 'map', color: 'tertiary' },
  ];
  const titles = ['Demon Bane', 'Silent Blade', 'Eternal Flame'];

  return (
    <div className="phase-transition space-y-10">
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <span className="w-2 h-6 bg-tertiary" />
          <h3 className="font-label-sm text-label-sm uppercase text-on-surface">Step 4: Affiliation Selection</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {affiliations.map((aff) => (
            <label key={aff.value} className="cursor-pointer group">
              <input
                type="radio"
                name="affiliation"
                value={aff.value}
                checked={formData.affiliation === aff.value}
                onChange={() => updateForm({ affiliation: aff.value as any })}
                className="peer hidden"
              />
              <div className="glass-panel p-4 h-full bg-surface-container-high/40 border border-outline-variant/30 peer-checked:border-primary peer-checked:bg-primary/5 transition-all text-center">
                <span className={`material-symbols-outlined text-2xl mb-2 block text-${aff.color}`}>{aff.icon}</span>
                <p className="font-label-sm text-[10px] uppercase">{aff.value}</p>
              </div>
            </label>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <span className="w-2 h-6 bg-secondary" />
          <h3 className="font-label-sm text-label-sm uppercase text-on-surface">Step 5: Slayer Title Selection</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {titles.map((title) => (
            <label key={title} className="cursor-pointer group">
              <input
                type="radio"
                name="slayerTitle"
                value={title}
                checked={formData.slayerTitle === title}
                onChange={() => updateForm({ slayerTitle: title as any })}
                className="peer hidden"
              />
              <div className="glass-panel p-4 h-full bg-surface-container-high/40 border border-outline-variant/30 peer-checked:border-primary peer-checked:bg-primary/5 transition-all text-center">
                <p className="font-label-sm text-[10px] uppercase">{title}</p>
              </div>
            </label>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-2 h-6 bg-primary" />
            <h3 className="font-label-sm text-label-sm uppercase text-on-surface">Avatar Synthesis</h3>
          </div>
          <label className="relative group aspect-square w-40 mx-auto md:mx-0 bg-surface-container-highest border-2 border-dashed border-outline-variant/50 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors overflow-hidden">
            <input type="file" accept="image/*" className="hidden" onChange={(e) => updateForm({ avatarFile: e.target.files?.[0] || null })} />
            <span className="material-symbols-outlined text-4xl text-outline-variant mb-2 group-hover:text-primary">add_a_photo</span>
            <span className="font-label-sm text-[10px] uppercase text-outline">Upload Portrait</span>
            {formData.avatarFile && (
              <img src={URL.createObjectURL(formData.avatarFile)} alt="Preview" className="absolute inset-0 w-full h-full object-cover" />
            )}
          </label>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-2 h-6 bg-secondary" />
            <h3 className="font-label-sm text-label-sm uppercase text-on-surface">Tactical Banner</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {['Gilded Fuji', 'Kyoto Night'].map((banner) => (
              <div
                key={banner}
                className={`h-16 bg-surface-container-highest border rounded overflow-hidden cursor-pointer transition-all relative group/banner ${
                  formData.selectedBanner === banner ? 'border-secondary shadow-md' : 'border-outline-variant/50 hover:border-secondary'
                }`}
                onClick={() => updateForm({ selectedBanner: banner })}
              >
                <div className="w-full h-full bg-gradient-to-br from-primary/20 to-tertiary/20 flex items-center justify-center">
                  <span className="font-label-sm text-[8px] uppercase">{banner}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
