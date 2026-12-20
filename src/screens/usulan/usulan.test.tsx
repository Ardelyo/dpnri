import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';
import { resetApp } from '../../store/app';
import { S, goTo, loginAs } from '../../test/helpers';

beforeEach(() => resetApp());
const row = (text: RegExp) => screen.getByText(text).closest('li') as HTMLElement;

describe('Usulan', () => {
  it('dukung u1 (99, 5 provinsi) → "Menunggu cek admin"', async () => {
    render(<App />);
    loginAs();
    goTo('usulan-list');
    await userEvent.click(within(row(/makan siang gratis/)).getByRole('button', { name: /Dukung/ }));
    expect(within(row(/makan siang gratis/)).getByText('Menunggu cek admin')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Menunggu cek admin');
  });

  it('dukung u2 → di bawah ambang provinsi, petunjuk "baru dari 3 provinsi"', async () => {
    render(<App />);
    loginAs();
    goTo('usulan-list');
    await userEvent.click(within(row(/pekerja lepas aplikasi/)).getByRole('button', { name: /Dukung/ }));
    const r = row(/pekerja lepas aplikasi/);
    expect(within(r).queryByText('Menunggu cek admin')).toBeNull();
    expect(within(r).getByText(/baru dari 3 provinsi/)).toBeInTheDocument();
    expect(within(r).getByRole('button', { name: /Didukung/ })).toHaveAttribute('aria-pressed', 'true');
  });

  it('tulis usulan: validasi "?" dan 15 karakter; usulan baru paling atas dan di Aku', async () => {
    render(<App />);
    loginAs();
    goTo('usulan-list');
    await userEvent.click(screen.getByRole('button', { name: /Tulis usulan/ }));
    const kirim = screen.getByRole('button', { name: 'Kirim usulan' });
    await userEvent.selectOptions(screen.getByLabelText(/Bidang/), 'Komisi X (pendidikan)');
    await userEvent.type(screen.getByLabelText('Pertanyaan'), 'Haruskah ada?');
    expect(kirim).toBeDisabled();
    await userEvent.clear(screen.getByLabelText('Pertanyaan'));
    await userEvent.type(screen.getByLabelText('Pertanyaan'), 'Haruskah kantin sekolah bebas plastik sekali pakai');
    expect(screen.getByText('Akhiri dengan tanda tanya (?).')).toBeInTheDocument();
    expect(kirim).toBeDisabled();
    await userEvent.type(screen.getByLabelText('Pertanyaan'), '?');
    expect(kirim).toBeEnabled();
    await userEvent.click(kirim);
    expect(S().cur).toBe('usulan-list');
    const first = screen.getAllByRole('listitem')[0];
    expect(first).toHaveTextContent('Haruskah kantin sekolah bebas plastik sekali pakai?');
    expect(first).toHaveTextContent('Dari Kab. Bekasi · Komisi X');
    goTo('aku');
    expect(screen.getByText(/kantin sekolah bebas plastik/)).toBeInTheDocument();
  });
});

describe('Aku', () => {
  it('belum masuk → ajakan masuk', async () => {
    render(<App />);
    goTo('aku');
    expect(screen.getByText('Kamu belum masuk')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Masuk dengan nomor HP' }));
    expect(S().cur).toBe('masuk-hp');
  });

  it('profil: dapil, wakil, riwayat sikap; ubah domisili kembali ke Aku', async () => {
    render(<App />);
    loginAs();
    S().kirimSikap('s21', 's', 'Batas jelas bikin keluarga tenang.');
    goTo('aku');
    expect(screen.getByText('Jawa Barat VII')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Dr. Arman Wibisana/ })).toBeInTheDocument();
    expect(screen.getByText(/#21 · sikap/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Ubah domisili' }));
    expect(S().cur).toBe('masuk-domisili');
    expect(screen.getByLabelText('Provinsi')).toHaveValue('Jawa Barat');
    await userEvent.selectOptions(screen.getByLabelText('Provinsi'), 'Bali');
    await userEvent.selectOptions(screen.getByLabelText('Kabupaten / kota'), 'Kota contoh di Bali');
    await userEvent.click(screen.getByRole('button', { name: 'Lanjut' }));
    expect(screen.getByLabelText('Nama tampilan')).toHaveValue('Rara');
    await userEvent.click(screen.getByRole('button', { name: /Selesai/ }));
    expect(S().cur).toBe('aku');
    expect(S().auth?.prov).toBe('Bali');
  });

  it('Keluar → state bersih dan toast', async () => {
    render(<App />);
    loginAs();
    goTo('aku');
    await userEvent.click(screen.getByRole('button', { name: 'Keluar' }));
    expect(S().auth).toBeNull();
    expect(S().cur).toBe('peta');
    expect(screen.getByRole('status')).toHaveTextContent('Kamu sudah keluar.');
  });
});
