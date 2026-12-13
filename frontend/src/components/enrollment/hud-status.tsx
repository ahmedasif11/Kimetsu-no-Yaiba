'use client';

import { FormData } from './types';

export default function HudStatus({
  phase,
  formData,
}: {
  phase: number;
  formData: FormData;
}) {
  const syncPercent =
    phase === 1 ? 35 : phase === 2 ? 75 : 100;

  const activeSegments =
    phase === 1 ? 2 : phase === 2 ? 4 : 6;

  const isOnline = !!formData.moniker;

  return (
    <div
      className="
        relative
        w-full
        rounded-2xl
        p-4 sm:p-5 md:p-6
        space-y-5
        overflow-hidden
      "
      style={{
        background:
          'linear-gradient(180deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01))',
        border: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 0 25px var(--accent-glow)',
        backdropFilter: 'blur(16px)',
      }}
    >
      {/* TOP ACCENT LINE */}
      <div
        className="absolute top-0 left-0 w-full h-[2px]"
        style={{
          background:
            'linear-gradient(90deg, var(--primary-color), transparent)',
        }}
      />

      {/* HEADER */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p
            className="
              text-[10px] sm:text-xs
              uppercase
              tracking-[0.25em]
              mb-1
            "
            style={{
              color: 'rgba(255,255,255,0.5)',
            }}
          >
            Neural System Status
          </p>

          <h2
            className="
              text-lg sm:text-xl md:text-2xl
              font-black
              tracking-wide
            "
            style={{
              color: 'white',
            }}
          >
            Cadet Initialization
          </h2>
        </div>

        {/* BIG SYNC CIRCLE */}
        <div
          className="
            w-[64px] h-[64px]
            sm:w-[72px] sm:h-[72px]
            rounded-xl
            flex items-center justify-center
            font-black
            text-lg sm:text-xl
          "
          style={{
            background:
              'linear-gradient(135deg, var(--primary-color), var(--accent-color))',
            color: 'var(--on-primary-color)',
            boxShadow: '0 0 20px var(--accent-glow)',
          }}
        >
          {syncPercent}%
        </div>
      </div>

      {/* PROGRESS BARS */}
      <div className="space-y-2">
        <div className="flex gap-1.5">
          {Array.from({ length: 8 }).map((_, i) => {
            const active = i < activeSegments;

            return (
              <div
                key={i}
                className="
                  h-2 sm:h-2.5
                  flex-1
                  rounded-full
                  transition-all duration-300
                "
                style={{
                  background: active
                    ? 'linear-gradient(90deg, var(--primary-color), var(--accent-color))'
                    : 'rgba(255,255,255,0.08)',
                  boxShadow: active
                    ? '0 0 10px var(--accent-glow)'
                    : 'none',
                  opacity: active ? 1 : 0.35,
                }}
              />
            );
          })}
        </div>

        <div className="flex justify-between text-[10px] uppercase tracking-[0.2em]">
          <span style={{ color: 'rgba(255,255,255,0.4)' }}>
            Sync Progress
          </span>

          <span style={{ color: 'var(--primary-color)' }}>
            {syncPercent}% COMPLETE
          </span>
        </div>
      </div>

      {/* FOOTER STATUS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        
        {/* IDENTITY STATUS */}
        <div
          className="
            flex items-center gap-3
            p-3
            rounded-xl
          "
          style={{
            background:
              'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          {/* DOT */}
          <div
            className="
              w-3 h-3
              rounded-full
              shrink-0
            "
            style={{
              backgroundColor: isOnline
                ? 'var(--primary-color)'
                : '#6b7280',
              boxShadow: isOnline
                ? '0 0 10px var(--accent-glow)'
                : 'none',
            }}
          />

          <div className="leading-tight">
            <p
              className="
                text-[10px]
                uppercase
                tracking-[0.2em]
              "
              style={{
                color: 'rgba(255,255,255,0.45)',
              }}
            >
              Identity Link
            </p>

            <p
              className="
                text-sm font-semibold
              "
              style={{
                color: isOnline
                  ? 'var(--primary-color)'
                  : 'rgba(255,255,255,0.7)',
              }}
            >
              {isOnline ? 'ONLINE' : 'OFFLINE'}
            </p>
          </div>
        </div>

        {/* SOUL SYNC */}
        <div
          className="
            flex flex-col justify-center
            p-3
            rounded-xl
            text-center
          "
          style={{
            background:
              'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <p
            className="
              text-[10px]
              uppercase
              tracking-[0.2em]
            "
            style={{
              color: 'rgba(255,255,255,0.45)',
            }}
          >
            Soul Sync
          </p>

          <p
            className="
              text-lg font-black
            "
            style={{
              color: 'var(--primary-color)',
            }}
          >
            {syncPercent}%
          </p>
        </div>
      </div>
    </div>
  );
}