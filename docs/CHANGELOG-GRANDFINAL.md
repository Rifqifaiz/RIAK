# CHANGELOG — Revisi Grand Final (The 10th Open Innovation 2026)

Basis: tag `riak-1.0` ("RIAK 1.0"). Acuan: *RIAK Dokumen Induk Final*, *RIAK Final Pitch Deck*, dan prompt "Revisi SIAK 1.0" (BAGIAN A + BAGIAN B).
Semua perubahan hanya menambah/mengubah; logika `src/engine/backtest2021.ts`, `scripts/backtest_2021.py`, dan tesnya tidak disentuh. Tes lama tetap lulus.

## Langkah & berkas

| # | Langkah | Berkas utama |
|---|---|---|
| 1 | Tagline & identitas | `src/content/brand.ts` (+tes), `Login.tsx`, `WaterDropSplash.tsx`, `Footer.tsx`, `Beranda.tsx`, `docs/SPEC.md` §0 |
| 2 | Data & mesin | `public/data/disease_modules.json`, `public/data/demo_paket_kebutuhan.json` (dibuat oleh `scripts/gen_demo_paket.py`), `src/engine/bwbObat.ts`, `src/engine/paketKebutuhan.ts`, `src/engine/dampak2021.ts`, `src/data/modules.ts`, `src/types/index.ts` (+tes) |
| 3 | Store skenario & menu 5 pola | `src/store/scenario.ts` (+tes), `Navbar.tsx`, `App.tsx`, `ModulIcon.tsx`, `useModules.ts` |
| 4–6 | Beranda, Lima Pola (`/pola`), RADAR | `Beranda.tsx`, `Illustrations.tsx`, `PolaPenyakit.tsx`, `Radar.tsx` |
| 8 | RESPONS | `Respons.tsx`, `components/respons/TampilanRS.tsx` (isi lama), `components/respons/FaskesPrimer.tsx`, `CommonUi.tsx` (`TimelineBwb.labelAkhir`) |
| 9 | Peta Riak & Simulator | `BannerModePandemi.tsx`, `PetaRiak.tsx`, `Simulator.tsx` |
| 10 | Latihan | `Latihan.tsx` |
| 11 | Studi Kasus | `components/studi/TanpaDenganRiak.tsx`, `StudiKasus.tsx` |
| 12 | Metodologi | `components/metodologi/DasarRumus.tsx`, `components/metodologi/ArsitekturModel.tsx`, `Metodologi.tsx` |
| 13 | Tentang & Footer | `components/tentang/BagianTentang.tsx`, `src/content/tim.ts`, `Tentang.tsx`, `Footer.tsx`, `docs/SPEC.md` |
| 14 | Tes larangan & dokumen | `src/content/forbiddenCopy.test.ts`, `CLAUDE.md`, `docs/SPEC.md` §17, berkas ini |
| B | Mutasi stok antarfaskes | `demo_paket_kebutuhan.json` (jalur mutasi, cadangan donor), `src/engine/mutasi.ts` (+tes), `src/engine/mutasiPaket.ts`, `components/respons/UsulanMutasi.tsx`, `FaskesPrimer.tsx`, `Latihan.tsx`, `DasarRumus.tsx` (`JalurMutasi`), `BagianTentang.tsx`, `Beranda.tsx` |

## Keputusan tafsiran

### Atas arahan tim (menimpa prompt MD)
1. **Afiliasi apt. Marwan Fikri Arsyad = Dinas Kesehatan** (MD menulis Puskesmas Kembangan). Diterapkan di validasi lapangan. Baris wawancara di daftar pustaka juga memakai "Dinas Kesehatan", bukan "Puskesmas Kembangan".
2. **Angka keuangan mengikuti Final Pitch Deck slide 11–12** (MD A.14.6 melarang NPV/ROI/PBP/SROI):
   - TAM Rp377 miliar, SAM Rp62 miliar, SOM Rp1,1 miliar.
   - Biaya investasi awal Rp304 jt (Rp304.932.500), NPV Rp347 jt (diskonto 9,73%), ROI 35,38%, PBP 1,83 tahun, SROI 1:1,37.
   - Sumber pembiayaan: 60% hibah/kompetisi, 30% mitra, 10% internal.
   - Semua berlabel ASUMSI ("proyeksi tim, hipotesis, belum diaudit").
   - Slide 12 menukar label Cost/NPV; yang dipakai: biaya Rp304 jt, NPV Rp347 jt.
   - Skenario realistis 2027–2031 (Rp7,8 M, BEP 2030/2031, kebutuhan dana ±Rp1,4 M) sengaja **tidak** ditampilkan.
3. **Usulan mutasi stok tetap dimasukkan** (BAGIAN B dikerjakan penuh).

### Data & angka
4. `fmtMiliar(..., { bawah: true })` memotong ke bawah untuk rincian komponen, supaya 900 × Rp650 rb = Rp0,585 M tampil "Rp0,58 M" seperti di deck. Total tetap dibulatkan biasa (Rp1,5 M; hemat Rp3,0 M; −67%).
5. `disease_modules.json` mendapat dua bidang tambahan di luar skema MD: `nama_pendek` (label menu/tab) dan `umpan_sinyal` (3 nama sumber sinyal per modul untuk RADAR). Isinya teks dari deck, bukan angka baru.
6. Kapasitas tempat tidur (mis. TT anak pada DBD) tidak dijadikan item stok di data contoh faskes primer. Kapasitas tetap ditangani tampilan RS.
7. Nama narasumber mengikuti deck: "Rezi Riadhi Syahdi, D.Sc." (MD: "Dr. …"). Nama CEO mengikuti deck: "M. Rifqi Faiz". Label bidang Footer mengikuti deck: Farmasi, Kedokteran, Ekonomi, Sistem Informasi.

### Halaman
8. **RESPONS:** isi lama dipindah utuh ke `TampilanRS.tsx`, dengan logika dan tanggal 10 Jun 2021 tetap. Yang berubah hanya teks rumus (`BWB = T_habis/T_penuh − L − S`) dan catatan S = 0.
9. **Metodologi — matriks akses:** kartu "Matriks Akses & Sumber Data Riil" diganti tabel arsitektur A–H (sesuai MD). INACOVID tetap tercantum di daftar pustaka.
10. **Metodologi — daftar pustaka:** sebelumnya belum ada bagian daftar pustaka di web, jadi dibuat baru. Isinya:
    - 13 jurnal dan 13 sumber lembaga dari slide "Daftar Pustaka".
    - Rujukan prototipe lama dengan sitasi persis dari SPEC §16.
11. **Metodologi — model card:** model card hanya mengisi yang sudah diketahui. Akurasi retrospektif dan alarm palsu modul lain ditandai `DataMissing` ("Belum diuji/Belum diukur"), tidak dikarang.
12. **Simulator:** angka opsi lama dibungkus `Angka status="ILUSTRASI"`. Nilainya tidak diubah.
13. **Latihan:**
    - Log awal (oksigen, TT ICU) dipertahankan untuk semua pola.
    - Keputusan yang dicatat setelah BWB mutasi lewat kini tampil "Setelah BWB". Sebelumnya semua baris otomatis "Sebelum BWB".
14. **Tentang:** kartu regulasi lama dan kotak "Jalur Dampak & Nyawa Manusia" (kalimat jujur "tidak mengklaim jumlah nyawa") dipertahankan.

### Mutasi (BAGIAN B)
15. **Tanda tangan fungsi:** `kelebihanStok` mendapat parameter opsional `Ldarurat` (bawaan 2) untuk memeriksa syarat "semua jalur pemberi bukan TERLEWAT".
16. **Cadangan donor:** rata-rata kebutuhan harian dihitung dalam jendela hari ini → pengadaan reguler pemberi tiba.
17. **"Jalur yang masih sempat":** "Mutasi" hanya masuk bila BWB mutasi belum TERLEWAT **dan** ada pemberi. Bila tidak ada pemberi, kolom mutasi tetap menampilkan tanggal & status.
18. **Dengan S = 0:** jalur darurat Puskesmas Contoh B (Infus RL) jatuh 3 Feb 2027 (SIAGA), jadi tidak ada usulan mutasi. Ini sesuai aturan "mutasi bukan pilihan pertama".
19. **Simulasi banjir di Puskesmas Contoh B** (lepto ×3, 21 hari) menghasilkan usulan untuk oralit, doksisiklin, dan zinc.
    - BWB mutasinya sudah lewat 1–2 hari, dan ditampilkan apa adanya (TERLEWAT, "kirim secepatnya").
    - Sisa kekurangan oralit dilaporkan ke Sudin.
20. **Peta kecil usulan mutasi:** dibuat memakai react-leaflet yang sudah ada di bundle, tanpa dependensi baru.
21. **Toast "Draf disalin":** dibuat ringan di dalam kartu usulan, karena belum ada komponen toast. Salin memakai `navigator.clipboard`, dengan cadangan `execCommand`. Tidak ada yang dikirim ke mana pun.

## Belum dikerjakan / catatan
- Push ke `main` (deploy GitHub Pages) menunggu persetujuan tim.
- Kode KFA, ED per batch, umur data, dan parameter klinis masih `DataMissing`/ILUSTRASI. Semuanya menunggu PKS/integrasi dan verifikasi tim klinis.
