import type { ScreenId, Sidang } from '../domain/types';

export const STAGE_LABEL: Record<Sidang['stage'], string> = {
  dengar: 'Tahap 1/3 · Dengar pendapat', rumusan: 'Tahap 2/3 · Rumusan', putusan: 'Tahap 3/3 · Putusan', selesai: 'Selesai · risalah dikirim',
};
export const stageScreen = (s: Sidang): ScreenId => (s.stage === 'selesai' ? 'jejak-detail' : (`sidang-${s.stage}` as ScreenId));
export const stageParams = (s: Sidang): Record<string, string> => (s.stage === 'selesai' ? { rid: `r${s.id.slice(1)}` } : { sid: s.id });
export const initial = (name: string): string => (name.replace(/^Dr\. /, '')[0] || '?').toUpperCase();
