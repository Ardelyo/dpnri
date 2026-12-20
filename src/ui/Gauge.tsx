import type { Tally } from '../domain/types';
import { StanceBar } from './StanceBar';
import { Legend } from './StancePill';

/** Bar sikap dengan garis batas mufakat 2/3 dan mufakat kuat 80%. */
export function Gauge({ tally }: { tally: Tally }) {
  return (
    <>
      <div className="gauge">
        <StanceBar tally={tally} big />
        <span className="mark" style={{ left: '66.7%' }}>2/3</span>
        <span className="mark" style={{ left: '80%' }}>80%</span>
      </div>
      <Legend />
    </>
  );
}
