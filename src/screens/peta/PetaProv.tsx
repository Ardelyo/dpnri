import { DEMO, provLabel } from '../../data/demo';
import { provinceFill } from '../../domain/rules';
import { suaraOf, useApp } from '../../store/app';
import { Icon } from '../../ui/Icon';
import { ProvMap } from '../../ui/ProvMap';
import { Sheet } from '../../ui/Sheet';
import { StanceBar } from '../../ui/StanceBar';
import { STANCE_LABEL, num, pct } from '../../ui/stance';

export function PetaProv() {
  const { params, sid: curSid, auth, sikap, go, requireLogin, ubahDomisili } = useApp();
  const sid = params.sid || curSid, prov = params.prov;
  const suara = suaraOf({ auth, sikap }, sid);
  const v = suara[prov] ?? { s: 0, c: 0, t: 0 };
  const n = v.s + v.c + v.t, f = provinceFill(v);
  const ranked = Object.entries(suara).filter(([, x]) => provinceFill(x).stance !== 'none')
    .map(([k, x]) => [k, x.s / (x.s + x.c + x.t)] as const).sort((a, b) => b[1] - a[1]);
  const rank = ranked.findIndex(([k]) => k === prov) + 1;
  const q = DEMO.pendapat.find(x => x.prov === prov && x.sid === sid && !x.hidden);

  return (
    <>
      <div aria-hidden="true" style={{ opacity: 0.55 }}><ProvMap suara={suara} sel={prov} mine={auth?.prov} /></div>
      <Sheet label={`Rincian ${provLabel(prov)}`}>
        <h2 className="h2">{provLabel(prov)}</h2>
        {f.stance === 'none' ? (
          <>
            <p className="verdict">Belum cukup suara</p>
            <p className="meta">{n} suara dari minimal 30. Warna provinsi ini netral bergaris sampai suaranya cukup.</p>
          </>
        ) : (
          <>
            <p className="verdict">{pct(v[f.stance], n)}% {STANCE_LABEL[f.stance].toLowerCase()}</p>
            <p className="meta">{num(n)} suara · peringkat setuju ke-{rank} dari {ranked.length}</p>
            <StanceBar tally={v} />
          </>
        )}
        {q && <blockquote className="quote" style={{ marginTop: 12 }}>“{q.teks}”<div className="meta">{q.nama}</div></blockquote>}
        <div className="btns">
          {!auth && <button className="btn" onClick={() => requireLogin('provSet', [prov])}><Icon name="pin" /> Saya dari sini</button>}
          {auth && auth.prov === prov && <p className="tag"><Icon name="pin" /> Ini provinsimu</p>}
          {auth && auth.prov !== prov && <button className="btn ghost" onClick={() => ubahDomisili(prov)}>Ubah domisiliku ke sini</button>}
          <button className="btn ghost" onClick={() => go('sidang-dengar', { sid })}>Lihat pendapat di sidang ini</button>
        </div>
      </Sheet>
    </>
  );
}
