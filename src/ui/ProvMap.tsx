import type { CSSProperties, KeyboardEvent } from 'react';
import type { Tally } from '../domain/types';
import { MAP } from '../data/mapPaths';
import { provLabel } from '../data/demo';
import { fillOf } from './fill';
import { HatchDefs } from './HatchDefs';
import { STANCE_LABEL } from './stance';

interface Props { suara: Record<string, Tally>; mine?: string; sel?: string; onProv?: (p: string) => void; children?: React.ReactNode }

const key = (fn: () => void) => (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } };

export function ProvMap({ suara, mine, sel, onProv, children }: Props) {
  const m = mine ? MAP.p.find(p => p.n === mine) : undefined;
  return (
    <div className="mapwrap">
      <svg className="map" viewBox="0 -8 1000 388" role="group" aria-label="Peta sikap 38 provinsi">
        <defs>
          {MAP.p.map((p, i) => <path key={p.n} id={`pv${i}`} d={p.d} />)}
          <HatchDefs />
        </defs>
        {MAP.p.map((p, i) => {
          const f = fillOf(suara[p.n]);
          const act = onProv ? () => onProv(p.n) : undefined;
          return (
            <use key={p.n} href={`#pv${i}`} className={`pv ${f.cls}${p.n === mine ? ' mine' : ''}${p.n === sel ? ' sel' : ''}`}
              style={{ '--k': f.k } as CSSProperties} role={act ? 'button' : undefined} tabIndex={act ? 0 : undefined}
              aria-label={`${provLabel(p.n)} · ${STANCE_LABEL[f.cls as 's' | 'c' | 't' | 'none']}`} aria-current={p.n === mine ? 'true' : undefined} onClick={act} onKeyDown={act ? key(act) : undefined} />
          );
        })}
        {m && <g className="mypin" transform={`translate(${m.x},${m.y})`}><circle r="9" /><circle r="3.5" className="dot" /></g>}
      </svg>
      {children}
    </div>
  );
}
