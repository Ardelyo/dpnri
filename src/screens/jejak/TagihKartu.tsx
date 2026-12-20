import { useState } from 'react';
import { DEMO, dapilName, judulRisalah, risalahById, wakilById } from '../../data/demo';
import { tagihCount, useApp } from '../../store/app';
import { Icon } from '../../ui/Icon';
import { num } from '../../ui/stance';

export function TagihKartu() {
  const { params, tagihan, notify, back } = useApp();
  const r = risalahById(params.rid), w = wakilById(params.wid) ?? DEMO.wakil[0];
  const [fmt, setFmt] = useState<'feed' | 'story'>('feed');
  const done = r.status === 'dijawab';
  return (
    <>
      <h1 className="h1">Kartu tagihmu siap</h1>
      <p className="lede">Bagikan ke Instagram, X, atau TikTok. Makin banyak yang menagih, makin sulit diabaikan.</p>
      <div className="seg-tog" role="group" aria-label="Ukuran kartu" style={{ marginBottom: 12 }}>
        <button className={fmt === 'feed' ? 'on' : ''} aria-pressed={fmt === 'feed'} onClick={() => setFmt('feed')}>Feed 4:5</button>
        <button className={fmt === 'story' ? 'on' : ''} aria-pressed={fmt === 'story'} onClick={() => setFmt('story')}>Story 9:16</button>
      </div>
      <div className={`card-share${fmt === 'story' ? ' story' : ''}`}>
        <span className="meta">DPN · aspirasi anak muda</span>
        <div><div className="big">{done ? 'Dijawab' : `${r.hariBelum ?? 0} hari`}</div>{!done && <b>belum dijawab</b>}</div>
        <div><p style={{ margin: '0 0 6px' }}><b>{w.nama}</b>, wakil {dapilName(w.dapil)}:</p><p style={{ margin: 0 }}>{judulRisalah(r)}</p></div>
        <span className="meta">{num(tagihCount({ tagihan }, w))} warga sudah menagih · data contoh · bukan lembaga negara</span>
      </div>
      <div className="btns">
        <button className="btn" onClick={() => notify('Gambar tersimpan (simulasi).')}><Icon name="share" /> Unduh gambar</button>
        <button className="btn ghost" onClick={() => notify('Membuka menu bagikan (simulasi).')}>Bagikan…</button>
        <button className="btn ghost" onClick={back}>Kembali ke risalah</button>
      </div>
      <p className="meta">Kamu yang memutuskan membagikannya. DPN tidak mengirim apa pun ke wakilmu atas namamu.</p>
    </>
  );
}
