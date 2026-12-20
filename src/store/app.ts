import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { ScreenId, Stance, Tally, Usulan, Wakil } from '../domain/types';
import { usulanReady } from '../domain/rules';
import { DEMO, dapilOf, provLabel, suaraSidang, wakilById } from '../data/demo';

export type Params = Record<string, string>;
export interface Nav { id: ScreenId; params: Params }
export type ActName = 'kirimSikap' | 'kirimPutusan' | 'nilaiButir' | 'dukungPendapat' | 'dukungUsulan' | 'tulisUsulan' | 'tagih' | 'lapor' | 'provSet';
export interface Next { id: ScreenId; params: Params; act?: { name: ActName; args: string[] }; stack: Nav[] }
export interface Auth { phone: string; name: string; prov: string; kab: string; dapil: string }
export interface LoginDraft { phone: string; otp: string; prov: string; kab: string; name: string }
export type ButirVote = 'setuju' | 'ubah' | 'tolak';

export const STORAGE_KEY = 'dpn-demo-v1';
export const ROOTS: ScreenId[] = ['peta', 'sidang-list', 'usulan-list', 'jejak-list', 'aku'];
const isMasuk = (id: ScreenId) => id.startsWith('masuk-');

interface Data {
  cur: ScreenId; params: Params; stack: Nav[]; next: Next | null;
  auth: Auth | null; login: LoginDraft; sid: string;
  sikap: Record<string, { k: Stance; text: string }>;
  butir: Record<string, ButirVote>;
  putusan: Record<string, Stance>;
  dukungP: string[]; dukungU: string[]; usulanSaya: Usulan[]; tagihan: string[]; lapor_: string[];
  toast: { msg: string; n: number } | null;
  draf: Record<string, { k?: Stance; text: string }>;
}
interface Actions {
  go(id: ScreenId, params?: Params, opts?: { replace?: boolean }): void;
  back(): void;
  notify(msg: string): void;
  requireLogin(name?: ActName, args?: string[]): boolean;
  setLogin(patch: Partial<LoginDraft>): void;
  verifyOtp(): boolean;
  finishLogin(): void;
  ubahDomisili(prov?: string): void;
  logout(): void;
  setSid(sid: string): void;
  setDraf(sid: string, d: { k?: Stance; text: string } | null): void;
  kirimSikap(sid: string, k: Stance, text: string): void;
  nilaiButir(key: string, v: ButirVote): void;
  kirimPutusan(sid: string, k: Stance): void;
  dukungPendapat(pid: string): void;
  dukungUsulan(uid: string): void;
  tulisUsulan(judul: string, komisi: string): void;
  tagih(rid: string, wid: string): boolean;
  lapor(pid: string, alasan: string): void;
  provSet(prov: string): void;
}
export type AppState = Data & Actions;

const emptyLogin = (): LoginDraft => ({ phone: '', otp: '', prov: '', kab: '', name: '' });
const initialData = (): Data => ({
  cur: 'peta', params: {}, stack: [], next: null, auth: null, login: emptyLogin(), sid: 's21',
  sikap: {}, butir: {}, putusan: {}, dukungP: [], dukungU: [], usulanSaya: [], tagihan: [], lapor_: [], toast: null, draf: {},
});

let historyBound = false;
/** Berapa langkah riwayat browser yang sedang kita mundurkan sendiri, dan apa yang dijalankan sesudahnya. */
let skipPop = false;
let afterPop: (() => void) | null = null;
const histState = () => ({ dpn: useApp.getState().cur, i: useApp.getState().stack.length });
/** Operasi riwayat yang menunggu: selama kita memundurkan riwayat sendiri, push/replace berikutnya diantrekan. */
const queue: (() => void)[] = [];
const hist = (op: () => void) => { if (!historyBound) return; if (skipPop) queue.push(op); else op(); };
// Isi entri diambil saat navigasi terjadi, bukan saat antrean dijalankan.
const replaceH = () => { const st = histState(); hist(() => history.replaceState(st, '')); };
const pushH = () => { const st = histState(); hist(() => history.pushState(st, '')); };
const replacer = () => { const st = histState(); return () => history.replaceState(st, ''); };
/** Mundurkan riwayat browser n langkah (asinkron), lalu jalankan `then`. */
function rewind(n: number, then?: () => void): void {
  hist(() => {
    if (n <= 0) { then?.(); return; }
    skipPop = true; afterPop = then ?? null;
    history.go(-n);
  });
  if (!historyBound) then?.();
}
function landed(): void {
  skipPop = false;
  const f = afterPop; afterPop = null; f?.();
  while (queue.length && !skipPop) queue.shift()!();
}

export const useApp = create<AppState>()(persist((set, get) => {
  /** Minta masuk; aksi dan layar sekarang dicatat untuk diulang setelah masuk. */
  const need = (name: ActName, args: string[]) => get().requireLogin(name, args);

  return {
    ...initialData(),

    go(id, params = {}, opts = {}) {
      const s = get();
      const root = ROOTS.includes(id);
      const stack = root ? [] : opts.replace ? s.stack : [...s.stack, { id: s.cur, params: s.params }];
      set({ cur: id, params, stack, next: isMasuk(id) ? s.next : null });
      // Riwayat browser selalu sejajar: kedalaman = panjang tumpukan + 1.
      if (root) rewind(s.stack.length, historyBound ? replacer() : undefined);
      else if (opts.replace) replaceH();
      else pushH();
      if (typeof window !== 'undefined') window.scrollTo?.(0, 0);
    },
    back() {
      if (historyBound && get().stack.length) {
        if (skipPop) { backState(); rewind(1, replacer()); return; } // riwayat sedang dimundurkan: layar dulu, riwayat menyusul
        history.back(); return; // popstate yang memundurkan layar
      }
      backState();
      replaceH();
    },
    notify(msg) { set({ toast: { msg, n: (get().toast?.n ?? 0) + 1 } }); },

    requireLogin(name, args = []) {
      const s = get();
      if (s.auth) return true;
      const next: Next = { id: s.cur, params: s.params, stack: s.stack, act: name ? { name, args } : undefined };
      set({ next, login: emptyLogin() });
      get().go('masuk-hp');
      set({ next });
      get().notify('Masuk dulu untuk bersuara. Setelah itu kamu kembali ke sini.');
      return false;
    },
    setLogin(patch) { set({ login: { ...get().login, ...patch } }); },
    verifyOtp() {
      const s = get();
      if (s.login.otp !== DEMO.otp) return false;
      const provArg = s.next?.act?.name === 'provSet' ? s.next.act.args[0] : '';
      if (provArg) set({ login: { ...s.login, prov: provArg } });
      get().go('masuk-domisili', {}, { replace: true });
      return true;
    },
    finishLogin() {
      const s = get(), L = s.login;
      const auth: Auth = { phone: s.auth?.phone || L.phone, name: L.name.trim() || s.auth?.name || '', prov: L.prov, kab: L.kab, dapil: dapilOf(L.prov, L.kab) };
      const n = s.next;
      if (!n) { set({ auth, next: null }); get().go('peta'); return; }
      // Kembali ke layar asal; layar-layar masuk dibuang dari riwayat browser, lalu aksi diulang.
      set({ auth, next: null, cur: n.id, params: n.params, stack: n.stack });
      const land = replacer();
      rewind(s.stack.length - n.stack.length, () => {
        if (historyBound) land();
        if (n.act) (get()[n.act.name] as (...a: string[]) => void)(...n.act.args);
      });
    },
    ubahDomisili(prov) {
      const s = get();
      if (!s.auth) { s.requireLogin(); return; }
      const same = !prov || prov === s.auth.prov;
      set({ login: { phone: s.auth.phone, otp: '', prov: prov || s.auth.prov, kab: same ? s.auth.kab : '', name: s.auth.name } });
      const next: Next = { id: s.cur, params: s.params, stack: s.stack };
      get().go('masuk-domisili');
      set({ next });
    },
    logout() {
      const { cur, params, stack } = get();
      set({ ...initialData(), cur, params, stack });
      get().go('peta');
      get().notify('Kamu sudah keluar.');
    },
    setSid(sid) { set({ sid }); },
    setDraf(sid, d) {
      const draf = { ...get().draf };
      if (d) draf[sid] = d; else delete draf[sid];
      set({ draf });
    },

    kirimSikap(sid, k, text) {
      if (!need('kirimSikap', [sid, k, text])) return;
      const prev = get().sikap[sid];
      set({ sikap: { ...get().sikap, [sid]: { k, text: text.trim() } } });
      get().setDraf(sid, null);
      const prov = provLabel(get().auth!.prov);
      get().notify(prev && prev.k === k ? 'Sikapmu tidak berubah.' : `Tangan terangkat. Kursi ${prov} ikut menghitung.`);
    },
    nilaiButir(key, v) {
      if (!need('nilaiButir', [key, v])) return;
      set({ butir: { ...get().butir, [key]: v } });
    },
    kirimPutusan(sid, k) {
      if (!need('kirimPutusan', [sid, k])) return;
      const changed = get().putusan[sid] !== k;
      set({ putusan: { ...get().putusan, [sid]: k } });
      get().notify(changed ? 'Suaramu tercatat.' : 'Suaramu tidak berubah.');
    },
    dukungPendapat(pid) {
      if (!need('dukungPendapat', [pid])) return;
      const d = get().dukungP;
      set({ dukungP: d.includes(pid) ? d.filter(x => x !== pid) : [...d, pid] });
    },
    dukungUsulan(uid) {
      if (!need('dukungUsulan', [uid])) return;
      if (!get().dukungU.includes(uid)) set({ dukungU: [...get().dukungU, uid] });
      const u = [...get().usulanSaya, ...DEMO.usulan].find(x => x.id === uid);
      get().notify(u && usulanReady(usulanState(get(), u)) ? 'Usulan ini mencapai syarat. Menunggu cek admin.' : 'Dukunganmu tercatat.');
    },
    tulisUsulan(judul, komisi) {
      if (!need('tulisUsulan', [judul, komisi])) return;
      const s = get();
      const u: Usulan = { id: `ux${s.usulanSaya.length}`, judul: judul.trim(), komisi, support: 0, provinces: [], dari: s.auth!.kab, saya: true };
      set({ usulanSaya: [u, ...s.usulanSaya] });
      get().go('usulan-list');
      get().notify('Usulanmu tayang. Ajak 100 orang dari 5 provinsi mendukung.');
    },
    tagih(rid, wid) {
      if (!need('tagih', [rid, wid])) return false;
      const s = get(), w = wakilById(wid);
      if (!w || w.dapil !== s.auth!.dapil) { get().notify('Wakil ini bukan dari dapilmu.'); return false; }
      const key = `${rid}:${wid}`;
      const fresh = !s.tagihan.includes(key);
      if (fresh) set({ tagihan: [...s.tagihan, key] });
      get().go('tagih-kartu', { rid, wid });
      get().notify(fresh ? 'Tagihanmu tercatat.' : 'Kamu sudah menagih wakil ini.');
      return fresh;
    },
    lapor(pid, _alasan) {
      if (!need('lapor', [pid, _alasan])) return;
      if (!get().lapor_.includes(pid)) set({ lapor_: [...get().lapor_, pid] });
      get().back();
      get().notify('Laporan terkirim. Terima kasih.');
    },
    provSet(prov) {
      get().notify(`Provinsimu tercatat: ${provLabel(get().auth?.prov || prov)}`);
    },
  };
}, {
  name: STORAGE_KEY,
  version: 1,
  storage: createJSONStorage(() => localStorage),
  migrate: persisted => persisted as Partial<Data>,
  merge: (persisted, current) => ({ ...current, ...sanitize(persisted) }),
  partialize: s => ({ auth: s.auth, sid: s.sid, sikap: s.sikap, butir: s.butir, putusan: s.putusan, dukungP: s.dukungP, dukungU: s.dukungU, usulanSaya: s.usulanSaya, tagihan: s.tagihan, lapor_: s.lapor_ }),
}));

/** Mundur satu layar di tumpukan aplikasi (tanpa menyentuh riwayat browser). */
function backState(): void {
  const s = useApp.getState();
  const prev = s.stack[s.stack.length - 1];
  if (prev) useApp.setState({ cur: prev.id, params: prev.params, stack: s.stack.slice(0, -1), next: isMasuk(prev.id) ? s.next : null });
  else if (s.cur !== 'peta') useApp.setState({ cur: 'peta', params: {}, stack: [], next: null });
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const isStance = (v: unknown): v is Stance => v === 's' || v === 'c' || v === 't';
const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
const pick = <T,>(v: unknown, ok: (x: unknown) => x is T): Record<string, T> =>
  isObj(v) ? Object.fromEntries(Object.entries(v).filter(([, x]) => ok(x))) as Record<string, T> : {};

/** Data dari localStorage tidak dipercaya: tiap field dicek, yang rusak kembali ke bawaan. */
export function sanitize(raw: unknown): Partial<Data> {
  if (!isObj(raw)) return {};
  const a = raw.auth;
  const auth = isObj(a) && ['phone', 'name', 'prov', 'kab', 'dapil'].every(k => typeof a[k] === 'string') && DEMO.PROV.includes(a.prov as string)
    ? (a as unknown as Auth) : null;
  const usulanSaya = Array.isArray(raw.usulanSaya)
    ? raw.usulanSaya.filter((u): u is Usulan => isObj(u) && typeof u.id === 'string' && typeof u.judul === 'string' && typeof u.komisi === 'string'
      && typeof u.support === 'number' && Array.isArray(u.provinces) && typeof u.dari === 'string')
    : [];
  return {
    auth,
    sid: typeof raw.sid === 'string' && DEMO.sidang.some(x => x.id === raw.sid) ? raw.sid : 's21',
    sikap: pick(raw.sikap, (x): x is { k: Stance; text: string } => isObj(x) && isStance(x.k) && typeof x.text === 'string'),
    butir: pick(raw.butir, (x): x is ButirVote => x === 'setuju' || x === 'ubah' || x === 'tolak'),
    putusan: pick(raw.putusan, isStance),
    dukungP: strArr(raw.dukungP), dukungU: strArr(raw.dukungU), tagihan: strArr(raw.tagihan), lapor_: strArr(raw.lapor_),
    usulanSaya,
  };
}

/** Untuk tes dan tombol reset: kembalikan semua ke keadaan awal. */
export function resetApp(): void {
  useApp.setState(initialData());
  localStorage.removeItem(STORAGE_KEY);
}

/** Suara sidang + sikap warga yang sedang masuk (dihitung sekali per sidang). */
export function suaraOf(s: Pick<Data, 'auth' | 'sikap'>, sid: string): Record<string, Tally> {
  const base = suaraSidang(sid);
  const mine = s.sikap[sid];
  if (!s.auth || !mine || !base[s.auth.prov]) return base;
  const v = base[s.auth.prov];
  return { ...base, [s.auth.prov]: { ...v, [mine.k]: v[mine.k] + 1 } };
}

/** Dukungan usulan + dukunganmu (provinsimu ikut dihitung). */
export function usulanState(s: Pick<Data, 'auth' | 'dukungU'>, u: Usulan): { support: number; provinces: string[]; nprov: number; mine: boolean } {
  const mine = s.dukungU.includes(u.id);
  const provinces = mine && s.auth ? [...u.provinces, s.auth.prov] : u.provinces;
  return { support: u.support + (mine ? 1 : 0), provinces, nprov: new Set(provinces).size, mine };
}

/** Jumlah warga yang menagih wakil ini: data + kamu (sekali, apa pun risalahnya). */
export function tagihCount(s: Pick<Data, 'tagihan'>, w: Wakil): number {
  return w.tagih + (s.tagihan.some(k => k.endsWith(`:${w.id}`)) ? 1 : 0);
}

/** Sambungkan tombol kembali browser/ponsel ke navigasi aplikasi. */
export function bindHistory(): () => void {
  historyBound = true;
  history.replaceState(histState(), '');
  const onPop = (e: PopStateEvent) => {
    if (skipPop) { landed(); return; }
    const s = useApp.getState();
    const i = typeof e.state?.i === 'number' ? e.state.i : -1;
    if (i > s.stack.length) { rewind(i - s.stack.length); return; } // tombol maju: abaikan
    if (s.stack.length) backState();
    else if (s.cur !== 'peta') s.go('peta', {}, { replace: true });
  };
  window.addEventListener('popstate', onPop);
  return () => { window.removeEventListener('popstate', onPop); historyBound = false; skipPop = false; afterPop = null; queue.length = 0; };
}
