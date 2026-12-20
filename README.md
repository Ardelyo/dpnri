# DPN RI — Dewan Perwakilan Netizen (demo)

Tempat anak muda Indonesia bermusyawarah per provinsi, lalu mengawal hasilnya sampai ke DPR: risalah dikirim ke komisi yang membidangi, dan setiap warga bisa menagih wakil dari dapilnya sendiri.

> **DEMO — data fiktif, tanpa backend.** Kode OTP demo: **`482913`** (tidak ada SMS yang dikirim). Nama anggota DPR, fraksi, dapil, angka suara, dan pendapat semuanya contoh. Data warga hanya disimpan di `localStorage` perangkatmu (kunci `dpn-demo-v1`). DPN **bukan** lembaga negara, dan hasilnya bukan survei representatif.

## Menjalankan

```bash
npm ci
npm run dev        # pengembangan
npm run typecheck  # tsc --noEmit
npm test           # vitest + jsdom
npm run build      # satu file HTML di dist/
```

Stack: React 19, Vite 7, TypeScript strict, Zustand 5 (+ persist), Vitest + Testing Library. Tema visual "Sidang Malam" (Bricolage Grotesque + Plus Jakarta Sans).

## Alur dan menu

| Menu | Isi |
|---|---|
| **Peta** | Layar pertama. 38 kursi (satu per provinsi, barat → timur) atau peta; warna = sikap terbanyak, < 30 suara = netral bergaris. |
| **Sidang** | Tiga tahap: dengar pendapat (sikap + alasan ≥ 20 karakter), rumusan (nilai butir; titik temu bila ≥ 60% di kubu setuju **dan** tolak), putusan (mufakat ≥ 2/3, kuat ≥ 80%). |
| **Usulan** | Topik sidang berikutnya: 100 dukungan dari ≥ 5 provinsi, lalu cek admin. |
| **Jejak** | Risalah yang dikirim ke komisi, statusnya, dan tombol **Tagih wakilku** (kartu untuk dibagikan + hitungan publik; DPN tidak mengirim pesan atas namamu). |
| **Aku** | Domisili, dapil, wakil, riwayat. |

Membaca selalu bebas. Bersuara, mengusulkan, dan menagih meminta masuk (nomor HP + OTP); setelah masuk kamu kembali ke layar dan aksi yang sama. Satu nomor, satu suara per sidang (bisa diubah sampai tahap ditutup).

## Struktur

- `src/domain/` aturan main murni (`rules.ts`) dan tipe
- `src/data/` data contoh (`demo.ts`) dan jalur SVG 38 provinsi (`mapPaths.ts`)
- `src/store/app.ts` satu store: navigasi (tanpa router, tersambung ke tombol kembali browser), login, semua suara, toast
- `src/ui/` primitif: peta, ruang kursi, bar sikap, cangkang aplikasi
- `src/screens/` satu komponen per layar (18), dikelompokkan per menu
- `src/styles/malam.css` token dan gaya tema Sidang Malam
- `docs/` catatan lama (rencana awal, uji grid)

## Peta jalan

1. Backend minimum: OTP lewat SMS sungguhan, tabel suara dengan constraint unik `(nomor, sidang)` dan RLS, risalah dan hitungan tagih dihitung di server.
2. Moderasi dan anti-abuse di server (rate limit, deteksi nomor massal).
3. Data dapil dan anggota DPR resmi, kebijakan privasi sesuai UU PDP, halaman publik per sidang.
