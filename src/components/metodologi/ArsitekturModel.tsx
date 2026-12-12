import React, { useState } from 'react';
import { Cpu, Database, ShieldCheck, Library, Layers, ListChecks, Grid3x3 } from 'lucide-react';
import { GradientCard } from '../common/CommonUi';
import { DataMissing } from '../common/DataMissing';
import { ModulIcon } from '../common/ModulIcon';
import { useDiseaseModules } from '../../data/useModules';
import { ModulId } from '../../types';

/* ------------------------------------------------------------------ */
/* Mesin model 4 lapis + model card (Final Pitch Deck slide 9 / A5)   */
/* ------------------------------------------------------------------ */

const LAPIS = [
  ['Lapis 1', 'Model inti per penyakit', 'Baku, berdasar rujukan, mudah dijelaskan (tabel di bawah).'],
  ['Lapis 2', 'LightGBM / XGBoost', 'Hanya dipakai bila lebih akurat dari model inti pada uji retrospektif.'],
  ['Lapis 3', 'Ensemble median → P50/P90', 'Ditambah nowcasting untuk laporan yang telat masuk.'],
  ['Lapis 4', 'LLM terbatas', 'Membaca laporan KLB & menjelaskan hasil; tidak menghitung BWB.'],
] as const;

/** Model card: hanya yang sudah diketahui; sisanya ditandai belum tersedia. */
function kartuModel(id: ModulId) {
  if (id === 'covid-delta') {
    return {
      akurasi: 'Uji retrospektif 4 tanggal (data s.d. 10 Jun 2021) — lihat Studi Kasus 2021',
      alarm: null,
      batas: 'Satu wilayah (DKI), proksi beban sederhana, dilakukan setelah kejadian: bukti kelayakan konsep, bukan validasi akhir.',
    };
  }
  return {
    akurasi: null,
    alarm: null,
    batas: 'Belum dipakai untuk keputusan nyata sebelum lolos uji retrospektif.',
  };
}

export const MesinModel: React.FC = () => {
  const file = useDiseaseModules();
  const [pilih, setPilih] = useState<ModulId>('dbd');
  const modul = file?.modul ?? [];
  const aktif = modul.find((m) => m.id === pilih);
  const kartu = kartuModel(pilih);

  return (
    <GradientCard hoverEffect={false}>
      <div className="mb-1 flex items-center gap-2 text-sm font-bold text-brand-blue">
        <Cpu className="h-4 w-4" />
        <h3>Mesin model 4 lapis</h3>
      </div>
      <p className="mb-4 font-display text-lg font-bold text-ink">AI yang bisa dipertanggungjawabkan, dikembangkan bertahap</p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {LAPIS.map(([no, nama, ket]) => (
          <div key={no} className="rounded-xl border border-line bg-surface-2 p-3 text-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-blue">{no}</span>
            <span className="mt-0.5 block font-bold text-ink">{nama}</span>
            <span className="mt-1 block leading-relaxed text-ink-muted">{ket}</span>
          </div>
        ))}
      </div>

      <h4 className="mb-2 mt-6 flex items-center gap-2 text-sm font-bold text-ink">
        <Layers className="h-4 w-4 text-brand-blue" /> Lapis 1 · Model inti per penyakit
      </h4>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-line bg-surface-2 text-ink-muted">
              <th className="px-3 py-2.5">Modul</th>
              <th className="px-3 py-2.5">Model</th>
              <th className="px-3 py-2.5">Dasar rujukan</th>
              <th className="px-3 py-2.5">Alasan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {modul.map((m) => (
              <tr key={m.id}>
                <td className="px-3 py-2.5 font-semibold text-ink">
                  <span className="inline-flex items-center gap-1.5">
                    <ModulIcon ikon={m.ikon} className="h-3.5 w-3.5 text-brand-blue" /> {m.nama_pendek}
                  </span>
                </td>
                <td className="px-3 py-2.5 text-ink">{m.model.nama}</td>
                <td className="px-3 py-2.5 text-ink-muted">{m.model.rujukan.join('; ')}</td>
                <td className="px-3 py-2.5 text-ink-muted">{m.model.alasan}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Model card */}
      <div className="mt-6 rounded-xl border border-line bg-surface p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-ink">Model card per modul</h4>
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Pilih modul model card">
            {modul.map((m) => (
              <button
                key={m.id}
                role="tab"
                aria-selected={pilih === m.id}
                onClick={() => setPilih(m.id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  pilih === m.id ? 'bg-brand-blue text-white' : 'bg-surface-2 text-ink-muted hover:text-ink'
                }`}
              >
                {m.nama_pendek}
              </button>
            ))}
          </div>
        </div>
        {aktif && (
          <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-line bg-surface-2 p-3">
              <dt className="font-bold text-ink">Data</dt>
              <dd className="mt-0.5 text-[10px] text-ink-muted">sumber & periode yang dipakai</dd>
              <dd className="mt-1.5 text-ink">{aktif.data_utama}</dd>
            </div>
            <div className="rounded-lg border border-line bg-surface-2 p-3">
              <dt className="font-bold text-ink">Akurasi retrospektif</dt>
              <dd className="mt-0.5 text-[10px] text-ink-muted">selisih hari T_habis, skor rentang</dd>
              <dd className="mt-1.5 text-ink">
                {kartu.akurasi ?? <DataMissing label={`Belum diuji · ${aktif.status_bukti}`} showLink={false} />}
              </dd>
            </div>
            <div className="rounded-lg border border-line bg-surface-2 p-3">
              <dt className="font-bold text-ink">Alarm palsu</dt>
              <dd className="mt-0.5 text-[10px] text-ink-muted">tingkat & contoh kasus</dd>
              <dd className="mt-1.5 text-ink">{kartu.alarm ?? <DataMissing label="Belum diukur" showLink={false} />}</dd>
            </div>
            <div className="rounded-lg border border-line bg-surface-2 p-3">
              <dt className="font-bold text-ink">Batas pemakaian</dt>
              <dd className="mt-0.5 text-[10px] text-ink-muted">kapan model tidak boleh dipakai</dd>
              <dd className="mt-1.5 text-ink">{kartu.batas}</dd>
            </div>
          </dl>
        )}
      </div>
    </GradientCard>
  );
};

/* ------------------------------------------------------------------ */
/* TKT per modul & status bukti                                        */
/* ------------------------------------------------------------------ */

const TKT = [
  ['Rumus BWB + prototipe web', 3, 'Uji Delta 2021 (demo)'],
  ['Modul pandemi (SEIR)', 3, 'Uji retrospektif Delta DKI'],
  ['Modul DBD, ISPA', 2, 'Model & data dirumuskan'],
  ['Modul banjir, campak', 2, 'Desain'],
  ['Integrasi data + proksi', 2, 'Dipetakan; belum PKS'],
] as const;

type Bukti = 'SELESAI' | 'SEBAGIAN' | 'BELUM';
const BUKTI: [Bukti, string][] = [
  ['SELESAI', 'Uji retrospektif Delta 2021 DKI'],
  ['SELESAI', 'Wawancara 5 narasumber + 3 mentor'],
  ['SELESAI', 'Pemetaan 10 kelompok sumber data + proksinya'],
  ['SEBAGIAN', 'Prototipe web (demo)'],
  ['BELUM', 'Uji retrospektif DBD 2024'],
  ['BELUM', 'Pengajuan komite etik FKUI'],
];
const SIMBOL: Record<Bukti, [string, string, string]> = {
  SELESAI: ['✓', 'selesai', 'text-status-aman'],
  SEBAGIAN: ['◐', 'sebagian', 'text-status-siaga'],
  BELUM: ['○', 'belum', 'text-ink-muted'],
};

export const TktBukti: React.FC = () => (
  <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
    <GradientCard hoverEffect={false}>
      <div className="mb-3 flex items-center gap-2 text-sm font-bold text-brand-blue">
        <ListChecks className="h-4 w-4" />
        <h3>TKT per modul (Desember 2026)</h3>
      </div>
      <table className="w-full border-collapse text-left text-xs">
        <tbody className="divide-y divide-line">
          {TKT.map(([k, n, d]) => (
            <tr key={k}>
              <td className="py-2.5 pr-3 font-semibold text-ink">{k}</td>
              <td className="py-2.5 pr-3">
                <span className="rounded-full bg-brand-blue-50 px-2 py-0.5 font-mono text-[11px] font-bold text-brand-blue">TKT {n}</span>
              </td>
              <td className="py-2.5 text-ink-muted">{d}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </GradientCard>
    <GradientCard hoverEffect={false}>
      <div className="mb-3 flex items-center gap-2 text-sm font-bold text-brand-blue">
        <ShieldCheck className="h-4 w-4" />
        <h3>Status bukti</h3>
      </div>
      <ul className="space-y-2 text-xs">
        {BUKTI.map(([st, teks]) => {
          const [s, label, warna] = SIMBOL[st];
          return (
            <li key={teks} className="flex items-start gap-2">
              <span aria-hidden="true" className={`w-4 shrink-0 text-center font-bold ${warna}`}>{s}</span>
              <span className="text-ink">
                {teks} <span className="text-ink-muted">({label})</span>
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-[11px] text-ink-muted">✓ selesai · ◐ sebagian · ○ belum</p>
    </GradientCard>
  </div>
);

/* ------------------------------------------------------------------ */
/* Arsitektur data A–H + aturan data + fakta sistem                    */
/* ------------------------------------------------------------------ */

const ARSITEKTUR: [string, string, string, string, string, string][] = [
  ['A', 'Ada sinyal lonjakan?', 'SKDR (mingguan, 24 penyakit)', 'Agregat JakSIMPUS/SIMRS (minggu berjalan)', '–', 'Publik nasional & PKS per kab/kota'],
  ['B', 'Ada pemicu lingkungan?', 'BMKG (API resmi) + SiPongi', 'Arsip BMKG', 'Satelit polusi & genangan', 'Terbuka (atribusi wajib, tanpa scraping, PNBP bila komersial)'],
  ['C', 'Ada ancaman luar negeri?', 'WHO DON', 'Laporan mingguan PIE Kemenkes', '–', 'Terbuka'],
  ['D1', 'Siapa rentan?', 'ASIK (imunisasi)', 'Laporan cakupan Dinkes', 'Selisih kelahiran BPS − imunisasi ASIK', 'PKS/agregat'],
  ['D2', 'Populasi & mobilitas', 'BPS (penduduk, komuter)', 'Kalender mudik', 'Lampu malam (VIIRS)', 'Terbuka'],
  ['E1', 'Berapa stok?', 'SMILE / SATUSEHAT Logistik', 'Stok opname/LPLPO → SIMRS', '–', 'PKS'],
  ['E2', 'Berapa yang terpakai?', 'JakSIMPUS / SIMRS', 'LPLPO bulanan', '–', 'PKS, agregat'],
  ['F', 'Kapasitas layanan?', 'SIRANAP', 'Laporan RS ke Dinkes', '–', 'Publik/PKS'],
  ['G', 'Waktu tunggu?', 'Tabel waktu tunggu RIAK', 'Data kirim klien industri', '–', 'Milik RIAK'],
  ['H', 'Kode obat & wilayah', 'KFA (kode + ATC)', '–', '–', 'Terbuka'],
];

const ATURAN = [
  ['Satu variabel, satu sumber', 'Utama → cadangan → proksi (pilih satu, tidak dijumlahkan).'],
  ['Data telat tetap terbaca', 'Nowcasting + label umur data.'],
  ['Hanya agregat', 'Tanpa NIK/RME; data klien terpisah.'],
  ['Lapisan, bukan pesaing', 'SATUSEHAT Logistik mencatat stok; RIAK memprediksi kebutuhan dan waktu bertindak.'],
];

const FAKTA: [string, string, string][] = [
  ['SKDR', 'Deteksi KLB mingguan sejak 2009, 24 penyakit.', 'Sumber sinyal utama (A).'],
  ['JakSIMPUS', 'Diluncurkan 5 Des 2025; RME puskesmas DKI; modul stok belum terverifikasi.', 'Dipakai untuk konsumsi (E2).'],
  ['SMILE/SSL', '>10.000 puskesmas & 3.000 RS; terintegrasi SIHA, SITB, SISMAL.', 'Sumber stok utama (E1).'],
  ['ASIK', 'Aplikasi tunggal pencatatan layanan imunisasi sejak 1 Januari 2023.', 'Kantong rentan campak (D1).'],
  ['SIRANAP', 'TT real time; kualitas bervariasi, 1 dari 7 RS real time di Bandung.', 'Label umur data + nowcasting (F).'],
  ['BMKG', 'Prakiraan terbuka JSON, atribusi wajib, tanpa scraping.', 'PNBP bila komersial (B).'],
  ['KFA', 'Kamus kode obat SATUSEHAT + golongan & ATC.', 'Obat & Paket Kebutuhan (H).'],
];

export const ArsitekturData: React.FC = () => (
  <GradientCard hoverEffect={false}>
    <div className="mb-3 flex items-center gap-2 text-sm font-bold text-brand-blue">
      <Database className="h-4 w-4" />
      <h3>Arsitektur data A–H</h3>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-line bg-surface-2 text-ink-muted">
            <th className="px-3 py-2.5">#</th>
            <th className="px-3 py-2.5">Pertanyaan</th>
            <th className="px-3 py-2.5">Sumber utama</th>
            <th className="px-3 py-2.5">Cadangan</th>
            <th className="px-3 py-2.5">Proksi</th>
            <th className="px-3 py-2.5">Akses</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {ARSITEKTUR.map(([k, q, u, c, p, a]) => (
            <tr key={k}>
              <td className="px-3 py-2.5 font-mono font-bold text-brand-blue">{k}</td>
              <td className="px-3 py-2.5 font-semibold text-ink">{q}</td>
              <td className="px-3 py-2.5 text-ink">{u}</td>
              <td className="px-3 py-2.5 text-ink-muted">{c}</td>
              <td className="px-3 py-2.5 text-ink-muted">{p}</td>
              <td className="px-3 py-2.5 text-ink-muted">{a}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    <h4 className="mb-2 mt-6 text-sm font-bold text-ink">4 aturan data</h4>
    <ol className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
      {ATURAN.map(([j, t], i) => (
        <li key={j} className="rounded-xl border border-line bg-surface-2 p-3">
          <span className="font-mono text-[10px] font-bold text-brand-blue">({i + 1})</span>
          <span className="mt-0.5 block font-bold text-ink">{j}</span>
          <span className="mt-1 block leading-relaxed text-ink-muted">{t}</span>
        </li>
      ))}
    </ol>

    <h4 className="mb-2 mt-6 text-sm font-bold text-ink">Fakta verifikasi sistem</h4>
    <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
      {FAKTA.map(([n, f, peran]) => (
        <div key={n} className="rounded-xl border border-line bg-surface p-3">
          <span className="font-bold text-ink">{n}</span>
          <p className="mt-1 leading-relaxed text-ink-muted">{f}</p>
          <p className="mt-1.5 font-semibold text-brand-blue">→ {peran}</p>
        </div>
      ))}
    </div>
  </GradientCard>
);

/* ------------------------------------------------------------------ */
/* Peta kemampuan (slide 4)                                            */
/* ------------------------------------------------------------------ */

type Sel = '✓' | '◐' | '–';
const KOLOM = ['SKDR', 'SIRANAP', 'SATUSEHAT Logistik/SMILE', 'JakSIMPUS', 'Metode konsumsi (LPLPO)', 'RIAK'];
const MATRIKS: [string, Sel[], string?][] = [
  ['Mendeteksi sinyal lonjakan', ['✓', '–', '–', '◐', '–', '✓'], 'membaca SKDR'],
  ['Memakai pemicu iklim, banjir, imunisasi, mobilitas', ['–', '–', '–', '–', '–', '✓']],
  ['Tahu stok sekarang', ['–', '–', '✓', '◐', '◐', '✓'], 'membaca SSL'],
  ['Memprakirakan kebutuhan ke depan', ['–', '–', '–', '–', '◐', '✓']],
  ['Memberi tanggal paling lambat bertindak', ['–', '–', '–', '–', '–', '✓']],
  ['Daftar obat/BMHP sesuai kelompok rentan', ['–', '–', '–', '–', '–', '✓']],
];
const ARTI: Record<Sel, string> = { '✓': 'mencakup', '◐': 'sebagian', '–': 'belum' };

export const PetaKemampuan: React.FC = () => (
  <GradientCard hoverEffect={false}>
    <div className="mb-3 flex items-center gap-2 text-sm font-bold text-brand-blue">
      <Grid3x3 className="h-4 w-4" />
      <h3>Peta kemampuan: RIAK dan sistem yang sudah ada</h3>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full min-w-[820px] border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-line bg-surface-2 text-ink-muted">
            <th className="px-3 py-2.5">Kemampuan</th>
            {KOLOM.map((k) => (
              <th key={k} className={`px-3 py-2.5 text-center ${k === 'RIAK' ? 'text-brand-blue' : ''}`}>
                {k}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {MATRIKS.map(([kem, sel, cat]) => (
            <tr key={kem}>
              <td className="px-3 py-2.5 font-semibold text-ink">{kem}</td>
              {sel.map((s, i) => {
                const riak = i === KOLOM.length - 1;
                const ket = kem === 'Memprakirakan kebutuhan ke depan' && i === 4 ? 'riwayat saja' : riak ? cat : undefined;
                return (
                  <td
                    key={i}
                    className={`px-3 py-2.5 text-center ${riak ? 'bg-brand-blue-50/50' : ''}`}
                    aria-label={`${KOLOM[i]}: ${ARTI[s]}${ket ? ` (${ket})` : ''}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`font-bold ${s === '✓' ? 'text-status-aman' : s === '◐' ? 'text-status-siaga' : 'text-ink-muted'}`}
                    >
                      {s}
                    </span>
                    <span className="sr-only">{ARTI[s]}</span>
                    {ket && <span className="block text-[10px] text-ink-muted">{ket}</span>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <p className="mt-2 text-[11px] text-ink-muted">✓ mencakup · ◐ sebagian · – belum</p>
    <p className="mt-3 text-sm font-semibold text-ink">
      3 dari 6 kemampuan belum ada di sistem mana pun. RIAK mengisi keenamnya sebagai lapisan prakiraan di atas sistem pemerintah, bukan pesaing.
    </p>
    <p className="mt-1 text-[11px] text-ink-muted">
      Sumber: Pedoman SKDR Kemenkes 2023; SATUSEHAT Logistik (KMK HK.01.07/MENKES/1568/2024); Pemprov DKI (JakSIMPUS, 2025); Kemenkes BKPK (metode
      konsumsi & morbiditas); wawancara Desember 2026.
    </p>
  </GradientCard>
);

/* ------------------------------------------------------------------ */
/* Daftar pustaka (Final Pitch Deck slide "Daftar Pustaka") + rujukan lama */
/* ------------------------------------------------------------------ */

const JURNAL = [
  'Babai MZ, Syntetos AA, Dallery Y, Nikolopoulos K. (2009). Dynamic re-order point inventory control with lead-time uncertainty. Int J Prod Res.',
  'Prak D, Teunter R, Syntetos A. (2016). On the calculation of safety stocks when demand is forecasted. Eur J Oper Res.',
  'Djaafara BA dkk. (2026). Dengue transmission heterogeneity across Indonesia’s archipelago. PLoS NTD.',
  'Hii YL dkk. (2012). Forecast of dengue incidence using temperature and rainfall. PLoS NTD.',
  'Sugeno M dkk. (2023). Environmental factors and dengue incidence in Lao PDR. BMC Public Health.',
  'Serfling RE. (1963). Methods for current statistical analysis of excess pneumonia-influenza deaths. Public Health Rep 78(6):494–506.',
  'Muscatello DJ dkk. (2008). Prospective surveillance of excess mortality due to influenza in NSW. Commun Dis Intell 32(4):435–42.',
  'Mwachui MA dkk. (2015). Environmental and behavioural determinants of leptospirosis transmission. PLoS NTD 9(9):e0003843.',
  'Baharom M dkk. (2024). Environmental and occupational factors associated with leptospirosis. Heliyon 10(1):e23473.',
  'Guerra FM dkk. (2017). The basic reproduction number (R0) of measles. Lancet Infect Dis 17(12):e420–e428.',
  'Fine PE. (1993). Herd immunity: history, theory, practice. Epidemiol Rev 15(2):265–302.',
  'Li R dkk. (2020). Substantial undocumented infection… SARS-CoV-2. Science 368(6490):489–493.',
  'Weissman GE dkk. (2020). Locally informed simulation to predict hospital capacity needs during COVID-19. Ann Intern Med 173(1):21–28.',
];

const LEMBAGA = [
  'Kemenkes RI (2024). Waspada DBD di Musim Kemarau; Waspada Penyakit di Musim Hujan.',
  'Kemenkes RI (2026). Laporan Mingguan Situasi Penyakit Infeksi Emerging & Potensial KLB/Wabah M14–M18.',
  'Kemenkes RI (2023). Pedoman Sistem Kewaspadaan Dini dan Respon (SKDR).',
  'Kemenkes RI (26 Jul 2021). Menkes minta tingkatkan kapasitas produksi obat.',
  'Kemenkes RI (2024); Ditjen Farmalkes (2025). SATUSEHAT Logistik & integrasi SMILE; KMK HK.01.07/MENKES/1568/2024.',
  'Pemprov DKI (2025). JakSIMPUS; siaran pers Pemprov DKI (Mei–Jun 2021).',
  'Kemenkes RI. ASIK; SIRANAP; Portal Layanan Data (2023); Permenkes 24/2022; SE 1030/2023.',
  'BMKG. Data Prakiraan Cuaca Terbuka & Ketentuan Penggunaan; KLHK SiPongi.',
  'Kemenkes/BKPK. Rekomendasi Kebijakan Obat & Alkes (metode konsumsi & morbiditas).',
  'Katadata (2026); KPK (kajian tata kelola obat JKN); CNN Indonesia (26 Nov 2025, IAI).',
  'Healthcare IT Today (2024); PR Newswire (2023) — Kinsa; IQVIA (2018, 2021).',
  'UU 17/2023; PP 28/2024; UU 27/2022; UU 5/1999.',
  'Wawancara & mentoring tim RIAK (Des 2026): Puskesmas Tebet, Klinik Makara UI, Dinas Kesehatan, DKK UI, epidemiolog; dr. Ariel Pradipta, Ir. Oskar Riandi, Ferie Budiansyah.',
];

const LAMA = [
  'Liu & Rocklöv (2021). J Travel Med — angka reproduksi varian Delta (profil patogen RADAR).',
  'Wu dkk. (2022). JAMA Netw Open — masa inkubasi (profil patogen RADAR).',
  'Morris dkk. (2021). eLife 10; Bushmaker dkk. (2023). Emerg Infect Dis 29(5) — profil patogen RADAR.',
  'Klamser dkk. (2024). PLOS Comput Biol 20(1) — model risiko impor berbasis jaringan penerbangan (pengembangan berikutnya).',
  'Safavi dkk. (2021). Disaster Med Public Health Prep — preseden tenggat kapasitas tingkat RS.',
  'WHO AFRO (2021). COVID-19 SPRP 2021 Progress Report — waktu tunggu oksigen.',
  'Soegiantoro dkk. (2022). JMKI 10(1) — biaya beli obat saat lonjakan (ilustrasi Studi Kasus).',
  'Setkab (12 Jul 2021); The Jakarta Post/Reuters (14 Jul 2021) — garis waktu Studi Kasus 2021.',
  'INACOVID (Eri Airlangga, lisensi MIT) — daftar RS terbuka, kasus harian & keterisian DKI 2021, bersumber data resmi.',
];

const Daftar: React.FC<{ judul: string; isi: string[] }> = ({ judul, isi }) => (
  <div>
    <h4 className="mb-2 text-sm font-bold text-ink">{judul}</h4>
    <ol className="list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-ink-muted marker:font-mono marker:text-ink-muted">
      {isi.map((r) => (
        <li key={r}>{r}</li>
      ))}
    </ol>
  </div>
);

export const DaftarPustaka: React.FC = () => (
  <GradientCard hoverEffect={false}>
    <div className="mb-4 flex items-center gap-2 text-sm font-bold text-brand-blue">
      <Library className="h-4 w-4" />
      <h3>Daftar pustaka</h3>
    </div>
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <Daftar judul="Jurnal (terverifikasi PubMed, dll.)" isi={JURNAL} />
      <Daftar judul="Pemerintah, lembaga, media & wawancara" isi={LEMBAGA} />
    </div>
    <div className="mt-6 border-t border-line pt-4">
      <Daftar judul="Rujukan prototipe sebelumnya (masih dipakai halaman lain)" isi={LAMA} />
    </div>
  </GradientCard>
);
