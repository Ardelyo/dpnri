import { useState } from 'react';
import { useApp } from '../../store/app';
import { KOMISI } from './komisi';

export function UsulanTulis() {
  const { auth, tulisUsulan } = useApp();
  const [raw, setRaw] = useState('');
  const [k, setK] = useState('');
  const q = raw.trim(), okQ = q.length >= 15 && q.endsWith('?');
  const hint = q && !q.endsWith('?') ? 'Akhiri dengan tanda tanya (?).' : q.length < 15 ? 'Minimal 15 karakter, diakhiri tanda tanya.' : 'Sudah bisa dikirim.';
  return (
    <>
      <h1 className="h1">Tulis usulanmu</h1>
      <p className="lede">Tulis sebagai pertanyaan netral yang bisa dijawab setuju atau tolak. Hindari menyebut nama orang.</p>
      <div className="field">
        <label htmlFor="usulq">Pertanyaan</label>
        <textarea id="usulq" maxLength={160} placeholder="Haruskah …?" value={raw} onChange={e => setRaw(e.target.value)} />
      </div>
      <p className={`hint${q && !okQ ? ' bad' : ''}`} aria-live="polite">{hint}</p>
      <div className="field">
        <label htmlFor="usulk">Bidang (komisi DPR tujuan)</label>
        <select id="usulk" value={k} onChange={e => setK(e.target.value)}>
          <option value="">Pilih bidang…</option>
          {KOMISI.map(x => <option key={x} value={x}>{x}</option>)}
        </select>
      </div>
      <p className="kicker">Pratinjau</p>
      <div className="box">
        <span className="meta">Dari {auth?.kab || 'kotamu'} · {(k || 'Komisi …').split(' (')[0]}</span>
        <p className="item-t">{q || 'Pertanyaanmu tampil di sini'}</p>
        <span className="meta">0/100 dukungan · 0/5 provinsi</span>
      </div>
      <div className="btns">
        <button className="btn" disabled={!okQ || !k} onClick={() => tulisUsulan(q, k.split(' (')[0])}>Kirim usulan</button>
      </div>
    </>
  );
}
