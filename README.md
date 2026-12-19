# DPN RI (prototipe konsep)

**Dewan Perwakilan Netizen**: prototipe frontend platform opini publik mobile-first. Pengguna memilih provinsi, memberi suara Setuju/Abstain/Tolak pada "sidang" bersama komentar, lalu melihat hemicycle 38 provinsi, peta, arsip risalah, dan kartu bagikan (DPN vs DPR).

> **Status: DEMO.** Tidak ada backend. Login simulasi, angka suara adalah data contoh, dan semua tersimpan hanya di `localStorage` perangkat. Proyek ini **bukan** lembaga negara dan hasilnya **bukan** survei representatif. "Satu akun, satu suara" belum ditegakkan; itu butuh server (lihat Peta jalan).

## Menjalankan

```bash
npm ci
npm run dev        # pengembangan
npm run typecheck  # tsc --noEmit
npm test           # vitest
npm run build      # satu file HTML di dist/
```

Stack: React 19, Vite 7, Tailwind 4, Zustand 5, TypeScript strict.

## Struktur

- `src/components/*` UI per fitur (Room, Speak, Onboarding, Archive, Map, ShareCard, Settings)
- `src/store/useUserStore.ts` sumber tunggal akun, provinsi, dan riwayat suara (persist manual, divalidasi saat dibaca)
- `src/store/dpnStore.ts` navigasi, sidang aktif, opini (di memori)
- `src/utils/opinion-logic.ts` logika agregasi murni (ada tesnya)
- `docs/` catatan rencana (`plantask.md`, ditulis sebelum migrasi dari Next.js ke Vite) dan uji grid node

## Peta jalan

1. Backend minimum: auth sungguhan, tabel suara dengan constraint unik `(user_id, session_id)` dan RLS, nomor dokumen dibuat di server.
2. Anti-abuse di server (rate limit, deteksi akun massal). Fingerprint/skor perilaku sisi klien sengaja dihapus karena tidak dapat dipercaya.
3. Kebijakan privasi sungguhan (UU PDP), moderasi, halaman publik per sidang.
