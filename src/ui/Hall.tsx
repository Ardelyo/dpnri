import type { CSSProperties } from 'react';
import type { Tally } from '../domain/types';
import { MAP } from '../data/mapPaths';
import { provLabel } from '../data/demo';
import { fillOf } from './fill';
import { HatchDefs } from './HatchDefs';
import { STANCE_LABEL } from './stance';

/** 38 kursi setengah lingkaran, satu per provinsi, urut barat → timur. */
export const SEATS = (() => {
  const rows: [number, number][] = [[118, 7], [162, 9], [206, 10], [250, 12]];
  const pos: { x: number; y: number; a: number }[] = [];
  rows.forEach(([r, n]) => { for (let i = 0; i < n; i++) { const a = Math.PI - (Math.PI * (i + 0.5)) / n; pos.push({ x: 500 + r * Math.cos(a), y: 330 - r * Math.sin(a), a }); } });
  pos.sort((p, q) => q.a - p.a || p.y - q.y);
  const order = MAP.p.slice().sort((a, b) => a.x - b.x).map(p => p.n);
  return order.map((n, i) => ({ n, ...pos[i] }));
})();

export function Hall({ suara, mine, onProv }: { suara: Record<string, Tally>; mine?: string; onProv?: (p: string) => void }) {
  return (
    <div className="mapwrap hall">
      <svg className="map hall" viewBox="210 60 580 300" role="group" aria-label="Ruang sidang 38 kursi, satu kursi per provinsi, barat ke timur">
        <defs><HatchDefs /></defs>
        {SEATS.map(s => {
          const f = fillOf(suara[s.n]);
          const act = onProv ? () => onProv(s.n) : undefined;
          return (
            <circle key={s.n} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r="16" className={`seat pv ${f.cls}${s.n === mine ? ' mine' : ''}`}
              style={{ '--k': f.k } as CSSProperties} role={act ? 'button' : undefined} tabIndex={act ? 0 : undefined}
              aria-label={`${provLabel(s.n)} · ${STANCE_LABEL[f.cls as 's' | 'c' | 't' | 'none']}`} aria-current={s.n === mine ? 'true' : undefined} onClick={act}
              onKeyDown={act ? e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } } : undefined} />
          );
        })}
        <text x="500" y="318" className="hall-lbl">38 kursi · barat → timur</text>
      </svg>
    </div>
  );
}
