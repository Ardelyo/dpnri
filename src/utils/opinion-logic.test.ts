import { describe, expect, it } from 'vitest';
import type { Opinion, Session } from '../types';
import {
  buildProvinceVotes,
  convertSampleToOpinion,
  createNewOpinion,
  getLatestOpinionForProvince,
  getVoteColor,
} from './opinion-logic';

const op = (id: string, provinsi: string, vote: Opinion['vote']): Opinion => ({
  id, sessionId: 's', provinsi, vote, text: 'x', createdAt: '2026-01-01T00:00:00Z', nomorDokumen: id,
});

describe('buildProvinceVotes', () => {
  it('menandai provinsi tanpa suara sebagai none', () => {
    expect(buildProvinceVotes([])['Aceh']).toBe('none');
  });
  it('mengambil suara terbanyak', () => {
    const r = buildProvinceVotes([op('1', 'Aceh', 'tolak'), op('2', 'Aceh', 'tolak'), op('3', 'Aceh', 'setuju')]);
    expect(r['Aceh']).toBe('tolak');
  });
  it('seri memihak setuju (perilaku saat ini)', () => {
    const r = buildProvinceVotes([op('1', 'Aceh', 'tolak'), op('2', 'Aceh', 'setuju')]);
    expect(r['Aceh']).toBe('setuju');
  });
});

describe('getLatestOpinionForProvince', () => {
  it('mengembalikan opini terakhir atau null', () => {
    const list = [op('1', 'Bali', 'setuju'), op('2', 'Bali', 'tolak')];
    expect(getLatestOpinionForProvince(list, 'Bali')?.id).toBe('2');
    expect(getLatestOpinionForProvince(list, 'Aceh')).toBeNull();
  });
});

describe('convertSampleToOpinion', () => {
  it('membuat nomor dokumen 8 digit', () => {
    const o = convertSampleToOpinion(
      { id: 'op001', text: 't', provinsi: 'Aceh', vote: 'setuju', createdAt: '2026-01-01T00:00:00Z' }, 0);
    expect(o.nomorDokumen).toBe('DPN/SID/014/2026/00000001');
  });
});

describe('createNewOpinion', () => {
  it('memakai nomor sidang aktif dan urutan berikutnya', () => {
    const session = { id: 'sid-9', nomor: '009' } as Session;
    const o = createNewOpinion({ opinions: [op('1', 'Aceh', 'setuju')], activeSession: session },
      { provinsi: 'Bali', vote: 'tolak', text: 'halo' });
    expect(o.id).toBe('op002');
    expect(o.sessionId).toBe('sid-9');
    expect(o.nomorDokumen).toBe('DPN/SID/009/2026/00000002');
  });
});

describe('getVoteColor', () => {
  it('memetakan warna per suara', () => {
    expect(getVoteColor('setuju')).toBe('#27AE60');
    expect(getVoteColor('tolak')).toBe('#C0392B');
  });
});
