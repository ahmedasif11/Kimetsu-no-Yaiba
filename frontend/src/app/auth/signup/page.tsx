'use client';

import { Suspense } from 'react';
import EnrollmentTerminal from '@/components/enrollment/enrollment-terminal';

export default function EnrollPage() {
  return (
    <Suspense fallback={<p className="p-8 text-on-surface">Opening enrollment…</p>}>
      <EnrollmentTerminal />
    </Suspense>
  );
}
