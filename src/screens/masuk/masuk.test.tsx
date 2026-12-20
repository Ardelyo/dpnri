import { beforeEach, describe, expect, it } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';
import { resetApp } from '../../store/app';
import { S, goTo } from '../../test/helpers';

beforeEach(() => resetApp());

const digits = () => screen.getAllByRole('textbox', { name: /Digit/ }) as HTMLInputElement[];

async function toOtp() {
  render(<App />);
  goTo('aku');
  act(() => { S().requireLogin(); });
  expect(S().cur).toBe('masuk-hp');
  const send = screen.getByRole('button', { name: 'Kirim kode lewat SMS' });
  await userEvent.type(screen.getByLabelText('Nomor HP'), '08123');
  expect(send).toBeDisabled();
  await userEvent.type(screen.getByLabelText('Nomor HP'), '4567890');
  expect(send).toBeEnabled();
  await userEvent.click(send);
  expect(S().cur).toBe('masuk-otp');
}

describe('Masuk', () => {
  it('kode salah ditolak; kode benar lanjut ke domisili', async () => {
    await toOtp();
    const box = digits();
    expect(box).toHaveLength(6);
    expect(box[0]).toHaveAttribute('autocomplete', 'one-time-code');
    expect(box[0]).toHaveAttribute('inputmode', 'numeric');
    await userEvent.click(box[0]);
    await userEvent.keyboard('111111');
    await userEvent.click(screen.getByRole('button', { name: 'Verifikasi' }));
    expect(screen.getByText(/Kode salah/)).toBeInTheDocument();
    expect(S().cur).toBe('masuk-otp');
  });

  it('RF4: tempel 6 digit mengisi semua kotak; Backspace di kotak kosong mundur', async () => {
    await toOtp();
    await userEvent.click(digits()[0]);
    await userEvent.paste('482913');
    expect(digits().map(d => d.value).join('')).toBe('482913');
    expect(screen.getByRole('button', { name: 'Verifikasi' })).toBeEnabled();
    await userEvent.click(digits()[2]);
    await userEvent.keyboard('{Backspace}');
    expect(digits()[2].value).toBe('');
    await userEvent.keyboard('{Backspace}');
    expect(document.activeElement).toBe(digits()[1]);
    await userEvent.keyboard('8');
    await userEvent.click(digits()[2]);
    await userEvent.keyboard('2');
    await userEvent.click(screen.getByRole('button', { name: 'Verifikasi' }));
    expect(S().cur).toBe('masuk-domisili');
  });

  it('domisili → dapil & wakil, provinsi tanpa data → 2 wakil fiktif, nama wajib', async () => {
    await toOtp();
    await userEvent.click(digits()[0]);
    await userEvent.paste('482913');
    await userEvent.click(screen.getByRole('button', { name: 'Verifikasi' }));
    const lanjut = screen.getByRole('button', { name: 'Lanjut' });
    expect(lanjut).toBeDisabled();
    await userEvent.selectOptions(screen.getByLabelText('Provinsi'), 'Aceh');
    await userEvent.selectOptions(screen.getByLabelText('Kabupaten / kota'), 'Kota contoh di Aceh');
    expect(screen.getAllByText(/\(fiktif\)/)).toHaveLength(2);
    await userEvent.selectOptions(screen.getByLabelText('Provinsi'), 'Jawa Barat');
    await userEvent.selectOptions(screen.getByLabelText('Kabupaten / kota'), 'Kab. Bekasi');
    expect(screen.getByText('Jawa Barat VII')).toBeInTheDocument();
    expect(screen.getByText('Dr. Arman Wibisana')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Lanjut' }));
    const selesai = screen.getByRole('button', { name: /Selesai/ });
    expect(selesai).toBeDisabled();
    await userEvent.type(screen.getByLabelText('Nama tampilan'), 'Rara');
    await userEvent.click(selesai);
    expect(S().auth).toMatchObject({ name: 'Rara', prov: 'Jawa Barat', kab: 'Kab. Bekasi', dapil: 'jabar7' });
    expect(S().cur).toBe('aku');
  });
});
