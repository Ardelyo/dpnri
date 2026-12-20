import type { Usulan } from '../../domain/types';
import { usulanReady } from '../../domain/rules';
import { DEMO } from '../../data/demo';
import { usulanState, useApp } from '../../store/app';
import { Icon } from '../../ui/Icon';
import { num } from '../../ui/stance';

export function UsulanList() {
  const { auth, dukungU, usulanSaya, dukungUsulan, go } = useApp();
  const row = (u: Usulan) => {
    const x = usulanState({ auth, dukungU }, u), ready = usulanReady(x) || !!u.cek;
    return (
      <li key={u.id} className="op">
        <span className="meta">Dari {u.dari} · {u.komisi}</span>
        <p className="item-t">{u.judul}</p>
        <div className="prog" role="img" aria-label={`${x.support} dari 100 dukungan`}><i style={{ width: `${Math.min(100, x.support)}%` }} /></div>
        <div className="item-row">
          <span className="meta"><b>{num(x.support)}</b>/100 dukungan · <b>{x.nprov}</b>/5 provinsi</span>
          {ready ? <span className="tag">Menunggu cek admin</span> : (
            <button className={`btn ${x.mine ? 'ghost ' : ''}sm`} aria-pressed={x.mine} onClick={() => dukungUsulan(u.id)}>
              <Icon name="up" /> {x.mine ? 'Didukung' : 'Dukung'}
            </button>
          )}
        </div>
        {x.support >= 100 && x.nprov < 5 && !ready && (
          <p className="hint">Dukungan sudah cukup, tapi baru dari {x.nprov} provinsi. Perlu 5 supaya bukan suara satu daerah saja.</p>
        )}
      </li>
    );
  };
  return (
    <>
      <h1 className="h1">Usulan warga</h1>
      <p className="lede">Topik sidang berikutnya datang dari sini. 100 dukungan dari minimal 5 provinsi, lalu admin hanya mengecek pertanyaannya netral dan tidak melanggar hukum.</p>
      <div className="btns" style={{ margin: '0 0 8px' }}><button className="btn" onClick={() => go('usulan-tulis')}><Icon name="usulan" /> Tulis usulan</button></div>
      <ul className="list">{[...usulanSaya, ...DEMO.usulan].map(row)}</ul>
    </>
  );
}
