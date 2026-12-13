'use client';

import { useEffect, useState } from 'react';

export default function CountdownTimer() {
  const [time, setTime] = useState({ days: 14, hours: 22, mins: 4, secs: 54 });

  useEffect(() => {
    const interval = setInterval(() => {
      setTime((prev) => {
        let { days, hours, mins, secs } = prev;
        if (secs > 0) secs--;
        else {
          secs = 59;
          if (mins > 0) mins--;
          else {
            mins = 59;
            if (hours > 0) hours--;
            else {
              hours = 23;
              if (days > 0) days--;
            }
          }
        }
        return { days, hours, mins, secs };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <p className="font-headline-lg text-2xl tabular-nums" style={{ color: 'var(--accent-color)' }}>
      {time.days}D : {time.hours}H : {String(time.mins).padStart(2, '0')}M : {String(time.secs).padStart(2, '0')}S
    </p>
  );
}