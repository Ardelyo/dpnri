import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { Hall } from '../ui/Hall';
import App from '../App';
import { STORAGE_KEY, bindHistory, resetApp, useApp } from '../store/app';
import { suaraSidang } from '../data/demo';
import { S, loginAs } from './helpers';

const tick = () => act(() => new Promise(r => setTimeout(r, 30)));

describe('perbaikan review', () => {
  beforeEach(() => resetApp());

  it('Hall punya pola bergaris sendiri untuk kursi < 30 suara', () => {
    const { container } = render(<Hall suara={suaraSidang('s21')} />);
    expect(container.querySelectorAll('circle.seat.none').length).toBeGreaterThan(0);
    expect(container.querySelector('pattern#hatch')).not.toBeNull();
  });

  it('data tersimpan berbentuk salah tidak membuat aplikasi putih', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ state: { sikap: null, auth: { phone: 'x' }, tagihan: 'oops', dukungU: 5 }, version: useApp.persist.getOptions().version ?? 0 }));
    await useApp.persist.rehydrate();
    expect(S().auth).toBeNull();
    expect(S().sikap).toEqual({});
    expect(S().tagihan).toEqual([]);
    expect(S().dukungU).toEqual([]);
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  });
});

describe('riwayat browser sejajar dengan tumpukan aplikasi', () => {
  let off: () => void;
  beforeEach(() => { resetApp(); off = bindHistory(); });
  afterEach(() => off());
  const aligned = () => expect(history.state?.i).toBe(S().stack.length);

  it('pindah tab antar-akar tidak menambah riwayat', async () => {
    const before = history.length;
    act(() => { S().go('sidang-list'); S().go('usulan-list'); S().go('aku'); S().go('peta'); });
    await tick();
    expect(history.length).toBe(before);
    aligned();
  });

  it('setelah masuk, layar-layar masuk dibuang dari riwayat dan aksi tetap terkirim', async () => {
    act(() => { S().go('sidang-list'); S().go('sidang-dengar', { sid: 's21' }); });
    act(() => { S().kirimSikap('s21', 's', 'Batas jelas bikin keluarga tenang.'); });
    loginAs();
    await tick();
    expect(S().cur).toBe('sidang-dengar');
    expect(S().sikap.s21?.k).toBe('s');
    aligned();
    act(() => { history.back(); });
    await tick();
    expect(S().cur).toBe('sidang-list');
    aligned();
  });

  it('tagih yang diulang setelah masuk tetap membuka kartu, riwayat sejajar', async () => {
    act(() => { S().go('jejak-list'); S().go('jejak-detail', { rid: 'r18' }); S().tagih('r18', 'w1'); });
    loginAs();
    await tick();
    expect(S().cur).toBe('tagih-kartu');
    aligned();
  });

  it('tombol Kembali di aplikasi ikut memundurkan riwayat browser', async () => {
    act(() => { S().go('sidang-list'); S().go('sidang-dengar', { sid: 's21' }); S().go('sidang-lapor', { pid: 'p1', sid: 's21' }); });
    await tick();
    act(() => { S().back(); });
    await tick();
    expect(S().cur).toBe('sidang-dengar');
    aligned();
  });
});
