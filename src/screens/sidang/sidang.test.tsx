import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';
import { resetApp, suaraOf } from '../../store/app';
import { S, goTo, loginAs } from '../../test/helpers';

beforeEach(() => resetApp());
const total = (sid: string, prov: string) => { const v = suaraOf(S(), sid)[prov]; return v.s + v.c + v.t; };

describe('Daftar sidang', () => {
  it('memisahkan Berjalan dan Selesai; sidang selesai membuka risalah', async () => {
    render(<App />);
    goTo('sidang-list');
    expect(screen.getByText('Berjalan')).toBeInTheDocument();
    expect(screen.getByText('Selesai')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /#18/ }));
    expect(S().cur).toBe('jejak-detail');
    expect(S().params).toEqual({ rid: 'r18' });
  });
});

describe('Dengar pendapat', () => {
  it('alasan 19 karakter → nonaktif, 20 → aktif; belum masuk → masuk → sikap tercatat', async () => {
    render(<App />);
    goTo('sidang-dengar', { sid: 's21' });
    await userEvent.click(screen.getByRole('radio', { name: /Setuju dengan catatan/ }));
    const area = screen.getByLabelText('Alasanmu');
    const kirim = screen.getByRole('button', { name: /kirim sikap/ });
    await userEvent.type(area, 'a'.repeat(19));
    expect(kirim).toBeDisabled();
    await userEvent.type(area, 'b');
    expect(kirim).toBeEnabled();
    await userEvent.click(kirim);
    expect(S().cur).toBe('masuk-hp');
    loginAs();
    expect(S().cur).toBe('sidang-dengar');
    await waitFor(() => expect(S().sikap.s21).toBeDefined());
    expect(S().sikap.s21).toEqual({ k: 'c', text: 'a'.repeat(19) + 'b' });
    expect(screen.getByText('Sikapmu tercatat')).toBeInTheDocument();
    expect(screen.getByText('Kamu')).toBeInTheDocument();
  });

  it('ubah sikap: tombol "Ubah sikap", total tidak dobel', async () => {
    render(<App />);
    loginAs();
    goTo('sidang-dengar', { sid: 's21' });
    const before = total('s21', 'Jawa Barat');
    await userEvent.click(screen.getByRole('radio', { name: /^Setuju$/ }));
    await userEvent.type(screen.getByLabelText('Alasanmu'), 'Batas jelas bikin keluarga tenang.');
    await userEvent.click(screen.getByRole('button', { name: /kirim sikap/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Ubah sikap' }));
    await userEvent.click(screen.getByRole('radio', { name: /Tolak/ }));
    await userEvent.click(screen.getByRole('button', { name: /kirim sikap/ }));
    expect(S().sikap.s21.k).toBe('t');
    expect(total('s21', 'Jawa Barat')).toBe(before + 1);
  });

  it('pendapat tersembunyi menampilkan alasannya; dukung dan lapor', async () => {
    render(<App />);
    loginAs();
    goTo('sidang-dengar', { sid: 's21' });
    expect(screen.getByText(/Disembunyikan moderator: menyerang orang/)).toBeInTheDocument();
    const rara = screen.getByText(/Kakakku berhenti kuliah/).closest('.op') as HTMLElement;
    await userEvent.click(within(rara).getByRole('button', { name: /Dukung · 412/ }));
    expect(within(rara).getByRole('button', { name: /Dukung · 413/ })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(within(rara).getByRole('button', { name: /Lapor/ }));
    expect(S().cur).toBe('sidang-lapor');
    const kirim = screen.getByRole('button', { name: 'Kirim laporan' });
    expect(kirim).toBeDisabled();
    await userEvent.click(screen.getByRole('radio', { name: /Spam atau iklan/ }));
    await userEvent.click(kirim);
    await waitFor(() => expect(S().cur).toBe('sidang-dengar'));
    expect(S().lapor_).toContain('p1');
    expect(screen.getByRole('status')).toHaveTextContent('Laporan terkirim');
  });

  it('tahap sudah lewat: tombol nonaktif "Tahap ini sudah ditutup"', () => {
    render(<App />);
    loginAs();
    goTo('sidang-dengar', { sid: 's19' });
    expect(screen.getByRole('button', { name: /Tahap ini sudah ditutup/ })).toBeDisabled();
    expect(screen.queryByLabelText('Alasanmu')).toBeNull();
  });
});

describe('Rumusan', () => {
  it('nilai 4 butir → ringkasan memuat "Titik temu"', async () => {
    render(<App />);
    loginAs();
    goTo('sidang-rumusan', { sid: 's20' });
    for (let i = 0; i < 4; i++) {
      await userEvent.click(screen.getByRole('radio', { name: /^Setuju$/ }));
      expect(screen.getByText(/Dukungan butir ini/)).toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: /Butir berikutnya|Lihat ringkasan/ }));
    }
    expect(screen.getByText('Ringkasan rumusan')).toBeInTheDocument();
    expect(screen.getAllByText('Titik temu').length).toBeGreaterThan(0);
    expect(screen.getAllByText(/nilaimu: Setuju/)).toHaveLength(4);
  });
});

describe('Putusan', () => {
  it('s19: kirim suara → Gauge dan verdict "Mufakat"', async () => {
    render(<App />);
    loginAs();
    goTo('sidang-putusan', { sid: 's19' });
    expect(screen.getByText('2/3')).toBeInTheDocument();
    const kirim = screen.getByRole('button', { name: 'Kirim suara' });
    expect(kirim).toBeDisabled();
    await userEvent.click(screen.getByRole('radio', { name: /^Setuju$/ }));
    await userEvent.click(kirim);
    expect(S().putusan.s19).toBe('s');
    expect(screen.getByText(/^Mufakat/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ubah suara' })).toBeDisabled();
  });

  it('sidang bukan tahap putusan: tertutup', () => {
    render(<App />);
    goTo('sidang-putusan', { sid: 's20' });
    expect(screen.getByRole('button', { name: /Tahap ini sudah ditutup/ })).toBeDisabled();
  });
});
