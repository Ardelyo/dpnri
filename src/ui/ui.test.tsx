import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ProvMap } from './ProvMap';
import { Hall } from './Hall';
import { StanceBar } from './StanceBar';
import App from '../App';
import { resetApp } from '../store/app';
import { suaraSidang } from '../data/demo';

beforeEach(() => resetApp());

describe('primitif UI', () => {
  it('ProvMap: 38 provinsi, pola netral, klik memanggil onProv', () => {
    const onProv = vi.fn();
    const { container } = render(<ProvMap suara={suaraSidang('s21')} onProv={onProv} />);
    expect(container.querySelectorAll('use.pv')).toHaveLength(38);
    expect(container.querySelectorAll('pattern')).toHaveLength(1);
    expect(container.querySelectorAll('use.pv.none').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: /^Aceh/ }));
    expect(onProv).toHaveBeenCalledWith('Aceh');
  });

  it('Hall: 38 kursi', () => {
    const { container } = render(<Hall suara={suaraSidang('s21')} onProv={() => {}} />);
    expect(container.querySelectorAll('circle.seat')).toHaveLength(38);
  });

  it('StanceBar: label aksesibel berisi ketiga persen', () => {
    render(<StanceBar tally={{ s: 62, c: 20, t: 18 }} />);
    expect(screen.getByRole('img', { name: 'Setuju 62%, dengan catatan 20%, tolak 18%' })).toBeInTheDocument();
  });

  it('cangkang: lencana bukan lembaga negara, 5 tab, catatan kaki', () => {
    render(<App />);
    expect(screen.getByText('Bukan lembaga negara')).toBeInTheDocument();
    const tabs = screen.getByRole('navigation', { name: 'Menu utama' }).querySelectorAll('button');
    expect([...tabs].map(t => t.textContent)).toEqual(['Peta', 'Sidang', 'Usulan', 'Jejak', 'Aku']);
    expect(screen.getByText(/Data contoh · fiktif · DPN bukan lembaga negara/)).toBeInTheDocument();
  });
});
