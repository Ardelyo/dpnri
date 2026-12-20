import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { Sidang, Stance } from '../../domain/types';
import { DEMO, sidangById } from '../../data/demo';
import { suaraOf, useApp } from '../../store/app';
import { Hall } from '../../ui/Hall';
import { Icon } from '../../ui/Icon';
import { ProvMap } from '../../ui/ProvMap';
import { StanceBar } from '../../ui/StanceBar';
import { STANCE_LABEL, num } from '../../ui/stance';
import { STAGE_LABEL } from '../common';

export const sumTally = (r: Record<string, { s: number; c: number; t: number }>) =>
  Object.values(r).reduce((a, v) => ({ s: a.s + v.s, c: a.c + v.c, t: a.t + v.t }), { s: 0, c: 0, t: 0 });

/** Sidang dari params, dengan cadangan yang aman. */
export function useSidang(fallback: string): Sidang {
  const sid = useApp(s => s.params.sid) || fallback;
  return sidangById(sid) ?? DEMO.sidang[0];
}

export function StageSteps({ sd }: { sd: Sidang }) {
  const i = { dengar: 1, rumusan: 2, putusan: 3, selesai: 4 }[sd.stage];
  return (
    <div className="steps" role="img" aria-label={`Tahap ${Math.min(i, 3)} dari 3`}>
      {[1, 2, 3].map(k => <span key={k} className={k <= i ? 'on' : ''} />)}
    </div>
  );
}

export function SidHead({ sd }: { sd: Sidang }) {
  const { auth, sikap, putusan } = useApp();
  const n = sumTally(suaraOf({ auth, sikap }, sd.id));
  if (sd.stage === 'putusan' && auth && putusan[sd.id]) n[putusan[sd.id]] += 1; // sama dengan gauge
  return (
    <>
      <StageSteps sd={sd} />
      <p className="kicker">Sidang #{sd.no} · {sd.komisi}</p>
      <h1 className="h1">{sd.judul}</h1>
      <p className="meta">{STAGE_LABEL[sd.stage]}{sd.hari ? ` · sisa ${sd.hari} hari` : ''} · {num(n.s + n.c + n.t)} suara</p>
    </>
  );
}

export function Chamber({ sd }: { sd: Sidang }) {
  const { auth, sikap, go } = useApp();
  const [mode, setMode] = useState<'kursi' | 'peta'>('kursi');
  const suara = suaraOf({ auth, sikap }, sd.id);
  const open = (prov: string) => go('peta-prov', { prov, sid: sd.id });
  return (
    <div className="sec">
      <div className="item-row">
        <p className="kicker" style={{ margin: 0 }}>Sikap per provinsi</p>
        <div className="seg-tog" role="group" aria-label="Tampilan">
          <button className={mode === 'kursi' ? 'on' : ''} aria-pressed={mode === 'kursi'} onClick={() => setMode('kursi')}>Kursi</button>
          <button className={mode === 'peta' ? 'on' : ''} aria-pressed={mode === 'peta'} onClick={() => setMode('peta')}>Peta</button>
        </div>
      </div>
      {mode === 'kursi' ? <Hall suara={suara} mine={auth?.prov} onProv={open} /> : <ProvMap suara={suara} mine={auth?.prov} onProv={open} />}
      <StanceBar tally={sumTally(suara)} />
    </div>
  );
}

export function Picks<K extends string>({ value, onPick, labels, icons, disabled = false, label }: {
  value?: K; onPick: (k: K) => void; labels: Record<K, string>; icons: Record<K, Stance>; disabled?: boolean; label: string;
}) {
  const keys = Object.keys(labels) as K[];
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = value ?? keys[0];
  const onKey = (i: number, e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!d || disabled) return;
    e.preventDefault();
    const j = (i + d + keys.length) % keys.length;
    onPick(keys[j]); refs.current[j]?.focus();
  };
  return (
    <div className="picks" role="radiogroup" aria-label={label}>
      {keys.map((k, i) => (
        <button key={k} ref={el => { refs.current[i] = el; }} className={`pick ${icons[k]}${value === k ? ' on' : ''}`} role="radio"
          aria-checked={value === k} tabIndex={k === active ? 0 : -1} disabled={disabled} onClick={() => onPick(k)} onKeyDown={e => onKey(i, e)}>
          <Icon name={icons[k]} />{labels[k]}
        </button>
      ))}
    </div>
  );
}
export const STANCE_PICK: Record<Stance, string> = { s: STANCE_LABEL.s, c: STANCE_LABEL.c, t: STANCE_LABEL.t };
export const STANCE_ICON: Record<Stance, Stance> = { s: 's', c: 'c', t: 't' };

export function ClosedBtn() {
  return <button className="btn" disabled aria-disabled="true"><Icon name="lock" /> Tahap ini sudah ditutup</button>;
}
