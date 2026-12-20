import { describe, expect, it } from 'vitest';
import { DEMO, PROV, kabkotaOf, dapilOf, suaraSidang, wakilOf } from './demo';
import { MAP } from './mapPaths';

describe('data contoh', () => {
  it('38 provinsi, semuanya ada di peta', () => {
    expect(PROV).toHaveLength(38);
    const names = new Set(MAP.p.map(p => p.n));
    PROV.forEach(p => expect(names.has(p)).toBe(true));
  });
  it('sidang #21 punya provinsi di bawah 30 suara', () => {
    const v = suaraSidang('s21');
    expect(Object.values(v).some(x => x.s + x.c + x.t < 30)).toBe(true);
    expect(v['Bengkulu'].s + v['Bengkulu'].c + v['Bengkulu'].t).toBeLessThan(30);
  });
  it('provinsi tanpa data dapil tetap punya 2 wakil fiktif', () => {
    expect(wakilOf('x-Aceh')).toHaveLength(2);
    expect(wakilOf('x-Aceh')[0].nama).toMatch(/fiktif/);
    expect(dapilOf('Aceh', kabkotaOf('Aceh')[0])).toBe('x-Aceh');
    expect(dapilOf('Jawa Barat', 'Kab. Bekasi')).toBe('jabar7');
  });
  it('judul sidang #19 128 karakter (uji teks panjang)', () => {
    expect(DEMO.sidang.find(s => s.id === 's19')!.judul).toHaveLength(128);
  });
});
