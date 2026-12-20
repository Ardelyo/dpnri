import type { Risalah } from '../../domain/types';
import { DEMO, dapilName, judulRisalah, wakilById } from '../../data/demo';
import { tagihCount, useApp } from '../../store/app';
import { num } from '../../ui/stance';
import { initial } from '../common';
import { daysLine } from './labels';

export function WakilDetail() {
  const { params, tagihan, go } = useApp();
  const w = wakilById(params.wid) ?? DEMO.wakil[0];
  const roman = (k: string) => k.split(' ')[1];
  const open = DEMO.risalah.filter(r => r.status !== 'dijawab' && roman(r.komisi) === roman(w.komisi));
  const rest = DEMO.risalah.filter(r => r.status !== 'dijawab' && !open.includes(r));
  const row = (r: Risalah) => (
    <li key={r.id}>
      <button className="item" onClick={() => go('jejak-detail', { rid: r.id })}>
        <span className="meta">{r.komisi} · {daysLine(r)}</span>
        <span className="item-t" style={{ display: 'block' }}>{judulRisalah(r)}</span>
      </button>
    </li>
  );
  return (
    <>
      <div className="who">
        <span className="ava">{initial(w.nama)}</span>
        <span><span className="h2" style={{ display: 'block', margin: 0 }}>{w.nama}</span><span className="meta">{w.fraksi} · {w.komisi} · {dapilName(w.dapil)}</span></span>
      </div>
      <div className="box">
        <p className="verdict" style={{ margin: 0 }}>{num(tagihCount({ tagihan }, w))}</p>
        <p className="meta" style={{ margin: 0 }}>warga sudah menagih wakil ini</p>
      </div>
      {open.length > 0 && (<><p className="h2">Di komisinya, belum dijawab</p><ul className="list">{open.map(row)}</ul></>)}
      {rest.length > 0 && (<><p className="h2 sec">Risalah lain yang belum dijawab</p><ul className="list">{rest.map(row)}</ul></>)}
      <p className="meta">Nama, fraksi, dan angka di prototipe ini fiktif.</p>
    </>
  );
}
