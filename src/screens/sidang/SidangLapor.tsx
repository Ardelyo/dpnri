import { useState } from 'react';
import { DEMO, provLabel } from '../../data/demo';
import { useApp } from '../../store/app';

const R = ['Menyerang orang', 'SARA', 'Spam atau iklan', 'Informasi keliru'];

export function SidangLapor() {
  const { params, lapor_, lapor, back } = useApp();
  const o = DEMO.pendapat.find(x => x.id === params.pid) ?? DEMO.pendapat[0];
  const [pick, setPick] = useState<string>('');
  const done = lapor_.includes(o.id);
  return (
    <>
      <h1 className="h1">Laporkan pendapat</h1>
      <blockquote className="quote">“{o.teks}”<div className="meta">{o.nama} · {provLabel(o.prov)}</div></blockquote>
      <p className="h2 sec">Kenapa?</p>
      <div className="list" role="radiogroup" aria-label="Alasan laporan">
        {R.map(r => (
          <button key={r} className="item" role="radio" aria-checked={pick === r} onClick={() => setPick(r)}>{pick === r ? '● ' : '○ '}{r}</button>
        ))}
      </div>
      <p className="meta">Laporan ditinjau moderator. Pendapat yang melanggar disembunyikan, dan alasannya tetap ditampilkan. Beda pendapat bukan alasan melapor.</p>
      <div className="btns">
        {done ? <p className="tag">Laporanmu sudah terkirim</p>
          : <button className="btn" disabled={!pick} onClick={() => lapor(o.id, pick)}>Kirim laporan</button>}
        <button className="btn ghost" onClick={back}>Batal</button>
      </div>
    </>
  );
}
