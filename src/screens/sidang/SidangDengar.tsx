import { useState } from 'react';
import type { Pendapat, Stance } from '../../domain/types';
import { reasonValid } from '../../domain/rules';
import { DEMO, provLabel } from '../../data/demo';
import { useApp } from '../../store/app';
import { Icon } from '../../ui/Icon';
import { StancePill } from '../../ui/StancePill';
import { num } from '../../ui/stance';
import { Chamber, ClosedBtn, Picks, STANCE_ICON, STANCE_PICK, SidHead, useSidang } from './parts';

export function SidangDengar() {
  const sd = useSidang('s21');
  const { auth, sikap, dukungP, draf, setDraf, kirimSikap, dukungPendapat, go } = useApp();
  const mine = sikap[sd.id];
  const [edit, setEdit] = useState(false);
  const k = draf[sd.id]?.k, text = draf[sd.id]?.text ?? '';
  const setK = (v: Stance) => setDraf(sd.id, { k: v, text });
  const setText = (t: string) => setDraf(sd.id, { k, text: t });
  const open = sd.stage === 'dengar';
  const ok = !!k && reasonValid(text);

  const startEdit = () => { setDraf(sd.id, { k: mine!.k, text: mine!.text }); setEdit(true); };
  const send = () => { if (!k || !ok) return; kirimSikap(sd.id, k, text); setEdit(false); };

  let form;
  if (!open) {
    form = (
      <div className="box">
        <p className="h2">Dengar pendapat sudah ditutup</p>
        <p className="meta">Tahap ini selesai. Lihat tahap berikutnya.</p>
        <ClosedBtn />
      </div>
    );
  } else if (mine && auth && !edit) {
    form = (
      <div className="box">
        <p className="kicker">Sikapmu tercatat</p>
        <StancePill k={mine.k} />
        <p style={{ margin: '8px 0 0' }}>{mine.text}</p>
        <p className="meta">Kursi {provLabel(auth.prov)} ikut menghitung sikapmu. Bisa diubah sampai tahap ini ditutup.</p>
        <button className="btn ghost sm" onClick={startEdit}>Ubah sikap</button>
      </div>
    );
  } else {
    form = (
      <div className="box">
        <p className="h2">Apa sikapmu?</p>
        <Picks label="Sikap" value={k} onPick={setK} labels={STANCE_PICK} icons={STANCE_ICON} />
        <div className="field" style={{ marginTop: 12 }}>
          <label htmlFor="alasan">Alasanmu</label>
          <textarea id="alasan" placeholder="Ceritakan alasanmu, minimal 20 karakter." value={text} onChange={e => setText(e.target.value)} />
        </div>
        <p className="hint" aria-live="polite">{text.trim().length}/20 karakter minimal</p>
        <button className="btn" disabled={!ok} onClick={send}>Angkat tangan · kirim sikap</button>
      </div>
    );
  }

  const ops = DEMO.pendapat.filter(o => o.sid === sd.id);
  const op = (o: Pendapat) => o.hidden ? (
    <div key={o.id} className="op hidden"><Icon name="flag" /> Disembunyikan moderator: {o.hidden}. Isi ditutup; alasan ditampilkan supaya terbuka.</div>
  ) : (
    <div key={o.id} className="op">
      <div className="op-h"><b>{o.nama}</b><span className="meta">{provLabel(o.prov)}</span><StancePill k={o.sikap} />{o.lintas && <span className="tag">Titik temu</span>}</div>
      {o.teks}
      <div className="op-f">
        <button className="btn ghost sm" aria-pressed={dukungP.includes(o.id)} onClick={() => dukungPendapat(o.id)}>
          <Icon name="up" /> Dukung · {num(o.dukung + (dukungP.includes(o.id) ? 1 : 0))}
        </button>
        <button className="btn ghost sm" onClick={() => go('sidang-lapor', { pid: o.id, sid: sd.id })}><Icon name="flag" /> Lapor</button>
      </div>
    </div>
  );

  return (
    <>
      <SidHead sd={sd} />
      <Chamber sd={sd} />
      {form}
      <div className="sec">
        <p className="h2">Mimbar warga</p>
        <p className="meta">"Dukung" = argumen ini masuk akal, apa pun sikapmu. Yang didukung lintas sikap ditandai titik temu.</p>
        {mine && auth && (
          <div className="op">
            <div className="op-h"><b>{auth.name}</b><span className="meta">{provLabel(auth.prov)}</span><StancePill k={mine.k} /><span className="tag">Kamu</span></div>
            {mine.text}
          </div>
        )}
        {ops.length ? ops.map(op) : <p className="meta">Belum ada pendapat.</p>}
      </div>
    </>
  );
}
