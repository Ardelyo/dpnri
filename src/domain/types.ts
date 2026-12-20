export type Stance = 's' | 'c' | 't';
export type Tally = { s: number; c: number; t: number };
export type Stage = 'dengar' | 'rumusan' | 'putusan' | 'selesai';
export type Verdict = 'kuat' | 'mufakat' | 'belum';

export interface Butir { id: string; teks: string; proS: number; proT: number }
export interface Sidang {
  id: string; no: number; stage: Stage; hari: number; komisi: string; judul: string; ringkas: string;
  bias: [number, number, number]; seed: number; butir?: Butir[]; rumusan?: string;
}
export interface Pendapat {
  id: string; sid: string; nama: string; prov: string; sikap: Stance; teks: string; dukung: number;
  lintas?: boolean; hidden?: string;
}
export interface Usulan {
  id: string; judul: string; komisi: string; support: number; provinces: string[]; dari: string;
  cek?: boolean; saya?: boolean;
}
export interface Dapil { id: string; nama: string; prov: string; kab: string[] }
export interface Wakil { id: string; nama: string; fraksi: string; komisi: string; dapil: string; tagih: number }
export type RisalahStatus = 'dikirim' | 'diterima' | 'belum' | 'dijawab';
export interface Risalah {
  id: string; sid: string | null; judul?: string; status: RisalahStatus; komisi: string; hasil: Verdict;
  angka: Tally; prov: number; teks: string; minoritas: string[]; linimasa: [string, string][];
  jawaban?: string; hariBelum?: number;
}

export type ScreenId =
  | 'peta' | 'peta-prov'
  | 'masuk-hp' | 'masuk-otp' | 'masuk-domisili' | 'masuk-nama'
  | 'sidang-list' | 'sidang-dengar' | 'sidang-rumusan' | 'sidang-putusan' | 'sidang-lapor'
  | 'usulan-list' | 'usulan-tulis'
  | 'jejak-list' | 'jejak-detail' | 'tagih-kartu' | 'wakil-detail'
  | 'aku';
export type TabId = 'peta' | 'sidang' | 'usulan' | 'jejak' | 'aku';
