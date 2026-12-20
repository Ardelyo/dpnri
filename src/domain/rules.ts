import type { Stance, Tally, Verdict } from './types';

/** Spek §6a: mufakat bila (setuju + catatan) ≥ 2/3, kuat bila ≥ 80%. */
export function verdict({ s, c, t }: Tally): Verdict {
  const n = s + c + t;
  if (!n) return 'belum';
  const yes = (s + c) / n;
  if (yes >= 0.8) return 'kuat';
  if (yes >= 2 / 3) return 'mufakat';
  return 'belum';
}

/** Spek §6a: titik temu bila ≥ 60% di kubu setuju dan kubu tolak. */
export function commonGround({ proS, proT }: { proS: number; proT: number }): boolean {
  return proS >= 60 && proT >= 60;
}

/** Spek §6b: < 30 suara = netral; kekuatan = selisih mayoritas dengan urutan kedua. */
export function provinceFill({ s, c, t }: Tally): { stance: Stance | 'none'; strength: number } {
  const n = s + c + t;
  if (n < 30) return { stance: 'none', strength: 0 };
  const arr = ([['s', s], ['c', c], ['t', t]] as [Stance, number][]).sort((a, b) => b[1] - a[1]);
  return { stance: arr[0][0], strength: (arr[0][1] - arr[1][1]) / n };
}

/** Spek §5: 100 dukungan dari ≥ 5 provinsi berbeda. */
export function usulanReady({ support, provinces }: { support: number; provinces: string[] }): boolean {
  return support >= 100 && new Set(provinces).size >= 5;
}

/** Spek §6a: alasan sikap minimal 20 karakter. */
export function reasonValid(text: string): boolean {
  return text.trim().length >= 20;
}
