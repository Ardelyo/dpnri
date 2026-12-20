import { beforeEach, describe, expect, it } from 'vitest';
import { bindHistory, resetApp, suaraOf, tagihCount, useApp, STORAGE_KEY } from './app';
import { wakilById } from '../data/demo';

const S = () => useApp.getState();
const ALASAN = 'Batas jelas bikin keluarga bisa merencanakan biaya.';

function login(prov = 'Jawa Barat', kab = 'Kab. Bekasi') {
  S().setLogin({ phone: '081234567890' });
  S().setLogin({ otp: '482913' });
  expect(S().verifyOtp()).toBe(true);
  S().setLogin({ prov, kab, name: 'Rara' });
  S().finishLogin();
}
const total = (sid: string, prov: string) => { const v = suaraOf(S(), sid)[prov]; return v.s + v.c + v.t; };

beforeEach(() => resetApp());

describe('store DPN', () => {
  it('aksi sebelum masuk: ke masuk-hp, lalu kembali ke layar & aksi yang sama', () => {
    S().go('sidang-list');
    S().go('sidang-dengar', { sid: 's21' });
    S().kirimSikap('s21', 'c', ALASAN);
    expect(S().cur).toBe('masuk-hp');
    expect(S().sikap.s21).toBeUndefined();
    login();
    expect(S().cur).toBe('sidang-dengar');
    expect(S().params).toEqual({ sid: 's21' });
    expect(S().sikap.s21).toEqual({ k: 'c', text: ALASAN });
    expect(S().stack.map(x => x.id)).toEqual(['sidang-list']);
  });

  it('mengubah sikap tidak menghitung dua kali', () => {
    login();
    const before = total('s21', 'Jawa Barat');
    S().kirimSikap('s21', 's', ALASAN);
    S().kirimSikap('s21', 't', ALASAN);
    expect(total('s21', 'Jawa Barat')).toBe(before + 1);
    expect(suaraOf(S(), 's21')['Jawa Barat'].t).toBeGreaterThan(0);
  });

  it('tagih dua kali dihitung sekali, dan dihitung per orang', () => {
    login();
    const w1 = wakilById('w1')!;
    expect(S().tagih('r18', 'w1')).toBe(true);
    expect(S().cur).toBe('tagih-kartu');
    expect(S().tagih('r18', 'w1')).toBe(false);
    expect(tagihCount(S(), w1)).toBe(w1.tagih + 1);
    S().tagih('r16', 'w1');
    expect(tagihCount(S(), w1)).toBe(w1.tagih + 1);
  });

  it('tidak bisa menagih wakil di luar dapilmu', () => {
    login();
    expect(S().tagih('r18', 'w3')).toBe(false);
    expect(S().tagihan).toEqual([]);
  });

  it('keluar membersihkan semua data warga', () => {
    login();
    S().kirimSikap('s21', 's', ALASAN);
    S().tagih('r18', 'w1');
    S().dukungUsulan('u3');
    S().kirimPutusan('s19', 's');
    S().logout();
    const st = S();
    expect(st.auth).toBeNull();
    expect(st.sikap).toEqual({});
    expect(st.tagihan).toEqual([]);
    expect(st.dukungU).toEqual([]);
    expect(st.putusan).toEqual({});
    expect(st.login).toEqual({ phone: '', otp: '', prov: '', kab: '', name: '' });
    expect(st.cur).toBe('peta');
  });

  it('RF3: masuk dibatalkan lalu masuk lewat jalur lain tidak mengirim aksi lama', () => {
    S().go('sidang-dengar', { sid: 's21' });
    S().kirimSikap('s21', 's', ALASAN);
    expect(S().cur).toBe('masuk-hp');
    S().go('aku');
    expect(S().next).toBeNull();
    S().go('masuk-hp');
    login();
    expect(S().sikap).toEqual({});
  });

  it('RF2: muat ulang memulihkan login dan sikap tanpa berlipat', async () => {
    login();
    S().kirimSikap('s21', 's', ALASAN);
    const before = total('s21', 'Jawa Barat');
    const raw = localStorage.getItem(STORAGE_KEY);
    expect(raw).toBeTruthy();
    resetApp();
    localStorage.setItem(STORAGE_KEY, raw!);
    await useApp.persist.rehydrate();
    expect(S().auth?.prov).toBe('Jawa Barat');
    expect(S().sikap.s21.k).toBe('s');
    expect(total('s21', 'Jawa Barat')).toBe(before);
  });

  it('RF1: tombol kembali browser kembali satu layar', () => {
    const off = bindHistory();
    S().go('sidang-list');
    S().go('sidang-dengar', { sid: 's21' });
    window.dispatchEvent(new PopStateEvent('popstate'));
    expect(S().cur).toBe('sidang-list');
    off();
  });

  it('ubah domisili kembali ke layar asal dengan provinsi baru', () => {
    login();
    S().go('peta-prov', { prov: 'Bali', sid: 's21' });
    S().ubahDomisili('Bali');
    expect(S().cur).toBe('masuk-domisili');
    expect(S().login.prov).toBe('Bali');
    S().setLogin({ kab: 'Kota contoh di Bali' });
    S().finishLogin();
    expect(S().cur).toBe('peta-prov');
    expect(S().auth?.prov).toBe('Bali');
    expect(S().auth?.dapil).toBe('x-Bali');
  });
});
