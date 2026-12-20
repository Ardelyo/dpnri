import { DEMO, dapilName, dapilOf, kabkotaOf, provLabel, wakilOf } from '../../data/demo';
import { useApp } from '../../store/app';
import { ProvMap } from '../../ui/ProvMap';
import { initial } from '../common';
import { Steps } from './Steps';

export function MasukDomisili() {
  const { login, setLogin, go } = useApp();
  const setProv = (prov: string) => setLogin({ prov, kab: '' });
  const kabs = login.prov ? kabkotaOf(login.prov) : [];
  const dp = login.kab ? dapilOf(login.prov, login.kab) : '';
  const wk = dp ? wakilOf(dp) : [];
  return (
    <>
      <Steps at={3} />
      <h1 className="h1">Kamu tinggal di mana?</h1>
      <p className="lede">Dari sini kami tahu dapil dan anggota DPR yang mewakilimu. Tanpa NIK.</p>
      <ProvMap suara={{}} sel={login.prov} onProv={setProv} />
      <p className="meta">Ketuk provinsimu di peta, atau pilih dari daftar.</p>
      <div className="field">
        <label htmlFor="dprov">Provinsi</label>
        <select id="dprov" value={login.prov} onChange={e => setProv(e.target.value)}>
          <option value="">Pilih provinsi…</option>
          {DEMO.PROV.map(p => <option key={p} value={p}>{provLabel(p)}</option>)}
        </select>
      </div>
      {login.prov && (
        <div className="field">
          <label htmlFor="dkab">Kabupaten / kota</label>
          <select id="dkab" value={login.kab} onChange={e => setLogin({ kab: e.target.value })}>
            <option value="">Pilih…</option>
            {kabs.map(k => <option key={k} value={k}>{k}</option>)}
          </select>
        </div>
      )}
      {dp && (
        <div className="box">
          <p className="kicker">Dapilmu</p>
          <p className="h2">{dapilName(dp)}</p>
          <p className="meta">Wakilmu di DPR (data contoh):</p>
          <ul className="list">
            {wk.map(w => (
              <li key={w.id} className="who" style={{ padding: '6px 0' }}>
                <span className="ava">{initial(w.nama)}</span>
                <span><b>{w.nama}</b><br /><span className="meta">{w.komisi} · {w.fraksi}</span></span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="btns"><button className="btn" disabled={!dp} onClick={() => go('masuk-nama')}>Lanjut</button></div>
    </>
  );
}
