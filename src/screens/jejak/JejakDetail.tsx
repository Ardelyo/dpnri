import type { Risalah } from '../../domain/types';
import { dapilName, judulRisalah, risalahById, wakilOf } from '../../data/demo';
import { tagihCount, useApp } from '../../store/app';
import { StanceBar } from '../../ui/StanceBar';
import { num } from '../../ui/stance';
import { initial } from '../common';
import { VLBL, daysLine } from './labels';

function Timeline({ r }: { r: Risalah }) {
  const steps: [string, string][] = [['dikirim', `Dikirim ke ${r.komisi}`], ['diterima', 'Diterima komisi'], ['dijawab', 'Dijawab']];
  const got = Object.fromEntries(r.linimasa);
  return (
    <ol className="tl">
      {steps.map(([k, l]) => (
        <li key={k} className={got[k] ? 'done' : ''}><b>{l}</b><br /><span className="meta">{got[k] || (k === 'dijawab' ? daysLine(r) : 'belum')}</span></li>
      ))}
    </ol>
  );
}

export function JejakDetail() {
  const { params, auth, tagihan, go, requireLogin, tagih } = useApp();
  const r = risalahById(params.rid);
  const n = r.angka.s + r.angka.c + r.angka.t;
  let wakilSec;
  if (!auth) {
    wakilSec = (
      <div className="box">
        <p className="h2">Siapa wakilmu?</p>
        <p className="meta">Masuk untuk melihat anggota DPR dari dapilmu dan menagih jawaban mereka.</p>
        <button className="btn" onClick={() => requireLogin()}>Masuk dan lihat wakilku</button>
      </div>
    );
  } else {
    wakilSec = (
      <div className="box">
        <p className="kicker">Wakil dapilmu · {dapilName(auth.dapil)}</p>
        {wakilOf(auth.dapil).map(w => {
          const did = tagihan.includes(`${r.id}:${w.id}`);
          return (
            <div key={w.id} className="op">
              <button className="who item" style={{ border: 0, padding: 0 }} onClick={() => go('wakil-detail', { wid: w.id })}>
                <span className="ava">{initial(w.nama)}</span>
                <span><b>{w.nama}</b><br /><span className="meta">{w.komisi} · {num(tagihCount({ tagihan }, w))} warga menagih</span></span>
              </button>
              <div className="op-f">
                {r.status === 'dijawab' ? <span className="tag">Sudah dijawab komisi</span>
                  : did ? <button className="btn ghost sm" onClick={() => go('tagih-kartu', { rid: r.id, wid: w.id })}>Sudah kamu tagih · lihat kartu</button>
                    : <button className="btn sm" onClick={() => tagih(r.id, w.id)}>Tagih wakilku</button>}
              </div>
            </div>
          );
        })}
        <p className="meta">Menagih = membuat kartu untuk kamu bagikan, dan menambah hitungan publik. DPN tidak mengirim pesan atas namamu.</p>
      </div>
    );
  }
  return (
    <>
      <p className="kicker">Risalah · {r.komisi}</p>
      <h1 className="h1">{judulRisalah(r)}</h1>
      <p className="verdict">{VLBL[r.hasil]}</p>
      <p className="meta">{num(n)} warga dengan nomor terverifikasi dari {r.prov} provinsi</p>
      <StanceBar tally={r.angka} />
      <div className="box ink"><p className="kicker" style={{ color: 'inherit' }}>Rumusan akhir</p><p style={{ margin: 0 }}>{r.teks}</p></div>
      {r.minoritas.length > 0 && (<><p className="h2">Catatan minoritas</p><ul>{r.minoritas.map(m => <li key={m}>{m}</li>)}</ul></>)}
      <p className="h2 sec">Sampai mana?</p>
      <Timeline r={r} />
      {r.jawaban && <blockquote className="quote">{r.jawaban}<div className="meta">Jawaban {r.komisi} (contoh)</div></blockquote>}
      {wakilSec}
    </>
  );
}
