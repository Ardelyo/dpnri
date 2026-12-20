import { DEMO, dapilName, provLabel, sidangById, wakilOf } from '../../data/demo';
import { usulanState, useApp } from '../../store/app';
import { StancePill } from '../../ui/StancePill';
import { initial } from '../common';

export function Aku() {
  const { auth, sikap, dukungU, usulanSaya, go, requireLogin, ubahDomisili, logout } = useApp();
  if (!auth) {
    return (
      <div className="empty">
        <h1 className="h1">Kamu belum masuk</h1>
        <p className="lede">Masuk dengan nomor HP untuk menyatakan sikap, mengusulkan topik, dan menagih wakilmu.</p>
        <button className="btn" onClick={() => requireLogin()}>Masuk dengan nomor HP</button>
      </div>
    );
  }
  const wk = wakilOf(auth.dapil);
  const hist = Object.entries(sikap).filter(([sid]) => DEMO.sidang.some(x => x.id === sid));
  return (
    <>
      <div className="who">
        <span className="ava">{initial(auth.name)}</span>
        <span><span className="h2" style={{ display: 'block', margin: 0 }}>{auth.name}</span><span className="meta">{provLabel(auth.prov)} · {auth.kab}</span></span>
      </div>
      <div className="box">
        <p className="kicker">Dapilmu</p>
        <p className="h2">{dapilName(auth.dapil)}</p>
        <ul className="list">
          {wk.map(w => (
            <li key={w.id}>
              <button className="item who" onClick={() => go('wakil-detail', { wid: w.id })}>
                <span className="ava">{initial(w.nama)}</span>
                <span><b>{w.nama}</b><br /><span className="meta">{w.komisi} · {w.fraksi}</span></span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <p className="h2 sec">Riwayatmu</p>
      {hist.length + usulanSaya.length ? (
        <ul className="list">
          {hist.map(([sid, v]) => {
            const sd = sidangById(sid);
            return (
              <li key={sid}>
                <button className="item" onClick={() => go('sidang-dengar', { sid })}>
                  <span className="meta">#{sd.no} · sikap</span>
                  <span className="item-t" style={{ display: 'block' }}>{sd.judul}</span>
                  <StancePill k={v.k} />
                </button>
              </li>
            );
          })}
          {usulanSaya.map(u => (
            <li key={u.id}>
              <button className="item" onClick={() => go('usulan-list')}>
                <span className="meta">Usulanmu · {usulanState({ auth, dukungU }, u).support}/100 dukungan</span>
                <span className="item-t" style={{ display: 'block' }}>{u.judul}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : <p className="meta">Belum ada sikap atau usulan.</p>}
      <p className="meta">Nomor HP-mu tidak pernah tampil publik.</p>
      <div className="btns">
        <button className="btn ghost" onClick={() => ubahDomisili()}>Ubah domisili</button>
        <button className="btn ghost" onClick={logout}>Keluar</button>
      </div>
    </>
  );
}
