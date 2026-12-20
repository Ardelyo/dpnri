import { describe, expect, it } from 'vitest';
import { commonGround, provinceFill, reasonValid, usulanReady, verdict } from './rules';

describe('aturan main DPN', () => {
  it('verdict: mufakat 2/3, kuat 80%', () => {
    expect(verdict({ s: 50, c: 17, t: 33 })).toBe('mufakat');
    expect(verdict({ s: 60, c: 20, t: 20 })).toBe('kuat');
    expect(verdict({ s: 40, c: 26, t: 34 })).toBe('belum');
    expect(verdict({ s: 0, c: 0, t: 0 })).toBe('belum');
  });
  it('titik temu butuh 60% di kedua kubu', () => {
    expect(commonGround({ proS: 60, proT: 60 })).toBe(true);
    expect(commonGround({ proS: 90, proT: 59 })).toBe(false);
  });
  it('provinsi < 30 suara netral', () => {
    expect(provinceFill({ s: 10, c: 10, t: 9 })).toEqual({ stance: 'none', strength: 0 });
    expect(provinceFill({ s: 60, c: 30, t: 10 }).stance).toBe('s');
  });
  it('usulan: 100 dukungan dari 5 provinsi berbeda', () => {
    expect(usulanReady({ support: 100, provinces: ['A', 'B', 'C', 'D', 'E'] })).toBe(true);
    expect(usulanReady({ support: 150, provinces: ['A', 'A', 'B', 'C', 'D'] })).toBe(false);
  });
  it('alasan minimal 20 karakter', () => {
    expect(reasonValid('   pendek   ')).toBe(false);
    expect(reasonValid('x'.repeat(20))).toBe(true);
  });
});
