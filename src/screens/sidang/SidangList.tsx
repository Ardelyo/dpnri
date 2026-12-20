import { DEMO } from '../../data/demo';
import type { Sidang } from '../../domain/types';
import { suaraOf, useApp } from '../../store/app';
import { Icon } from '../../ui/Icon';
import { StanceBar } from '../../ui/StanceBar';
import { num } from '../../ui/stance';
import { STAGE_LABEL, stageParams, stageScreen } from '../common';
import { sumTally } from './parts';

export function SidangList() {
  const { auth, sikap, go } = useApp();
  const row = (sd: Sidang) => {
    const n = sumTally(suaraOf({ auth, sikap }, sd.id));
    return (
      <li key={sd.id}>
        <button className="item" onClick={() => go(stageScreen(sd), stageParams(sd))}>
          <span className="meta">#{sd.no} · {STAGE_LABEL[sd.stage]}{sd.hari ? ` · sisa ${sd.hari} hari` : ''}</span>
          <span className="item-t" style={{ display: 'block' }}>{sd.judul}</span>
          <StanceBar tally={n} />
          <span className="meta">{num(n.s + n.c + n.t)} suara · {sd.komisi}</span>
        </button>
      </li>
    );
  };
  return (
    <>
      <h1 className="h1">Sidang</h1>
      <p className="lede">Satu topik, tiga tahap: dengar pendapat (7 hari), rumusan (4 hari), putusan (3 hari). Hasilnya akan dikirim ke DPR.</p>
      <p className="kicker">Berjalan</p>
      <ul className="list">{DEMO.sidang.filter(x => x.stage !== 'selesai').map(row)}</ul>
      <p className="kicker sec">Selesai</p>
      <ul className="list">{DEMO.sidang.filter(x => x.stage === 'selesai').map(row)}</ul>
      <div className="btns"><button className="btn ghost" onClick={() => go('usulan-list')}><Icon name="usulan" /> Usulkan topik berikutnya</button></div>
    </>
  );
}
