'use client';

import { msUntilRotation, nextRotation } from '@stw/shared';
import { useFormatter, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

function format(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':');
}

/**
 * Countdown to the daily rotation at 00:00 UTC (missions and the item shop reset together).
 * `label`: the text before it, the tracker's "Next rotation in" by default.
 */
export function RotationTimer({ label }: { label?: string }) {
  const t = useTranslations('Tracker');
  const formatter = useFormatter();
  const [ms, setMs] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setMs(msUntilRotation());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const localTime = formatter.dateTime(nextRotation(), { hour: '2-digit', minute: '2-digit' });

  return (
    <div title={t('rotationAt', { time: localTime })} className="flex items-baseline gap-2">
      <span className="text-sm text-white/80">{label ?? t('nextRotation')}</span>
      {/*
        A hidden 00:00:00 in the same grid cell keeps the width of the digits while the static
        HTML shows dashes: they are narrower, and the title row re-wrapped on phones when the
        time came in (layout shift).
      */}
      <span className="inline-grid font-display text-xl font-extrabold text-white tabular-nums">
        <span aria-hidden className="invisible col-start-1 row-start-1">
          00:00:00
        </span>
        <span className="col-start-1 row-start-1">{ms === null ? '--:--:--' : format(ms)}</span>
      </span>
    </div>
  );
}
