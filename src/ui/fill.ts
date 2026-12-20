import type { Tally } from '../domain/types';
import { provinceFill } from '../domain/rules';
/** Kelas sikap + intensitas (--k) untuk satu provinsi. */
export function fillOf(v: Tally | undefined): { cls: string; k: string } {
  const f = provinceFill(v ?? { s: 0, c: 0, t: 0 });
  return { cls: f.stance, k: (0.38 + 0.62 * Math.min(1, f.strength * 2.2)).toFixed(2) };
}
