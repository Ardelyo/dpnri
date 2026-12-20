// Data contoh fiktif. Nama orang, wakil, dapil, angka: semuanya rekaan.
import type { Dapil, Pendapat, Risalah, Sidang, Tally, Usulan, Wakil } from '../domain/types';

export const PROV = ['Aceh', 'Sumatera Utara', 'Sumatera Barat', 'Riau', 'Kepulauan Riau', 'Jambi', 'Bengkulu', 'Sumatera Selatan', 'Kep. Bangka Belitung', 'Lampung', 'Banten', 'DKI Jakarta', 'Jawa Barat', 'Jawa Tengah', 'DI Yogyakarta', 'Jawa Timur', 'Bali', 'Nusa Tenggara Barat', 'Nusa Tenggara Timur', 'Kalimantan Barat', 'Kalimantan Tengah', 'Kalimantan Selatan', 'Kalimantan Timur', 'Kalimantan Utara', 'Sulawesi Utara', 'Gorontalo', 'Sulawesi Tengah', 'Sulawesi Barat', 'Sulawesi Selatan', 'Sulawesi Tenggara', 'Maluku', 'Maluku Utara', 'Papua Barat Daya', 'Papua Barat', 'Papua Tengah', 'Papua', 'Papua Pegunungan', 'Papua Selatan'];

export const provLabel = (p: string): string => (p === 'Kep. Bangka Belitung' ? 'Kepulauan Bangka Belitung' : p);

// generator deterministik supaya angka stabil antarmuat
function rng(seed: number) {
  let x = seed >>> 0 || 1;
  return () => (x = (x * 1664525 + 1013904223) >>> 0) / 4294967296;
}

const sidang: Sidang[] = [
  { id: 's21', no: 21, stage: 'dengar', hari: 5, komisi: 'Komisi X (pendidikan)',
    judul: 'Biaya kuliah (UKT) dibatasi maksimal 2× UMP daerah?',
    ringkas: 'Usulan warga dari 9 provinsi. Dengar pendapat dibuka 7 hari.', bias: [0.55, 0.25, 0.2], seed: 21 },
  { id: 's20', no: 20, stage: 'rumusan', hari: 2, komisi: 'Komisi IX (ketenagakerjaan)',
    judul: 'Magang wajib dibayar minimal 75% UMP?',
    ringkas: 'Rumusan disusun dari 3.412 pendapat. Nilai tiap butirnya.', bias: [0.45, 0.3, 0.25], seed: 20,
    butir: [
      { id: 'b1', teks: 'Magang lebih dari 1 bulan wajib dibayar minimal 75% UMP daerah.', proS: 84, proT: 41 },
      { id: 'b2', teks: 'Perusahaan wajib mendaftarkan program magang ke dinas tenaga kerja.', proS: 77, proT: 66 },
      { id: 'b3', teks: 'Magang kampus yang dinilai SKS boleh dibayar di bawah 75% UMP, minimal uang transport.', proS: 62, proT: 71 },
      { id: 'b4', teks: 'Pelanggaran dikenai denda dan larangan merekrut magang selama 1 tahun.', proS: 70, proT: 28 },
    ] },
  { id: 's19', no: 19, stage: 'putusan', hari: 1, komisi: 'Komisi V (perhubungan)',
    judul: 'Tarif transportasi umum untuk pelajar, mahasiswa, dan pekerja muda di bawah 25 tahun digratiskan penuh di sepuluh kota terpadat?',
    ringkas: 'Rumusan akhir siap diputuskan. Suara bisa diubah sampai ditutup.', bias: [0.5, 0.22, 0.28], seed: 19,
    rumusan: 'Pelajar dan mahasiswa bertarif nol pada bus dan kereta kota di 10 kota terpadat, dibiayai subsidi APBN dan APBD bersama, dievaluasi setelah 2 tahun.' },
  { id: 's18', no: 18, stage: 'selesai', hari: 0, komisi: 'Komisi IV (lingkungan hidup)',
    judul: 'Setiap kelurahan wajib punya ruang hijau terbuka minimal 0,5 hektare?',
    ringkas: 'Ditutup 2 Des 2026. Risalah dikirim ke komisi.', bias: [0.62, 0.2, 0.18], seed: 18 },
];

export function suaraSidang(id: string): Record<string, Tally> {
  const sd = sidang.find(s => s.id === id) || sidang[0];
  const r = rng(sd.seed * 97);
  const out: Record<string, Tally> = {};
  const lowIdx = new Set([8, 27, 36, 23].map(i => (i + sd.seed) % 38));
  PROV.forEach((p, i) => {
    const n = lowIdx.has(i) ? 6 + Math.floor(r() * 20) : 60 + Math.floor(r() * 900);
    const tilt = (r() - 0.5) * 0.5;
    const s = Math.max(0.05, sd.bias[0] + tilt), c = sd.bias[1], t = Math.max(0.05, sd.bias[2] - tilt);
    const z = s + c + t;
    const S = Math.round((n * s) / z), C = Math.round((n * c) / z);
    out[p] = { s: S, c: C, t: Math.max(0, n - S - C) };
  });
  return out;
}

const pendapat: Pendapat[] = [
  { id: 'p1', sid: 's21', nama: 'Rara', prov: 'Jawa Tengah', sikap: 's', teks: 'Kakakku berhenti kuliah semester 3 karena UKT naik dua golongan. Batas jelas bikin keluarga bisa merencanakan.', dukung: 412, lintas: true },
  { id: 'p2', sid: 's21', nama: 'bimo.tn', prov: 'Sumatera Utara', sikap: 'c', teks: 'Setuju ada batas, tapi kampus kecil di daerah perlu tambahan dana dari pusat supaya kualitas tidak turun.', dukung: 388, lintas: true },
  { id: 'p3', sid: 's21', nama: 'Gita', prov: 'DKI Jakarta', sikap: 't', teks: 'UMP tiap daerah beda jauh. Kampus yang sama bisa punya UKT berbeda hanya karena lokasi, itu tidak adil.', dukung: 201, lintas: false },
  { id: 'p4', sid: 's21', nama: '—', prov: 'Jawa Barat', sikap: 't', teks: '', dukung: 0, hidden: 'menyerang orang' },
  { id: 'p5', sid: 's21', nama: 'Yohana', prov: 'Nusa Tenggara Timur', sikap: 's', teks: 'Di kampung kami UMP rendah, jadi batas 2× UMP tetap terasa berat tapi jauh lebih masuk akal.', dukung: 156, lintas: false },
];

const usulan: Usulan[] = [
  { id: 'u1', judul: 'Haruskah sekolah negeri menyediakan makan siang gratis untuk siswa SMA?', komisi: 'Komisi X', support: 99, provinces: ['Aceh', 'Bali', 'Jawa Barat', 'Jawa Timur', 'Maluku'], dari: 'Kupang' },
  { id: 'u2', judul: 'Perlukah jam kerja maksimal 40 jam seminggu juga berlaku untuk pekerja lepas aplikasi?', komisi: 'Komisi IX', support: 99, provinces: ['DKI Jakarta', 'Banten', 'Jawa Barat', 'DKI Jakarta'], dari: 'Bekasi' },
  { id: 'u3', judul: 'Haruskah kuota internet belajar untuk mahasiswa kembali disubsidi?', komisi: 'Komisi I', support: 37, provinces: ['Sulawesi Selatan', 'Papua'], dari: 'Makassar' },
  { id: 'u4', judul: 'Perlukah pengelola kos wajib memasang APAR dan jalur evakuasi yang jelas sebelum boleh beroperasi di kota-kota besar Indonesia?', komisi: 'Komisi V', support: 128, provinces: ['DI Yogyakarta', 'Jawa Tengah', 'Jawa Timur', 'Bali', 'Sumatera Barat', 'Riau'], dari: 'Yogyakarta', cek: true },
];

const dapil: Dapil[] = [
  { id: 'jabar7', nama: 'Jawa Barat VII', prov: 'Jawa Barat', kab: ['Kab. Bekasi', 'Kab. Purwakarta', 'Kab. Karawang'] },
  { id: 'jabar6', nama: 'Jawa Barat VI', prov: 'Jawa Barat', kab: ['Kota Bekasi', 'Kota Depok'] },
  { id: 'ntt2', nama: 'NTT II', prov: 'Nusa Tenggara Timur', kab: ['Kota Kupang', 'Kab. Kupang', 'Kab. Sumba Timur'] },
  { id: 'jateng5', nama: 'Jawa Tengah V', prov: 'Jawa Tengah', kab: ['Kota Surakarta', 'Kab. Sukoharjo', 'Kab. Klaten'] },
];

const NAMA = ['Ayu Lestari', 'Bayu Saputra', 'Citra Maharani', 'Dimas Pratama', 'Eka Wulandari', 'Fajar Nugroho', 'Gilang Ramadhan', 'Hana Puspita'];
const KOM = ['Komisi X', 'Komisi IX', 'Komisi IV', 'Komisi V'];
const DAPIL_PROV = new Set(dapil.map(d => d.prov));

const wakil: Wakil[] = [
  { id: 'w1', nama: 'Dr. Arman Wibisana', fraksi: 'Fraksi Contoh A', komisi: 'Komisi X', dapil: 'jabar7', tagih: 1284 },
  { id: 'w2', nama: 'Sekar Ayuningtyas', fraksi: 'Fraksi Contoh B', komisi: 'Komisi IX', dapil: 'jabar7', tagih: 642 },
  { id: 'w3', nama: 'Hendrik Manafe', fraksi: 'Fraksi Contoh C', komisi: 'Komisi IV', dapil: 'ntt2', tagih: 310 },
  { id: 'w4', nama: 'Maria Ndun', fraksi: 'Fraksi Contoh A', komisi: 'Komisi V', dapil: 'ntt2', tagih: 87 },
  { id: 'w5', nama: 'Bagus Prasetyo', fraksi: 'Fraksi Contoh D', komisi: 'Komisi X', dapil: 'jateng5', tagih: 455 },
  { id: 'w6', nama: 'Nadia Rahmawati', fraksi: 'Fraksi Contoh B', komisi: 'Komisi IV', dapil: 'jabar6', tagih: 199 },
  // dapil cadangan: dua wakil fiktif untuk tiap provinsi yang belum punya data dapil
  ...PROV.flatMap((p, i) => DAPIL_PROV.has(p) ? [] : [0, 1].map(k => ({
    id: `wx${i}-${k}`, nama: `${NAMA[(i * 2 + k) % NAMA.length]} (fiktif)`, fraksi: `Fraksi Contoh ${'ABCD'[(i + k) % 4]}`,
    komisi: KOM[(i + k) % 4], dapil: `x-${p}`, tagih: 40 + ((i * 37 + k * 11) % 300),
  }))),
];

const risalah: Risalah[] = [
  { id: 'r18', sid: 's18', status: 'belum', komisi: 'Komisi IV', hasil: 'kuat', angka: { s: 6512, c: 2108, t: 1880 }, prov: 38,
    teks: 'Setiap kelurahan wajib menyediakan ruang hijau terbuka publik minimal 0,5 hektare dalam 5 tahun, boleh gabungan antar-RW.',
    minoritas: ['Lahan di pusat kota mahal; perlu skema tukar lahan atau atap hijau.'],
    linimasa: [['dikirim', '3 Des 2026'], ['diterima', '5 Des 2026']], hariBelum: 15 },
  { id: 'r17', sid: null, judul: 'Larangan penahanan ijazah oleh pemberi kerja', status: 'dijawab', komisi: 'Komisi IX', hasil: 'kuat', angka: { s: 8120, c: 950, t: 430 }, prov: 36,
    teks: 'Pemberi kerja dilarang menahan ijazah asli pekerja dengan alasan apa pun.', minoritas: [],
    linimasa: [['dikirim', '2 Nov 2026'], ['diterima', '4 Nov 2026'], ['dijawab', '28 Nov 2026']],
    jawaban: 'Komisi IX akan memasukkan larangan ini ke pembahasan revisi UU Ketenagakerjaan masa sidang berikutnya.' },
  { id: 'r16', sid: null, judul: 'Kuota afirmasi beasiswa untuk daerah 3T', status: 'diterima', komisi: 'Komisi X', hasil: 'mufakat', angka: { s: 4100, c: 1500, t: 2300 }, prov: 34,
    teks: 'Minimal 20% kuota beasiswa nasional untuk pelajar dari daerah 3T.', minoritas: ['Kuota sebaiknya berbasis ekonomi keluarga, bukan wilayah.'],
    linimasa: [['dikirim', '10 Nov 2026'], ['diterima', '13 Nov 2026']], hariBelum: 37 },
  { id: 'r15', sid: null, judul: 'Data pribadi pelamar kerja dihapus setelah 6 bulan', status: 'dikirim', komisi: 'Komisi I', hasil: 'mufakat', angka: { s: 3010, c: 900, t: 1700 }, prov: 31,
    teks: 'Perusahaan wajib menghapus data pelamar yang tidak diterima paling lambat 6 bulan.', minoritas: [],
    linimasa: [['dikirim', '18 Des 2026']], hariBelum: 2 },
];

export const DEMO = { PROV, sidang, pendapat, usulan, dapil, wakil, risalah, otp: '482913' as const };

export function kabkotaOf(prov: string): string[] {
  const k = dapil.filter(d => d.prov === prov).flatMap(d => d.kab);
  return k.length ? k : [`Kota contoh di ${provLabel(prov)}`, `Kabupaten contoh di ${provLabel(prov)}`];
}
export function dapilOf(prov: string, kab: string): string {
  return dapil.find(d => d.prov === prov && d.kab.includes(kab))?.id ?? `x-${prov}`;
}
export function dapilName(id: string): string {
  return dapil.find(d => d.id === id)?.nama ?? `${provLabel(id.replace(/^x-/, ''))} I (contoh)`;
}
export const wakilOf = (dapilId: string): Wakil[] => wakil.filter(w => w.dapil === dapilId);
export const wakilById = (id: string): Wakil | undefined => wakil.find(w => w.id === id);
export const sidangById = (id: string): Sidang => sidang.find(s => s.id === id) ?? sidang[0];
export const risalahById = (id: string): Risalah => risalah.find(r => r.id === id) ?? risalah[0];
export const judulRisalah = (r: Risalah): string => r.judul ?? (r.sid ? sidangById(r.sid).judul : 'Risalah');
