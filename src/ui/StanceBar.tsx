import type { Stance, Tally } from '../domain/types';
import { Icon } from './Icon';
import { STANCE_LABEL, pct } from './stance';

export function StanceBar({ tally, big = false }: { tally: Tally; big?: boolean }) {
  const n = tally.s + tally.c + tally.t;
  const seg = (k: Stance) => (
    <div key={k} className={`seg ${k}`} style={{ flex: Math.max(tally[k], n * 0.04) }}>
      <Icon name={k} /><span className="seg-n">{pct(tally[k], n)}%</span><span className="seg-l">{STANCE_LABEL[k]}</span>
    </div>
  );
  return (
    <div className={`bar${big ? ' big' : ''}`} role="img"
      aria-label={`Setuju ${pct(tally.s, n)}%, dengan catatan ${pct(tally.c, n)}%, tolak ${pct(tally.t, n)}%`}>
      {seg('s')}{seg('c')}{seg('t')}
    </div>
  );
}
