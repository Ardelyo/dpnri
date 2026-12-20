import { beforeEach, describe, expect, it } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { resetApp, suaraOf } from '../store/app';
import { S, goTo, loginAs } from './helpers';

beforeEach(() => resetApp());

describe('butir minor', () => {
  it('OTP: tempel ke kotak yang sudah berisi tetap mengambil 6 digit terakhir', async () => {
    render(<App />);
    act(() => { S().requireLogin(); S().setLogin({ phone: '081234567890' }); S().go('masuk-otp'); });
    const box = () => screen.getAllByRole('textbox', { name: /Digit/ }) as HTMLInputElement[];
    await userEvent.type(box()[0], '4');
    await userEvent.click(box()[0]);
    await userEvent.paste('4482913');
    expect(box().map(b => b.value).join('')).toBe('482913');
  });

  it('putusan: total di header sama dengan "dari N suara" di gauge', async () => {
    render(<App />);
    loginAs();
    goTo('sidang-putusan', { sid: 's19' });
    await userEvent.click(screen.getByRole('radio', { name: /^Setuju$/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Kirim suara' }));
    const head = screen.getByText(/· [\d.]+ suara$/).textContent!.match(/([\d.]+) suara$/)![1];
    const gauge = screen.getByText(/dari ([\d.]+) suara\./).textContent!.match(/dari ([\d.]+) suara/)![1];
    expect(head).toBe(gauge);
  });

  it('draf alasan bertahan bila warga batal masuk lalu kembali ke sidang', async () => {
    render(<App />);
    goTo('sidang-list');
    goTo('sidang-dengar', { sid: 's21' });
    await userEvent.click(screen.getByRole('radio', { name: /^Tolak$/ }));
    await userEvent.type(screen.getByLabelText('Alasanmu'), 'Alasan panjang yang sudah saya tulis.');
    await userEvent.click(screen.getByRole('button', { name: /kirim sikap/ }));
    expect(S().cur).toBe('masuk-hp');
    act(() => { S().back(); });
    await waitFor(() => expect(S().cur).toBe('sidang-dengar'));
    expect(screen.getByLabelText('Alasanmu')).toHaveValue('Alasan panjang yang sudah saya tulis.');
    expect(screen.getByRole('radio', { name: /^Tolak$/ })).toHaveAttribute('aria-checked', 'true');
  });

  it('radiogroup: tombol panah memindah pilihan, hanya satu tab stop', async () => {
    render(<App />);
    goTo('sidang-dengar', { sid: 's21' });
    const radios = screen.getAllByRole('radio');
    expect(radios.filter(r => r.tabIndex === 0)).toHaveLength(1);
    radios[0].focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(radios[1]).toHaveAttribute('aria-checked', 'true');
    expect(document.activeElement).toBe(radios[1]);
  });

  it('peta/kursi: label memuat sikap, provinsi sendiri bertanda aria-current', () => {
    render(<App />);
    loginAs();
    goTo('peta');
    const seat = screen.getByRole('button', { name: /^Jawa Barat/ });
    expect(seat).toHaveAttribute('aria-current', 'true');
    expect(seat.getAttribute('aria-label')).toMatch(/Jawa Barat · (Setuju|Setuju dengan catatan|Tolak|Belum cukup suara)/);
  });

  it('teks tidak menyatakan konsep demo sebagai fakta', () => {
    render(<App />);
    goTo('sidang-list');
    expect(screen.getByText(/Hasilnya akan dikirim ke DPR/)).toBeInTheDocument();
    goTo('jejak-list');
    expect(screen.getByText(/Dalam konsep ini, setiap hasil sidang dikirim/)).toBeInTheDocument();
    expect(suaraOf(S(), 's21')).toBeTruthy();
  });
});
