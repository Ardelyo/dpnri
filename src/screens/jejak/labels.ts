import type { Risalah, RisalahStatus, Verdict } from '../../domain/types';
export const SLBL: Record<RisalahStatus, string> = { dikirim: 'Dikirim, menunggu diterima', diterima: 'Diterima komisi', belum: 'Diterima, belum dijawab', dijawab: 'Dijawab' };
export const VLBL: Record<Verdict, string> = { kuat: 'Mufakat kuat', mufakat: 'Mufakat', belum: 'Belum mufakat' };
export const daysLine = (r: Risalah): string => (r.status === 'dijawab' ? 'Sudah dijawab' : `${r.hariBelum ?? 0} hari belum dijawab`);
