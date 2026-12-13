'use client';

import { Suspense } from 'react';
import TrainingArena from '@/components/dojo/training/training-arena';

export default function TrainingPage() {
  return (
    <Suspense fallback={<p className="font-label-sm text-on-surface-variant p-8">Opening the drill…</p>}>
      <TrainingArena />
    </Suspense>
  );
}