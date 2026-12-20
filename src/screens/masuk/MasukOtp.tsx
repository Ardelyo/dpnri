import { useRef, useState } from 'react';
import type { ClipboardEvent, KeyboardEvent } from 'react';
import { DEMO } from '../../data/demo';
import { useApp } from '../../store/app';
import { Steps } from './Steps';

export function MasukOtp() {
  const { login, setLogin, verifyOtp, back } = useApp();
  const [cells, setCells] = useState<string[]>(() => Array.from({ length: 6 }, (_, i) => login.otp[i] ?? ''));
  const [bad, setBad] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const commit = (next: string[], focus?: number) => {
    setCells(next); setBad(false);
    setLogin({ otp: next.join('') });
    if (focus !== undefined) refs.current[Math.min(5, focus)]?.focus();
  };
  const fill = (from: number, digits: string) => {
    const next = [...cells];
    digits.split('').forEach((d, k) => { if (from + k < 6) next[from + k] = d; });
    commit(next, from + digits.length);
  };
  const onChange = (i: number, raw: string) => {
    const d = raw.replace(/\D/g, '');
    if (d.length >= 6) return fill(0, d.slice(-6)); // isi otomatis dari SMS
    const next = [...cells]; next[i] = d.slice(-1);
    commit(next, d ? i + 1 : undefined);
  };
  const onPaste = (i: number, e: ClipboardEvent<HTMLInputElement>) => {
    const d = e.clipboardData.getData('text').replace(/\D/g, '');
    if (!d) return;
    e.preventDefault();
    fill(d.length >= 6 ? 0 : i, d.slice(-6));
  };
  const onKey = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !cells[i] && i > 0) { e.preventDefault(); refs.current[i - 1]?.focus(); }
  };
  const full = cells.every(Boolean);

  return (
    <>
      <Steps at={2} />
      <h1 className="h1">Masukkan kode</h1>
      <p className="lede">Kode 6 angka dikirim ke {(login.phone || '0812').slice(0, 4)}••••. <b>Demo: kodenya {DEMO.otp}.</b></p>
      <div className="otp field">
        {cells.map((c, i) => (
          <input key={i} ref={el => { refs.current[i] = el; }} type="text" inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'}
            aria-label={`Digit ${i + 1}`} value={c} onFocus={e => e.target.select()} onChange={e => onChange(i, e.target.value)}
            onPaste={e => onPaste(i, e)} onKeyDown={e => onKey(i, e)} />
        ))}
      </div>
      <p className={`hint${bad ? ' bad' : ''}`} role={bad ? 'alert' : undefined}>
        {bad ? `Kode salah. Coba lagi (demo: ${DEMO.otp}).` : 'Belum menerima? Kirim ulang dalam 30 detik.'}
      </p>
      <div className="btns">
        <button className="btn" disabled={!full} onClick={() => { if (!verifyOtp()) setBad(true); }}>Verifikasi</button>
        <button className="btn ghost" onClick={back}>Ganti nomor</button>
      </div>
    </>
  );
}
