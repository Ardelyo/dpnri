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
  sikap: {}, butir: {}, putusan: {}, dukungP: [], dukungU: [], usulanSaya: [], tagihan: [], lapor_: [], toast: null,
});

let historyBound = false;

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
      if (historyBound) {
        if (opts.replace) history.replaceState({ dpn: id }, '');
        else history.pushState({ dpn: id }, '');
      }
      if (typeof window !== 'undefined') window.scrollTo?.(0, 0);
    },
    back() {
      const s = get();
      const prev = s.stack[s.stack.length - 1];
      if (prev) set({ cur: prev.id, params: prev.params, stack: s.stack.slice(0, -1), next: isMasuk(prev.id) ? s.next : null });
      else if (s.cur !== 'peta') set({ cur: 'peta', params: {}, stack: [], next: null });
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
      set({ auth, next: null, stack: n?.stack ?? [] });
      if (n) {
        get().go(n.id, n.params, { replace: true });
        if (n.act) (get()[n.act.name] as (...a: string[]) => void)(...n.act.args);
      } else get().go('peta');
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
      set({ ...initialData() });
      get().go('peta');
      get().notify('Kamu sudah keluar.');
    },
    setSid(sid) { set({ sid }); },

    kirimSikap(sid, k, text) {
      if (!need('kirimSikap', [sid, k, text])) return;
      const prev = get().sikap[sid];
      set({ sikap: { ...get().sikap, [sid]: { k, text: text.trim() } } });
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
  storage: createJSONStorage(() => localStorage),
  partialize: s => ({ auth: s.auth, sid: s.sid, sikap: s.sikap, butir: s.butir, putusan: s.putusan, dukungP: s.dukungP, dukungU: s.dukungU, usulanSaya: s.usulanSaya, tagihan: s.tagihan, lapor_: s.lapor_ }),
}));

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
  history.replaceState({ dpn: useApp.getState().cur }, '');
  const onPop = () => {
    const s = useApp.getState();
    if (s.stack.length) s.back();
    else if (s.cur !== 'peta') s.go('peta', {}, { replace: true });
  };
  window.addEventListener('popstate', onPop);
  return () => { window.removeEventListener('popstate', onPop); historyBound = false; };
}
