export default function ActiveTags({ formData }: { formData: any }) {
  const styleMap: Record<string, { color: string; label: string }> = {
    flame: { color: '#ff4d4d', label: 'Flame Style' },
    water: { color: '#00d4ff', label: 'Water Style' },
    sun: { color: '#ffcc00', label: 'Sun Style' },
  };
  const style = formData.breathingStyle ? styleMap[formData.breathingStyle] : null;

  return (
    <div className="space-y-4">
      <p className="font-label-sm text-[10px] text-outline uppercase tracking-[0.2em]">Active Signature</p>
      <div className="flex flex-wrap gap-2">
        {style ? (
          <span
            className="px-4 py-2 font-label-sm text-[10px] uppercase transition-all duration-500"
            style={{
              backgroundColor: `${style.color}10`,
              color: style.color,
              border: `1px solid ${style.color}40`,
            }}
          >
            {style.label} Manifested
          </span>
        ) : (
          <span className="bg-white/5 text-outline border border-white/10 px-4 py-2 font-label-sm text-[10px] uppercase italic">
            No Style Selected
          </span>
        )}
        {formData.moniker && (
          <span
            className="px-4 py-2 font-label-sm text-[10px] uppercase transition-all duration-500"
            style={{
              backgroundColor: 'var(--accent-color)10',
              color: 'var(--accent-color)',
              border: `1px solid var(--accent-color)40`,
            }}
          >
            {formData.moniker.toUpperCase()}
          </span>
        )}
      </div>
    </div>
  );
}


