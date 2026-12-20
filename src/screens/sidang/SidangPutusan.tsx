import { useState } from 'react';
import { verdict } from '../../domain/rules';
import type { Stance } from '../../domain/types';
import { suaraOf, useApp } from '../../store/app';
import { Gauge } from '../../ui/Gauge';
import { STANCE_LABEL, num, pct } from '../../ui/stance';
import { ClosedBtn, Picks, STANCE_ICON, STANCE_PICK, SidHead, sumTally, useSidang } from './parts';

const VLBL = { kuat: 'Mufakat kuat', mufakat: 'Mufakat', belum: 'Belum mufakat' } as const;

export function SidangPutusan() {
  const sd = useSidang('s19');
  const { auth, sikap, putusan, kirimPutusan } = useApp();
  const open = sd.stage === 'putusan';
  const mine = putusan[sd.id];
  const [pick, setPick] = useState<Stance | undefined>(undefined);
  const cur = pick ?? mine;
  const n = sumTally(suaraOf({ auth, sikap }, sd.id));
  if (mine && auth) n[mine] += 1;
  const total = n.s + n.c + n.t, v = verdict(n);

  return (
    <>
      <SidHead sd={sd} />
      <div className="box ink">
        <p className="kicker" style={{ color: 'inherit' }}>Rumusan akhir</p>
        <p style={{ margin: 0 }}>{sd.rumusan ?? 'Rumusan akhir sidang ini.'}</p>
      </div>
      <p className="h2">Suaramu</p>
      <Picks label="Suaramu" value={cur} onPick={setPick} labels={STANCE_PICK} icons={STANCE_ICON} disabled={!open} />
      <div className="btns">
        {open ? (
          <>
            <button className="btn" disabled={!cur || cur === mine} onClick={() => { if (cur) { kirimPutusan(sd.id, cur); setPick(undefined); } }}>
              {mine ? 'Ubah suara' : 'Kirim suara'}
            </button>
            <p className="meta">{mine ? `Suaramu tercatat: ${STANCE_LABEL[mine]}. ` : ''}Suara bisa diubah sampai ditutup ({sd.hari} hari lagi).</p>
          </>
        ) : <ClosedBtn />}
      </div>
      <div className="sec">
        <p className="kicker">Jika ditutup sekarang</p>
        <Gauge tally={n} />
        <p className="verdict">{VLBL[v]}</p>
        <p className="meta">{pct(n.s + n.c, total)}% setuju (termasuk dengan catatan) dari {num(total)} suara. Mufakat ≥ 2/3, mufakat kuat ≥ 80%.</p>
      </div>
    </>
  );
}
