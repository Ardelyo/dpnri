import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';
import { resetApp } from '../../store/app';
import { S, goTo, loginAs } from '../../test/helpers';

beforeEach(() => resetApp());

describe('Peta', () => {
  it('dibuka sebagai 38 kursi, bisa diganti ke peta', async () => {
    const { container } = render(<App />);
    expect(screen.getByRole('button', { name: '38 kursi' })).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelectorAll('circle.seat')).toHaveLength(38);
    await userEvent.click(screen.getByRole('button', { name: 'Peta' , pressed: false }));
    expect(container.querySelectorAll('use.pv')).toHaveLength(38);
  });

  it('chip sidang mengganti judul; kutipan maksimal 3; tombol masuk ke sidang', async () => {
    const { container } = render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Biaya kuliah (UKT)');
    expect(container.querySelectorAll('.qlist li').length).toBeLessThanOrEqual(3);
    await userEvent.click(screen.getByRole('button', { name: /#20 Magang/ }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Magang wajib dibayar');
    await userEvent.click(screen.getByRole('button', { name: /#21 Biaya/ }));
    await userEvent.click(screen.getByRole('button', { name: /Masuk ke sidang #21/ }));
    expect(S().cur).toBe('sidang-dengar');
    expect(S().params).toEqual({ sid: 's21' });
  });
});

describe('Rincian provinsi', () => {
  it('provinsi < 30 suara: "Belum cukup suara", tanpa persen', () => {
    render(<App />);
    goTo('peta-prov', { prov: 'Bengkulu', sid: 's21' });
    const d = screen.getByRole('dialog', { name: /Bengkulu/ });
    expect(within(d).getByText('Belum cukup suara')).toBeInTheDocument();
    expect(within(d).queryByText(/% setuju/)).toBeNull();
  });

  it('NTT: persen + peringkat; "Saya dari sini" → masuk → kembali dengan sid dari params', async () => {
    render(<App />);
    goTo('peta-prov', { prov: 'Nusa Tenggara Timur', sid: 's19' });
    const d = screen.getByRole('dialog', { name: /Nusa Tenggara Timur/ });
    expect(within(d).getByText(/peringkat setuju ke-/)).toBeInTheDocument();
    await userEvent.click(within(d).getByRole('button', { name: /Saya dari sini/ }));
    expect(S().cur).toBe('masuk-hp');
    loginAs('Nusa Tenggara Timur', 'Kota Kupang');
    expect(S().cur).toBe('peta-prov');
    expect(S().params).toEqual({ prov: 'Nusa Tenggara Timur', sid: 's19' });
    expect(screen.getByText('Ini provinsimu')).toBeInTheDocument();
  });
});
