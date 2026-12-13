export default function ProgressBar({ phase }: { phase: number }) {
  const activeCount = phase === 1 ? 3 : phase === 2 ? 6 : 10;
  return (
    <div className="flex gap-1 h-1.5">
      {Array.from({ length: 10 }).map((_, i) => (
        <div
          key={i}
          className="flex-1 transition-all duration-400"
          style={{
            backgroundColor: i < activeCount ? 'var(--accent-color)' : 'rgba(255,255,255,0.05)',
            boxShadow: i < activeCount ? `0 0 8px var(--accent-color)` : 'none',
          }}
        />
      ))}
    </div>
  );
}