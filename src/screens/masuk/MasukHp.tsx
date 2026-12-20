import { DEMO } from '../../data/demo';
import { useApp } from '../../store/app';
import { Icon } from '../../ui/Icon';
import { Steps } from './Steps';

export function MasukHp() {
  const { login, setLogin, go, notify } = useApp();
  const ok = /^0\d{9,12}$/.test(login.phone);
  return (
    <>
      <Steps at={1} />
      <h1 className="h1">Masuk untuk bersuara</h1>
      <p className="lede">Membaca selalu bebas. Untuk menyatakan sikap, memilih, mengusulkan, atau menagih wakil, kamu perlu nomor HP: satu nomor, satu suara per sidang.</p>
      <div className="field">
        <label htmlFor="in-hp">Nomor HP</label>
        <input id="in-hp" type="tel" inputMode="numeric" autoComplete="tel" placeholder="08xx xxxx xxxx"
          value={login.phone} onChange={e => setLogin({ phone: e.target.value.replace(/\D/g, '') })} />
      </div>
      <p className="hint"><Icon name="lock" /> Nomormu tidak pernah tampil publik. Yang terlihat hanya nama tampilan dan provinsi.</p>
      <div className="btns">
        <button className="btn" disabled={!ok} onClick={() => { setLogin({ otp: '' }); go('masuk-otp'); notify(`Kode demo: ${DEMO.otp}`); }}>
          Kirim kode lewat SMS
        </button>
      </div>
    </>
  );
}
