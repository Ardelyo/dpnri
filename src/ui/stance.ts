import type { Stance } from '../domain/types';
export const STANCE_LABEL: Record<Stance | 'none', string> = {
  s: 'Setuju', c: 'Setuju dengan catatan', t: 'Tolak', none: 'Belum cukup suara',
};
export const pct = (a: number, n: number): number => (n ? Math.round((a * 100) / n) : 0);
export const num = (n: number): string => Number(n).toLocaleString('id-ID');
