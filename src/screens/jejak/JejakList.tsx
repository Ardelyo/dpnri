import { useState } from 'react';
import { DEMO, judulRisalah } from '../../data/demo';
import { useApp } from '../../store/app';
import { SLBL, VLBL, daysLine } from './labels';

type F = 'semua' | 'belum' | 'dijawab';
const FILTERS: [F, string][] = [['semua', 'Semua'], ['belum', 'Belum dijawab'], ['dijawab', 'Dijawab']];

export function JejakList() {
  const go = useApp(s => s.go);
  const [f, setF] = useState<F>('semua');
  const list = DEMO.risalah.filter(r => f === 'semua' || (f === 'dijawab' ? r.status === 'dijawab' : r.status !== 'dijawab'));
  return (
    <>
      <h1 className="h1">Jejak aspirasi</h1>
      <p className="lede">Dalam konsep ini, setiap hasil sidang dikirim ke komisi DPR yang membidangi. Di sini kamu lihat sampai mana, dan siapa yang belum menjawab.</p>
      <div className="chips">
        {FILTERS.map(([k, l]) => <button key={k} className={`chip${f === k ? ' on' : ''}`} aria-pressed={f === k} onClick={() => setF(k)}>{l}</button>)}
      </div>
      <ul className="list">
        {list.map(r => (
          <li key={r.id}>
            <button className="item" onClick={() => go('jejak-detail', { rid: r.id })}>
              <span className="meta">{r.komisi} · {SLBL[r.status]}</span>
              <span className="item-t" style={{ display: 'block' }}>{judulRisalah(r)}</span>
              <span className="item-row"><span className="tag">{VLBL[r.hasil]}</span><b>{daysLine(r)}</b></span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
