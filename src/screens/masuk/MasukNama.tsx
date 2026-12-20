import { provLabel } from '../../data/demo';
import { useApp } from '../../store/app';
import { StancePill } from '../../ui/StancePill';
import { Steps } from './Steps';

export function MasukNama() {
  const { login, setLogin, finishLogin } = useApp();
  return (
    <>
      <Steps at={4} />
      <h1 className="h1">Nama tampilanmu</h1>
      <p className="lede">Boleh nama panggilan. Ini yang dilihat orang di mimbar.</p>
      <div className="field">
        <label htmlFor="nama">Nama tampilan</label>
        <input id="nama" maxLength={24} placeholder="mis. Rara" value={login.name} onChange={e => setLogin({ name: e.target.value })} />
      </div>
      <p className="kicker">Begini pendapatmu akan tampil</p>
      <div className="op box">
        <div className="op-h"><b>{login.name || 'Namamu'}</b><span className="meta">{provLabel(login.prov || 'Provinsimu')}</span><StancePill k="s" /></div>
        <span className="meta">Isi pendapatmu…</span>
      </div>
      <div className="btns"><button className="btn" disabled={!login.name.trim()} onClick={finishLogin}>Selesai, kembali ke tadi</button></div>
    </>
  );
}
