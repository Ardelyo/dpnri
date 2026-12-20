import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';
import { resetApp } from '../../store/app';
import { S, goTo, loginAs } from '../../test/helpers';

beforeEach(() => resetApp());

describe('Jejak', () => {
  it('filter semua / belum / dijawab', async () => {
    render(<App />);
    goTo('jejak-list');
    const items = () => screen.getAllByRole('listitem').length;
    expect(items()).toBe(4);
    await userEvent.click(screen.getByRole('button', { name: 'Belum dijawab' }));
    expect(items()).toBe(3);
    await userEvent.click(screen.getByRole('button', { name: 'Dijawab' }));
    expect(items()).toBe(1);
    expect(screen.getByText(/penahanan ijazah/)).toBeInTheDocument();
  });

  it('r18: angka jujur; belum masuk → masuk → kembali dengan tombol Tagih; tagih → kartu, hitungan naik sekali', async () => {
    render(<App />);
    goTo('jejak-detail', { rid: 'r18' });
    expect(screen.getByText('10.500 warga dengan nomor terverifikasi dari 38 provinsi')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Masuk dan lihat wakilku' }));
    expect(S().cur).toBe('masuk-hp');
    loginAs();
    expect(S().cur).toBe('jejak-detail');
    expect(S().params).toEqual({ rid: 'r18' });
    const arman = screen.getByText('Dr. Arman Wibisana').closest('.op') as HTMLElement;
    expect(within(arman).getByText(/1\.284 warga menagih/)).toBeInTheDocument();
    await userEvent.click(within(arman).getByRole('button', { name: 'Tagih wakilku' }));
    expect(S().cur).toBe('tagih-kartu');
    expect(screen.getByText(/1\.285 warga sudah menagih/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Story 9:16' }));
    expect(document.querySelector('.card-share.story')).not.toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Kembali ke risalah' }));
    expect(S().cur).toBe('jejak-detail');
    const again = screen.getByText('Dr. Arman Wibisana').closest('.op') as HTMLElement;
    expect(within(again).getByRole('button', { name: 'Sudah kamu tagih · lihat kartu' })).toBeInTheDocument();
    expect(within(again).getByText(/1\.285 warga menagih/)).toBeInTheDocument();
    await userEvent.click(within(again).getByRole('button', { name: /Dr. Arman Wibisana/ }));
    expect(S().cur).toBe('wakil-detail');
    expect(screen.getByText('1.285')).toBeInTheDocument();
  });

  it('r17: "Sudah dijawab komisi" dan isi jawaban', () => {
    render(<App />);
    loginAs();
    goTo('jejak-detail', { rid: 'r17' });
    expect(screen.getAllByText('Sudah dijawab komisi').length).toBeGreaterThan(0);
    expect(screen.getByText(/Jawaban Komisi IX/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Tagih wakilku' })).toBeNull();
  });
});
