import { useState } from 'react';
import { DEMO, provLabel } from '../../data/demo';
import { MAP } from '../../data/mapPaths';
import { suaraOf, useApp } from '../../store/app';
import { Hall } from '../../ui/Hall';
import { Icon } from '../../ui/Icon';
import { ProvMap } from '../../ui/ProvMap';
import { StanceBar } from '../../ui/StanceBar';
import { Legend } from '../../ui/StancePill';
import { STANCE_LABEL, num } from '../../ui/stance';
import { STAGE_LABEL, stageParams, stageScreen } from '../common';

export function Peta() {
  const { sid, auth, sikap, go, setSid } = useApp();
  const [view, setView] = useState<'kursi' | 'peta'>('kursi');
  const sd = DEMO.sidang.find(s => s.id === sid) ?? DEMO.sidang[0];
  const suara = suaraOf({ auth, sikap }, sd.id);
  const n = Object.values(suara).reduce((a, v) => ({ s: a.s + v.s, c: a.c + v.c, t: a.t + v.t }), { s: 0, c: 0, t: 0 });
  const quotes = DEMO.pendapat.filter(p => p.sid === sd.id && !p.hidden).slice(0, 3);
  const open = (prov: string) => go('peta-prov', { prov, sid: sd.id });

  return (
    <>
      <p className="kicker">Sidang berjalan · pilih untuk melihat petanya</p>
      <div className="chips">
        {DEMO.sidang.map(s => (
          <button key={s.id} className={`chip${s.id === sd.id ? ' on' : ''}`} aria-pressed={s.id === sd.id} onClick={() => setSid(s.id)}>
            #{s.no} {s.judul.split(' ').slice(0, 3).join(' ')}…
          </button>
        ))}
      </div>
      <h1 className="h1">{sd.judul}</h1>
      <p className="meta">{STAGE_LABEL[sd.stage]}{sd.hari ? ` · sisa ${sd.hari} hari` : ''} · {num(n.s + n.c + n.t)} suara</p>
      <div className="seg-tog" role="group" aria-label="Tampilan">
        <button className={view === 'kursi' ? 'on' : ''} aria-pressed={view === 'kursi'} onClick={() => setView('kursi')}>38 kursi</button>
        <button className={view === 'peta' ? 'on' : ''} aria-pressed={view === 'peta'} onClick={() => setView('peta')}>Peta</button>
      </div>
      {view === 'kursi'
        ? <Hall suara={suara} mine={auth?.prov} onProv={open} />
        : (
          <ProvMap suara={suara} mine={auth?.prov} onProv={open}>
            {quotes.map((p, i) => {
              const m = MAP.p.find(x => x.n === p.prov);
              return m && (
                <button key={p.id} className="qmark" style={{ left: `${m.x / 10}%`, top: `${(m.y + 8) / 3.88}%` }}
                  onClick={() => open(p.prov)} aria-label={`Kutipan ${i + 1} dari ${provLabel(p.prov)}`}>{i + 1}</button>
              );
            })}
          </ProvMap>
        )}
      <Legend none />
      <p className="meta">Warna = sikap terbanyak di provinsi itu; makin pekat, makin kompak. Ketuk kursi atau provinsi untuk rinciannya.</p>
      {quotes.length > 0 && (
        <ol className="qlist">
          {quotes.map((p, i) => (
            <li key={p.id}>
              <button className="qitem" onClick={() => open(p.prov)}>
                <span className="qn">{i + 1}</span>
                <span>“{p.teks.split(/(?<=[.!?])\s/)[0]}”<small>{p.nama} · {provLabel(p.prov)} · {STANCE_LABEL[p.sikap]}</small></span>
              </button>
            </li>
          ))}
        </ol>
      )}
      <div className="sec"><p className="kicker">Nasional</p><StanceBar tally={n} big /></div>
      <div className="btns">
        <button className="btn" onClick={() => go(stageScreen(sd), stageParams(sd))}>
          {sd.stage === 'selesai' ? 'Baca risalahnya' : `Masuk ke sidang #${sd.no}`} <Icon name="arrow" />
        </button>
      </div>
    </>
  );
}
