import React from 'react';
import { Link } from 'react-router-dom';
import {
  Users, MessageSquareQuote, Route as RouteIcon, Scale, Target, Wallet, ArrowRight, Eye, HeartPulse, Stethoscope, Building, Factory,
} from 'lucide-react';
import { GradientCard } from '../common/CommonUi';
import { Angka } from '../common/Angka';
import { TIM } from '../../content/tim';

const Judul: React.FC<{ ikon: React.ElementType; children: React.ReactNode }> = ({ ikon: Ikon, children }) => (
  <div className="mb-3 flex items-center gap-2 text-sm font-bold text-brand-blue">
    <Ikon className="h-4 w-4" />
    <h3>{children}</h3>
  </div>
);

/* ------------------------------ Tim ------------------------------ */

export const TimRiak: React.FC = () => (
  <GradientCard hoverEffect={false}>
    <Judul ikon={Users}>Tim multidisiplin Universitas Indonesia</Judul>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {TIM.map((t) => (
        <div key={t.nama} className="rounded-xl border border-line bg-surface-2 p-4">
          <span className="text-[10px] font-bold uppercase text-brand-blue">
            {t.jabatan} · {t.bidang}
          </span>
          <h4 className="mt-0.5 font-display text-sm font-bold text-ink">{t.nama}</h4>
          <p className="mt-1 text-xs text-ink-muted">{t.fakultas}</p>
          <p className="mt-2 text-[11px] leading-relaxed text-ink-muted/90">{t.peran}</p>
        </div>
      ))}
    </div>
  </GradientCard>
);

/* ----------------------- Validasi lapangan ----------------------- */

const NARASUMBER: [string, string][] = [
  ['Dr. rer. medic. Putri Bungsu', 'Epidemiolog, FKM UI'],
  ['Rezi Riadhi Syahdi, D.Sc.', 'Direktur Kesejahteraan Kampus UI'],
  ['apt. Marwan Fikri Arsyad', 'Dinas Kesehatan'],
  ['apt. Lathifa Biati Suri', 'Klinik Makara UI'],
  ['apt. Lina Nadhilah', 'Puskesmas Tebet'],
];
const MENTOR = ['dr. Ariel Pradipta', 'Ir. Oskar Riandi', 'Ferie Budiansyah'];
const SUMBER_WAWANCARA = 'Wawancara tim RIAK, Des 2026';
const ANGKA_LAPANGAN: [string, string][] = [
  ['0', 'sistem alarm stok untuk faskes'],
  ['1–2 hari', 'pengadaan darurat, bila stok ada'],
  ['700+', 'aplikasi di Kemenkes, berdiri sendiri'],
  ['Februari', 'puncak lonjakan tiap tahun'],
];

export interface Temuan {
  temuan: string;
  dari: string;
  jawaban: string;
  ke: string;
}
export const TEMUAN: Temuan[] = [
  { temuan: 'Tidak ada alarm stok', dari: 'Makara, Tebet', jawaban: 'BWB obat & BMHP', ke: '/respons' },
  { temuan: 'Lonjakan berulang tiap tahun', dari: 'Tebet', jawaban: 'Siaga 5 pola sepanjang tahun', ke: '/pola' },
  { temuan: 'Yang disiapkan ≠ yang dipakai', dari: 'Makara', jawaban: 'Paket Kebutuhan per Kejadian', ke: '/respons' },
  { temuan: 'Waktu tunggu beda per jalur', dari: 'Makara, Tebet', jawaban: 'Tabel waktu tunggu per jalur', ke: '/metodologi' },
  { temuan: 'Input masih spreadsheet', dari: 'Tebet', jawaban: 'Nol input baru', ke: '/metodologi' },
  { temuan: 'Stok antarwilayah tak terlihat', dari: 'Dir. Kesejahteraan', jawaban: 'Visibilitas lintas faskes + usulan mutasi stok', ke: '/respons' },
  { temuan: 'Tiap penyakit beda pola', dari: 'Epidemiolog', jawaban: 'Model per penyakit + proksi', ke: '/pola' },
];

export const ValidasiLapangan: React.FC = () => (
  <GradientCard hoverEffect={false}>
    <Judul ikon={MessageSquareQuote}>Validasi lapangan</Judul>
    <p className="mb-4 font-display text-lg font-bold text-ink">5 narasumber, 3 mentor: stok baru disiapkan setelah lonjakan datang</p>

    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="space-y-4">
        <div>
          <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-muted">Narasumber</h4>
          <ul className="space-y-1.5 text-xs">
            {NARASUMBER.map(([n, a]) => (
              <li key={n}>
                <span className="font-semibold text-ink">{n}</span> <span className="text-ink-muted">— {a}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-muted">Mentor</h4>
          <p className="text-xs text-ink">{MENTOR.join(' · ')}</p>
        </div>
        <blockquote className="rounded-xl border-l-4 border-brand-pink bg-brand-pink-50/40 p-3 text-sm italic text-ink">
          “Perlu platform yang menyediakan list obat untuk kasus melonjak.”
          <footer className="mt-1 text-[11px] not-italic text-ink-muted">— Apoteker Puskesmas Tebet</footer>
        </blockquote>
      </div>

      <div className="lg:col-span-2">
        <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {ANGKA_LAPANGAN.map(([n, l]) => (
            <div key={l} className="rounded-xl border border-line bg-surface-2 p-3">
              <div className="font-mono text-lg font-extrabold text-ink">
                <Angka nilai={n} status="BERSUMBER" sumber={SUMBER_WAWANCARA} />
              </div>
              <div className="mt-0.5 text-[11px] leading-snug text-ink-muted">{l}</div>
            </div>
          ))}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-surface-2 text-ink-muted">
                <th className="px-3 py-2">#</th>
                <th className="px-3 py-2">Temuan lapangan</th>
                <th className="px-3 py-2">Dari</th>
                <th className="px-3 py-2">Jawaban RIAK</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {TEMUAN.map((t, i) => (
                <tr key={t.temuan}>
                  <td className="px-3 py-2 font-mono text-ink-muted">{i + 1}</td>
                  <td className="px-3 py-2 font-semibold text-ink">{t.temuan}</td>
                  <td className="px-3 py-2 text-ink-muted">{t.dari}</td>
                  <td className="px-3 py-2">
                    <Link to={t.ke} className="inline-flex items-center gap-1 font-semibold text-brand-blue hover:underline">
                      {t.jawaban} <ArrowRight className="h-3 w-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[11px] text-ink-muted">Sumber: wawancara tim RIAK, Desember 2026.</p>
      </div>
    </div>
  </GradientCard>
);

/* ----------------------- Peta jalan pilot ------------------------ */

const FASE = [
  {
    no: 0, waktu: 'Jan–Mar 2027', tkt: 'TKT 4', nama: 'Validasi retrospektif',
    lingkup: 'Desk study provinsi/kota; DBD, ISPA, campak, lepto',
    lolos: 'Peringatan ≥ 2–4 minggu lebih awal dari metode konsumsi; tingkat alarm palsu dilaporkan & diterima tim epidemiologi',
  },
  {
    no: 1, waktu: 'Apr–Jul 2027', tkt: 'TKT 5', nama: 'Living lab',
    lingkup: 'Klinik Makara UI (Depok); DBD, ISPA',
    lolos: 'BWB cocok dengan kejadian stok menipis; apoteker menilai rekomendasi dapat dipakai',
  },
  {
    no: 2, waktu: 'Agu 2027–Mei 2028', tkt: 'TKT 6', nama: 'Pilot kota mode bayangan',
    lingkup: '2–3 puskesmas + 1–2 RS di DKI; DBD & ISPA, lainnya via simulasi',
    lolos: 'Hari kekosongan & pengadaan darurat turun; tabletop pandemi selesai bersama Dinkes',
  },
  {
    no: 3, waktu: 'Jun–Des 2028', tkt: 'TKT 7', nama: 'Operasional terbatas + POC industri',
    lingkup: 'Kota yang sama + 1 PBF/industri; semua modul + BWB Produksi',
    lolos: 'Satu klien industri lolos POC; minimal satu Dinkes bersedia melanjutkan',
  },
  {
    no: 4, waktu: '2029', tkt: 'TKT 8', nama: 'Perluasan',
    lingkup: 'Jabodetabek + 1 kab 3T endemis malaria (+ malaria)',
    lolos: null,
  },
];

export const PetaJalanPilot: React.FC = () => (
  <GradientCard hoverEffect={false}>
    <Judul ikon={RouteIcon}>Peta jalan pilot & kriteria lolos</Judul>
    <p className="mb-4 font-display text-lg font-bold text-ink">Dari data historis ke satu kota: bukti dulu, baru perluasan</p>
    <ol className="grid grid-cols-1 gap-3 md:grid-cols-5">
      {FASE.map((f) => (
        <li key={f.no} className="relative flex flex-col rounded-xl border border-line bg-surface-2 p-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-blue font-mono text-xs font-bold text-white">{f.no}</span>
            <span className="rounded-full bg-brand-blue-50 px-2 py-0.5 font-mono text-[10px] font-bold text-brand-blue">{f.tkt}</span>
          </div>
          <span className="mt-2 font-mono text-[11px] text-ink-muted">{f.waktu}</span>
          <span className="font-bold text-ink">{f.nama}</span>
          <span className="mt-1 leading-snug text-ink-muted">{f.lingkup}</span>
          <div className="mt-3 border-t border-line pt-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">{f.lolos ? 'Lolos bila' : 'Target'}</span>
            <p className="mt-0.5 leading-snug text-ink">{f.lolos ?? 'TKT 9 setelah 1 siklus penuh (tanpa gerbang)'}</p>
          </div>
        </li>
      ))}
    </ol>
    <div className="mt-4 grid grid-cols-1 gap-3 text-xs md:grid-cols-3">
      <div className="rounded-xl border border-line bg-surface p-3">
        <h4 className="font-bold text-ink">Kenapa begini</h4>
        <p className="mt-1 leading-relaxed text-ink-muted">
          DBD & ISPA: uji lapangan · Lepto & campak: data historis · Pandemi: Delta + tabletop · Depok: 5 besar DBD 2024.
        </p>
      </div>
      <div className="rounded-xl border border-line bg-surface p-3">
        <h4 className="flex items-center gap-1.5 font-bold text-ink">
          <Eye className="h-3.5 w-3.5 text-brand-blue" /> Mode bayangan
        </h4>
        <p className="mt-1 leading-relaxed text-ink-muted">
          RIAK berjalan berdampingan tanpa mengubah keputusan, lalu hasilnya dibandingkan dengan kejadian nyata.
        </p>
      </div>
      <div className="rounded-xl border border-line bg-surface p-3">
        <h4 className="font-bold text-ink">Syarat non-teknis</h4>
        <p className="mt-1 leading-relaxed text-ink-muted">
          Komite etik FKUI sejak Fase 0; PKS data dengan DKK UI (Klinik Makara) dan Dinkes/Sudin; penanggung jawab parameter klinis: CMO bersama
          apoteker & epidemiolog.
        </p>
      </div>
    </div>
    <p className="mt-3 text-[11px] italic text-ink-muted">Kriteria adalah usulan tim, disepakati bersama mitra pilot sebelum Fase 0.</p>
  </GradientCard>
);

/* ------------------------ Etika & regulasi ------------------------ */

export const ETIKA: [string, string, string, string][] = [
  ['Privasi', 'UU 27/2022 PDP', 'Aman', "Hanya agregat; data agregat yang tak bisa menelusuri identitas berstatus 'data', bukan 'data pribadi'; tanpa NIK"],
  ['Data pemerintah', 'UU 17/2023 · PP 28/2024', 'Aman', 'Hanya data terpublikasi resmi atau lewat PKS; tidak menjual ulang data Dinkes/faskes'],
  ['Rekam medis elektronik', 'Permenkes 24/2022 · SE 1030/2023', 'Aman', 'Data RME adalah data pribadi spesifik; RIAK hanya menerima agregat lewat Dinkes'],
  ['Persaingan usaha', 'UU 5/1999', 'Perlu dirancang', 'Data tiap klien terpisah; RIAK tidak menjadi perantara pertukaran harga/volume antarpesaing'],
  ['Iklan obat', '—', 'Perlu dirancang', 'Kontrak melarang penargetan iklan obat keras; layanan hanya untuk perencanaan stok'],
  ['Data BMKG', 'Ketentuan BMKG', 'Bersyarat', 'Atribusi wajib; tanpa scraping; PNBP untuk penggunaan komersial'],
  ['Status alat kesehatan', '—', 'Aman', 'Prakiraan logistik, bukan alat diagnosis; dicek ulang bila menyentuh keputusan klinis'],
  ['Operasional platform', 'PSE lingkup privat', 'Wajib diurus', 'Pendaftaran PSE sebelum layanan komersial berjalan'],
  ['Etik penelitian', 'Komite etik FKUI', 'Diajukan', 'Diajukan sejak Fase 0 (persetujuan atau pengecualian data agregat)'],
  ['Komunikasi risiko', '—', 'Dijaga', 'BWB alat kerja internal, tidak diumumkan publik agar tak memicu panic buying; keputusan tetap pada pejabat'],
  ['Mutasi antarfaskes', '—', 'Dijaga', 'Hanya usulan; persetujuan Sudin/Dinkes; cek sumber dana obat; tidak memindahkan stok otomatis'],
  ['Etika proksi', '—', 'Dijaga', 'Proksi hanya tingkat wilayah; tidak pernah menyasar individu atau kelompok orang; selalu diberi label'],
];

export const EtikaRegulasi: React.FC = () => (
  <GradientCard hoverEffect={false}>
    <Judul ikon={Scale}>Etika & regulasi</Judul>
    <div className="mb-4 flex flex-wrap gap-2">
      {['Hanya data agregat', 'Tidak menjual data pemerintah', 'Keputusan tetap pada pejabat'].map((p) => (
        <span key={p} className="rounded-full border border-line bg-surface-2 px-3 py-1 text-xs font-semibold text-ink">
          {p}
        </span>
      ))}
    </div>
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-line bg-surface-2 text-ink-muted">
            <th className="px-3 py-2.5">Aspek</th>
            <th className="px-3 py-2.5">Dasar</th>
            <th className="px-3 py-2.5">Status</th>
            <th className="px-3 py-2.5">Syarat</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {ETIKA.map(([a, d, s, y]) => (
            <tr key={a}>
              <td className="px-3 py-2.5 font-semibold text-ink">{a}</td>
              <td className="px-3 py-2.5 text-ink-muted">{d}</td>
              <td className="px-3 py-2.5">
                <span className="whitespace-nowrap rounded-md border border-line bg-surface px-2 py-0.5 text-[11px] font-semibold text-ink">{s}</span>
              </td>
              <td className="px-3 py-2.5 leading-snug text-ink-muted">{y}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <p className="mt-3 text-[11px] italic text-ink-muted">Analisis regulasi bukan nasihat hukum.</p>
  </GradientCard>
);

/* -------------------- Tujuan, target & dampak -------------------- */

const METRIK: [string, string, string][] = [
  ['Waktu peringatan', 'Hari lebih awal RIAK memberi sinyal dibanding metode konsumsi', '≥ 2–4 minggu'],
  ['Akurasi T_habis', 'Selisih hari T_habis proyeksi vs tanggal stok habis nyata', 'dilaporkan per modul'],
  ['Hari kekosongan obat', 'Jumlah hari obat sasaran kosong di faskes pilot', 'turun vs musim lalu'],
  ['Pengadaan darurat', 'Porsi pengadaan lewat jalur darurat', 'turun vs musim lalu'],
  ['Persiapan sebelum BWB', 'Persentase persiapan dimulai sebelum BWB', '≥ 80%'],
];

const LAPIS_DAMPAK: [React.ElementType, string, string, boolean][] = [
  [HeartPulse, 'Pasien', 'Perawatan tidak tertunda saat lonjakan; obat tersedia dalam bentuk sediaan yang tepat.', false],
  [Stethoscope, 'Tenaga kesehatan', 'Mobilisasi dan persiapan dimulai sebelum faskes penuh.', false],
  [Building, 'Sistem layanan', 'Pengadaan terencana, bukan darurat; obat menumpuk & kedaluwarsa berkurang.', false],
  [Factory, 'Sisi pasokan industri', 'Produksi & distribusi disiapkan sebelum permintaan naik.', true],
];

const URUTAN: [string, string][] = [
  ['Faskes primer', 'Klinik Makara UI, puskesmas: BWB obat & BMHP, Paket Kebutuhan per Kejadian'],
  ['Kota', 'Dinkes/Sudin: visibilitas stok lintas faskes, pengadaan bersama'],
  ['Rumah sakit', 'Kapasitas TT/ICU, O₂, APD, obat terapi saat mode puncak'],
];

export const TujuanDampak: React.FC = () => (
  <GradientCard hoverEffect={false}>
    <Judul ikon={Target}>Tujuan, target terukur & dampak</Judul>
    <p className="mb-4 max-w-3xl text-sm leading-relaxed text-ink">
      Sistem pendukung keputusan yang menghitung BWB per faskes dan per produk, untuk lima pola lonjakan sepanjang tahun dan saat pandemi.
    </p>
    <div className="mb-5 grid grid-cols-1 gap-3 text-xs md:grid-cols-2">
      <div className="rounded-xl border border-line bg-surface-2 p-3">
        <span className="font-bold text-ink">Pembeli (membiayai)</span>
        <p className="mt-1 text-ink-muted">Industri farmasi, PBF, dan jaringan apotek.</p>
      </div>
      <div className="rounded-xl border border-line bg-surface-2 p-3">
        <span className="font-bold text-ink">Pengguna RIAK Faskes</span>
        <p className="mt-1 text-ink-muted">Dinas Kesehatan/Sudin, apoteker puskesmas, RS, dan klinik.</p>
      </div>
    </div>

    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-line bg-surface-2 text-ink-muted">
            <th className="px-3 py-2.5">#</th>
            <th className="px-3 py-2.5">Metrik</th>
            <th className="px-3 py-2.5">Definisi operasional</th>
            <th className="px-3 py-2.5">Target</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {METRIK.map(([m, d, t], i) => (
            <tr key={m}>
              <td className="px-3 py-2.5 font-mono text-ink-muted">{i + 1}</td>
              <td className="px-3 py-2.5 font-semibold text-ink">{m}</td>
              <td className="px-3 py-2.5 text-ink-muted">{d}</td>
              <td className="px-3 py-2.5 font-mono font-semibold">
                <Angka nilai={t} status="ASUMSI" sumber="Target usulan tim, Final Pitch Deck Lampiran A1" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    <h4 className="mb-2 mt-6 text-sm font-bold text-ink">Satu radar, empat lapis perlindungan</h4>
    <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
      {LAPIS_DAMPAK.map(([Ikon, n, d, baru]) => (
        <div key={n} className="rounded-xl border border-line bg-surface p-3">
          <div className="flex items-center gap-2">
            <Ikon className="h-4 w-4 text-brand-blue" />
            <span className="font-bold text-ink">{n}</span>
            {baru && <span className="rounded-full bg-brand-blue px-1.5 py-0.5 text-[9px] font-bold text-white">BARU</span>}
          </div>
          <p className="mt-1.5 leading-relaxed text-ink-muted">{d}</p>
        </div>
      ))}
    </div>

    <h4 className="mb-2 mt-6 text-sm font-bold text-ink">Urutan implementasi</h4>
    <ol className="flex flex-col gap-2 text-xs md:flex-row md:items-stretch">
      {URUTAN.map(([n, d], i) => (
        <li key={n} className="flex flex-1 items-start gap-2 rounded-xl border border-line bg-surface-2 p-3">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-blue font-mono text-[11px] font-bold text-white">
            {i + 1}
          </span>
          <span>
            <span className="block font-bold text-ink">{n}</span>
            <span className="text-ink-muted">{d}</span>
          </span>
        </li>
      ))}
    </ol>
  </GradientCard>
);

/* ------------------ Keberlanjutan (harga = hipotesis) ------------------ */

const SUMBER_HARGA = 'Hipotesis harga, Dokumen Induk 7.4 & Final Pitch Deck slide 11';
const SUMBER_KEUANGAN = 'Proyeksi tim, Final Pitch Deck slide 11–12 (hipotesis, belum diaudit)';

const PAKET: [string, string, string, string][] = [
  ['RIAK Signal', 'Rp90 jt', '/tahun per perusahaan', 'PBF, jaringan apotek, merek OTC menengah'],
  ['RIAK Forecast', 'Rp400 jt', '/tahun per kategori', 'Produsen OTC/musiman, PBF besar'],
  ['RIAK Faskes', 'Rp25–75 jt', '/tahun per kab/kota', 'Dinkes, puskesmas, RS'],
  ['POC retrospektif', 'Rp75 jt', 'dipotong dari tahun pertama', 'Calon klien industri'],
];

const PASAR: [string, string, string][] = [
  ['TAM', 'Rp377 miliar', '248 produsen farmasi, 2.800 distributor, dan 514 kabupaten/kota'],
  ['SAM', 'Rp62 miliar', '75 produsen bermusim, 280 PBF, dan 128 kabupaten/kota di Jawa–Bali'],
  ['SOM', 'Rp1,1 miliar', 'Target 10 Pemda dan 20 RS dalam 3 tahun di Jabodetabek'],
];

const KEUANGAN: [string, string, string][] = [
  ['Biaya investasi awal', 'Rp304 jt', 'Rp304.932.500'],
  ['NPV', 'Rp347 jt', 'tingkat diskonto 9,73%'],
  ['ROI', '35,38%', ''],
  ['Payback period', '1,83 tahun', ''],
  ['SROI', '1 : 1,37', ''],
];

const DANA: [string, number][] = [
  ['Hibah/kompetisi', 60],
  ['Mitra', 30],
  ['Internal', 10],
];

const WARNA_DANA = ['bg-brand-blue', 'bg-brand-pink', 'bg-ink-muted'];

export const Keberlanjutan: React.FC = () => (
  <GradientCard hoverEffect={false}>
    <Judul ikon={Wallet}>Keberlanjutan & model bisnis (harga = hipotesis)</Judul>
    <p className="mb-4 text-sm font-semibold text-ink">
      Industri membayar, faskes memakai: pendapatan industri mensubsidi RIAK Faskes.
    </p>

    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {PAKET.map(([n, h, s, u]) => (
        <div key={n} className="rounded-xl border border-line bg-surface-2 p-4">
          <span className="text-xs font-bold text-brand-blue">{n}</span>
          <div className="mt-1 font-mono text-xl font-extrabold text-ink">
            <Angka nilai={h} status="ASUMSI" sumber={SUMBER_HARGA} />
          </div>
          <div className="text-[11px] text-ink-muted">{s}</div>
          <div className="mt-2 text-[11px] text-ink">{u}</div>
        </div>
      ))}
    </div>

    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="rounded-xl border border-line bg-surface p-4">
        <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-muted">Ukuran pasar</h4>
        <ul className="space-y-2.5 text-xs">
          {PASAR.map(([k, v, d]) => (
            <li key={k}>
              <span className="mr-2 inline-block w-10 font-mono font-bold text-brand-blue">{k}</span>
              <span className="font-mono font-bold text-ink">
                <Angka nilai={v} status="ASUMSI" sumber={SUMBER_KEUANGAN} />
              </span>
              <span className="mt-0.5 block pl-12 text-[11px] text-ink-muted">{d}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-xl border border-line bg-surface p-4">
        <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-muted">Proyeksi kelayakan</h4>
        <dl className="space-y-1.5 text-xs">
          {KEUANGAN.map(([k, v, c]) => (
            <div key={k} className="flex items-baseline justify-between gap-2">
              <dt className="text-ink-muted">
                {k}
                {c && <span className="block text-[10px] text-ink-muted/80">{c}</span>}
              </dt>
              <dd className="font-mono font-bold text-ink">
                <Angka nilai={v} status="ASUMSI" sumber={SUMBER_KEUANGAN} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="rounded-xl border border-line bg-surface p-4">
        <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-muted">Sumber pembiayaan</h4>
        <div className="flex h-3 overflow-hidden rounded-full" role="img" aria-label="Sumber pembiayaan: hibah/kompetisi 60%, mitra 30%, internal 10%">
          {DANA.map(([n, p], i) => (
            <span
              key={n}
              className={WARNA_DANA[i]}
              style={{ width: `${p}%` }}
            />
          ))}
        </div>
        <ul className="mt-3 space-y-1 text-xs">
          {DANA.map(([n, p], i) => (
            <li key={n} className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-ink">
                <span className={`h-2.5 w-2.5 rounded-sm ${WARNA_DANA[i]}`} />
                {n}
              </span>
              <span className="font-mono font-bold text-ink">
                <Angka nilai={`${p}%`} status="ASUMSI" sumber={SUMBER_KEUANGAN} />
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[11px] leading-relaxed text-ink-muted">
          Jangka panjang: lisensi tahunan, paket simulasi, dan layanan kustomisasi bagi institusi pemerintah.
        </p>
      </div>
    </div>

    <div className="mt-4 flex flex-col gap-1 border-t border-line pt-3 text-[11px] text-ink-muted sm:flex-row sm:justify-between">
      <span className="font-semibold text-ink">Menjual data agregat Dinkes ke industri: ditolak.</span>
      <span className="italic">Semua angka bisnis adalah hipotesis/proyeksi tim, bukan kinerja nyata.</span>
    </div>
  </GradientCard>
);
