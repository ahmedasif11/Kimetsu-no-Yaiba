'use client';

/**
 * TRAINING METRICS PANEL
 * Live display of precision, heart-rate focus, and spirit connection.
 * Values start low and build up as the player answers correctly.
 *
 * API integration (uncomment when backend is ready):
 *   // Props would come from: const { data: metrics } = useGetSessionMetrics(sessionId);
 */

export default function TrainingMetrics({
  metrics,
}: {
  metrics: { precision: number; hr: number; spirit: number };
}) {
  const bpm = Math.round(100 + metrics.hr * 0.8); // maps 0-100 → 100-180 BPM

  const bars = [
    {
      label: 'Technique Precision',
      value: metrics.precision,
      display: `${Math.round(metrics.precision)}%`,
      color: 'bg-primary',
      glowColor: 'shadow-[0_0_8px_var(--glow-color)]',
      trackColor: 'bg-primary/10',
      textColor: 'text-primary',
    },
    {
      label: 'Heart Rate Focus',
      value: metrics.hr,
      display: `${bpm} BPM`,
      color: 'bg-secondary',
      glowColor: 'shadow-[0_0_8px_var(--secondary-color,#4CAF50)]',
      trackColor: 'bg-secondary/10',
      textColor: 'text-secondary',
    },
    {
      label: 'Spirit Connection',
      value: metrics.spirit,
      display: `${Math.round(metrics.spirit)}%`,
      color: 'bg-tertiary',
      glowColor: 'shadow-[0_0_8px_var(--tertiary-color,#7C4DFF)]',
      trackColor: 'bg-tertiary/10',
      textColor: 'text-tertiary',
    },
  ];

  return (
    <div className="glass-panel p-6 border-t-2 border-primary">
      <div className="flex items-center justify-between mb-5">
        <h4 className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-widest">
          Session Metrics
        </h4>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          <span className="font-label-sm text-[8px] text-primary uppercase tracking-widest">Live</span>
        </div>
      </div>

      <div className="space-y-5">
        {bars.map((bar) => (
          <div key={bar.label} className="flex flex-col gap-1.5">
            <div className="flex justify-between font-label-sm text-[9px] uppercase tracking-wider">
              <span className="text-on-surface-variant">{bar.label}</span>
              <span className={bar.textColor}>{bar.display}</span>
            </div>
            {/* Track */}
            <div className={`h-1.5 w-full rounded-sm overflow-hidden ${bar.trackColor} border border-outline-variant/10`}>
              <div
                className={`h-full rounded-sm transition-all duration-500 ${bar.color} ${bar.value > 70 ? bar.glowColor : ''}`}
                style={{ width: `${bar.value}%` }}
              />
            </div>
            {/* Threshold markers */}
            <div className="flex justify-between font-label-sm text-[7px] text-on-surface-variant/30 uppercase tracking-widest">
              <span>0</span>
              <span className={bar.value < 50 ? 'text-error/50' : ''}>50%</span>
              <span className={bar.value >= 100 ? bar.textColor : ''}>MAX</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
