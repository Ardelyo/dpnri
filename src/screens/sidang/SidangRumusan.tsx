import { commonGround } from '../../domain/rules';
import type { Stance } from '../../domain/types';
import type { ButirVote } from '../../store/app';
import { useApp } from '../../store/app';
import { Icon } from '../../ui/Icon';
import { ClosedBtn, Picks, STANCE_ICON, SidHead, useSidang } from './parts';

const VOTE: Record<Stance, ButirVote> = { s: 'setuju', c: 'ubah', t: 'tolak' };
const LBL: Record<Stance, string> = { s: 'Setuju', c: 'Perlu diubah', t: 'Tolak' };
const LBL_V: Record<ButirVote, string> = { setuju: 'Setuju', ubah: 'Perlu diubah', tolak: 'Tolak' };
const fromVote = (v?: ButirVote): Stance | undefined => (v ? (Object.keys(VOTE) as Stance[]).find(k => VOTE[k] === v) : undefined);

export function SidangRumusan() {
  const sd = useSidang('s20');
  const { params, butir, nilaiButir, go } = useApp();
  const B = sd.butir ?? [];
  const i = Math.min(Number(params.i) || 0, B.length);
  const open = sd.stage === 'rumusan';
  const nav = (n: number) => go('sidang-rumusan', { sid: sd.id, i: String(n) }, { replace: true });

  if (i >= B.length) {
    return (
      <>
        <SidHead sd={sd} />
        <p className="h2 sec">Ringkasan rumusan</p>
        <ul className="list">
          {B.map((b, k) => (
            <li key={b.id}>
              <button className="item" onClick={() => nav(k)}>
                <span className="meta">Butir {k + 1} · nilaimu: {butir[sd.id + b.id] ? LBL_V[butir[sd.id + b.id]] : 'belum'}</span>
                <span className="item-t" style={{ display: 'block' }}>{b.teks}</span>
                <span className="tag">{commonGround(b) ? 'Titik temu' : 'Masih diperdebatkan'}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="meta">Butir titik temu masuk rumusan akhir. Yang masih diperdebatkan dicatat di risalah sebagai catatan.</p>
      </>
    );
  }
  const b = B[i], mine = fromVote(butir[sd.id + b.id]), cg = commonGround(b);
  return (
    <>
      <SidHead sd={sd} />
      <p className="lede">Tim DPN menyusun {B.length} butir dari pendapat terbanyak dan titik temu. Nilai tiap butirnya.</p>
      <div className="box">
        <p className="kicker">Butir {i + 1} dari {B.length}</p>
        <p className="h2">{b.teks}</p>
        <p className="meta">Disusun dari pendapat di tahap dengar pendapat.</p>
        <Picks label="Nilai butir" value={mine} onPick={k => nilaiButir(sd.id + b.id, VOTE[k])} labels={LBL} icons={STANCE_ICON} disabled={!open} />
      </div>
      {!open && <ClosedBtn />}
      {mine && (
        <div className="box">
          <p className="kicker">Dukungan butir ini</p>
          <p className="meta">Kubu setuju</p><div className="prog"><i style={{ width: `${b.proS}%` }} /></div><p className="meta">{b.proS}% mendukung</p>
          <p className="meta">Kubu tolak</p><div className="prog"><i style={{ width: `${b.proT}%` }} /></div><p className="meta">{b.proT}% mendukung</p>
          <p className="h2">{cg ? 'Titik temu' : 'Masih diperdebatkan'}</p>
          <p className="meta">Titik temu = didukung ≥ 60% oleh kubu setuju dan kubu tolak.</p>
        </div>
      )}
      <div className="btns">
        <button className="btn" disabled={!mine && open} onClick={() => nav(i + 1)}>
          {i + 1 < B.length ? 'Butir berikutnya' : 'Lihat ringkasan'} <Icon name="arrow" />
        </button>
        {i > 0 && <button className="btn ghost" onClick={() => nav(i - 1)}>Butir sebelumnya</button>}
      </div>
    </>
  );
}
