import React, { useEffect, useMemo, useState } from 'react';
import logoBaruBiru from '../assets/riak-logo-baru-gradasi.png';
import logoBaruPutih from '../assets/riak-logo-baru-putih.png';
import { Link, useNavigate } from 'react-router-dom';
import { SectionTag, StatTile } from '../components/common/CommonUi';
import { Angka } from '../components/common/Angka';
import { GlobeToMap } from '../components/interactive/GlobeToMap';
import { Reveal, TiltCard } from '../components/common/Reveal';
import {
  IlluRadar, IlluPeta, IlluRespons, IlluLatihan, IlluSimulator, IlluStudiKasus, IlluMetodologi,
} from '../components/common/Illustrations';
import {
  ArrowRight, Activity, Map, ShieldAlert, GraduationCap, Play, Sparkles, Link2, Database, UserCheck, FileCheck2, Check,
  Layers, ListChecks, CalendarCheck, Plug, Bell, PackageX, Truck, CalendarClock, History, Hourglass,
} from 'lucide-react';
import { StatusBadge } from '../components/common/StatusBadge';
import { ModulIcon } from '../components/common/ModulIcon';
import { useDiseaseModules } from '../data/useModules';
import { useScenario } from '../store/scenario';
import { kebutuhanHarian, tanggalHabis, bwbPerJalur, fmtTanggal } from '../engine/bwbObat';
import { biayaPengadaan2021, fmtMiliar, SUMBER_DAMPAK_2021 } from '../engine/dampak2021';
import { ModulId } from '../types';
import { TAGLINE, ONE_LINER_AWAL, ONE_LINER_BWB, ONE_LINER_AKHIR, SUB_ONE_LINER } from '../content/brand';

interface BerandaProps {
  onReplaySplash?: () => void;
  /** true selama animasi pembuka diputar → globe menunda pekerjaan berat */
  introPlaying?: boolean;
}

const STEPS = [
  {
    key: 'radar',
    name: 'RADAR',
    phase: 'Sepanjang tahun · Fase −1 saat pandemi',
    question: 'Ada sinyal lonjakan? Dari mana datangnya?',
    features: ['Sinyal SKDR, BMKG, WHO DON, ASIK', 'Kartu pola & profil patogen', 'Pintu masuk prioritas', 'Jam pra-kedatangan (pandemi)'],
    to: '/radar',
    icon: Activity,
    Illu: IlluRadar,
  },
  {
    key: 'riak',
    name: 'PETA RIAK',
    phase: 'Mode puncak pandemi · modul lain TKT 2',
    question: 'Ke mana & secepat apa menyebar?',
    features: ['Peta 13 kab/kota Jabodetabek', 'Kalibrasi harian', 'Rentang ketidakpastian P10–P90', 'Rentang P50/P90'],
    to: '/peta',
    icon: Map,
    Illu: IlluPeta,
  },
  {
    key: 'respons',
    name: 'RESPONS',
    phase: 'Semua fase',
    question: 'Apa yang disiapkan, di mana, sampai kapan?',
    features: ['BWB obat & BMHP per jalur', 'Paket Kebutuhan per Kejadian', 'Hitung mundur TT/ICU/O₂ per RS (pandemi)', 'Visibilitas stok lintas faskes', 'Usulan mutasi stok antarfaskes'],
    to: '/respons',
    icon: ShieldAlert,
    Illu: IlluRespons,
  },
  {
    key: 'latihan',
    name: 'LATIHAN',
    phase: 'Masa damai',
    question: 'Seberapa siap kita sebelum terjadi?',
    features: ['Latihan tabletop dengan skenario', 'Evaluasi kesiapan tim'],
    to: '/latihan',
    icon: GraduationCap,
    Illu: IlluLatihan,
  },
];

const MORE = [
  { title: 'Simulator Opsi', desc: 'Bandingkan dampak opsi pembatasan pada hari puncak.', to: '/simulator', Illu: IlluSimulator },
  { title: 'Studi Kasus 2021', desc: 'Uji retrospektif gelombang Delta di DKI Jakarta.', to: '/studi-kasus-2021', Illu: IlluStudiKasus },
  { title: 'Metodologi', desc: 'Rumus, asumsi, dan label sumber setiap angka.', to: '/metodologi', Illu: IlluMetodologi },
];

const PRINSIP = [
  { icon: Link2, label: 'Penghubung, bukan pengganti' },
  { icon: Layers, label: 'Lapisan, bukan pesaing sistem pemerintah' },
  { icon: Database, label: 'Data agregat saja' },
  { icon: UserCheck, label: 'Keputusan oleh pejabat' },
  { icon: FileCheck2, label: 'Setiap angka bersumber' },
];

export const Beranda: React.FC<BerandaProps> = ({ onReplaySplash, introPlaying = false }) => {
  const [step, setStep] = useState(0);
  const [autoplay, setAutoplay] = useState(true);

  useEffect(() => {
    if (!autoplay || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setStep((s) => (s + 1) % STEPS.length), 6000);
    return () => window.clearInterval(id);
  }, [autoplay]);

  const current = STEPS[step];
  const modul = useDiseaseModules();
  const setScenario = useScenario((st) => st.setScenario);
  const navigate = useNavigate();
  const biaya = useMemo(() => biayaPengadaan2021(), []);

  // Contoh keluaran deck (slide 5): Infus RL 400 kolf, P90 8,5 kolf/hari, hari ini 1 Feb 2027, S = 3
  const contoh = useMemo(() => {
    const kebutuhan = kebutuhanHarian(Array(120).fill(4.25), { proporsi: 0.5, jumlahPerPasienPerHari: 2, lamaHari: 2 });
    const tHabis = tanggalHabis(400, kebutuhan, '2027-02-01');
    const jalur = bwbPerJalur(
      tHabis,
      [
        { id: 'reguler', nama: 'BWB Jalur Reguler', L_hari: 30 },
        { id: 'darurat', nama: 'BWB Jalur Darurat', L_hari: 2 },
      ],
      3,
      '2027-02-01',
    );
    return { tHabis, jalur };
  }, []);

  const bukaPola = (id: ModulId) => {
    setScenario(id);
    navigate(`/pola#${id}`);
  };

  return (
    <div className="relative z-10 pb-16">
      {/* Hero + globe: latar menyatu dengan halaman (tanpa batas tegas saat di-scroll) */}
      <section className="hero-band relative overflow-hidden px-4 pt-10 pb-12">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full border border-brand-blue/10 dark:border-white/10 animate-ripple" />
        <div className="pointer-events-none absolute -top-20 left-1/2 h-[360px] w-[360px] -translate-x-1/2 rounded-full border border-brand-blue/10 dark:border-white/10 animate-ripple" style={{ animationDelay: '2s' }} />

        <div className="relative mx-auto flex max-w-[1240px] flex-col items-center gap-5 text-center">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/70 px-3.5 py-1 text-xs font-medium text-ink backdrop-blur-md dark:border-white/20 dark:bg-white/10 dark:text-cyan-100">
              <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
              THE 10TH OPEN INNOVATION 2026 · IMERI FKUI
            </span>
            {onReplaySplash && (
              <button
                onClick={onReplaySplash}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/70 px-3 py-1 text-xs font-semibold text-brand-pink backdrop-blur-md transition hover:bg-surface dark:border-white/20 dark:bg-white/5 dark:text-pink-200 dark:hover:bg-white/10"
              >
                <Play className="h-3 w-3 fill-current" /> Putar animasi riak
              </button>
            )}
          </div>

          <div className="max-w-3xl space-y-3">
            <h1 className="flex justify-center">
              <span className="sr-only">RIAK</span>
              <img src={logoBaruBiru} alt="" aria-hidden="true" className="h-20 w-auto select-none dark:hidden md:h-28" draggable={false} />
              <img src={logoBaruPutih} alt="" aria-hidden="true" className="hidden h-20 w-auto select-none dark:block md:h-28" draggable={false} />
            </h1>
            <p className="font-display text-xl md:text-2xl font-bold bg-gradient-to-r from-brand-blue via-[#5B2C7A] to-brand-pink bg-clip-text text-transparent dark:from-cyan-300 dark:via-blue-200 dark:to-pink-300">
              Radar Indikasi Awal Kedaruratan
            </p>
            <p className="font-display text-lg md:text-xl font-semibold italic bg-gradient-to-r from-brand-blue via-[#5B2C7A] to-brand-pink bg-clip-text text-transparent dark:from-cyan-300 dark:via-blue-200 dark:to-pink-300">
              {TAGLINE}
            </p>
            <p className="mx-auto max-w-2xl text-sm md:text-base leading-relaxed text-ink-muted dark:text-white/75">
              {ONE_LINER_AWAL} <strong className="font-semibold text-brand-blue dark:text-cyan-300">{ONE_LINER_BWB}</strong>{ONE_LINER_AKHIR}
            </p>
            <p className="text-xs text-ink-muted/80 dark:text-white/55">{SUB_ONE_LINER}</p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/respons"
              className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-pink-600 px-6 py-3.5 text-sm font-bold text-white shadow-[0_0_25px_rgba(190,24,93,0.35)] transition hover:scale-105 active:scale-95"
            >
              Coba demo
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/studi-kasus-2021"
              className="inline-flex items-center gap-2 rounded-2xl border border-line bg-surface px-5 py-3.5 text-sm font-semibold text-ink shadow-card backdrop-blur-md transition hover:bg-surface-2 dark:border-white/20 dark:bg-white/10 dark:text-white dark:shadow-none dark:hover:bg-white/20"
            >
              Lihat bukti 2021
            </Link>
          </div>
        </div>

        <div className="relative mx-auto mt-8 max-w-[1240px] w-full">
          <GlobeToMap introPlaying={introPlaying} />
          <p className="mt-3 text-center text-xs text-ink-muted dark:text-white/50">Tim Universitas Indonesia · 2026</p>
        </div>
      </section>

      <div className="mx-auto max-w-[1240px] space-y-16 px-4 pt-12">
        {/* Latar belakang (slide 2) */}
        <section>
          <Reveal className="mb-5">
            <SectionTag>LATAR BELAKANG</SectionTag>
            <h2 className="mt-2 font-display text-2xl md:text-3xl font-bold text-ink">Bukan kasus tunggal: lonjakan wabah terus berulang</h2>
          </Reveal>
          {modul && (
            <div className="space-y-5">
              <div>
                <span className="mb-2 inline-block rounded-full bg-brand-blue px-3 py-1 text-[11px] font-bold tracking-wider text-white">SETIAP TAHUN</span>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {modul.latar_belakang.setiap_tahun.map((a, i) => {
                    const m = modul.modul.find((x) => x.id === a.modul);
                    return (
                      <Reveal key={a.label} delay={i * 80} className="h-full [&>div]:h-full">
                        <StatTile
                          title={m ? `${m.nama_pendek} · ${m.pola}` : ''}
                          value={<Angka nilai={a.nilai} status="BERSUMBER" sumber={a.sumber} />}
                          subtext={a.label}
                          statusBadge={m && <ModulIcon ikon={m.ikon} className="h-4 w-4 text-brand-blue" />}
                        />
                      </Reveal>
                    );
                  })}
                </div>
              </div>
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  <span className="mb-2 inline-block rounded-full bg-brand-pink px-3 py-1 text-[11px] font-bold tracking-wider text-white">SAAT PANDEMI</span>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {modul.latar_belakang.saat_pandemi.map((a, i) => (
                      <Reveal key={a.label} delay={i * 80} className="h-full [&>div]:h-full">
                        <StatTile
                          title={a.label}
                          value={<Angka nilai={a.nilai} status="BERSUMBER" sumber={a.sumber} />}
                          subtext={a.sumber}
                          accentColor="bg-brand-pink"
                        />
                      </Reveal>
                    ))}
                  </div>
                </div>
                <Reveal className="h-full">
                  <div className="flex h-full flex-col justify-between gap-3 rounded-2xl border border-line bg-surface p-5 shadow-card">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-brand-blue">Akar masalah</span>
                    <ul className="space-y-2">
                      {modul.latar_belakang.akar_masalah.map((t, i) => {
                        const Ikon = [Database, History, Hourglass][i] ?? Check;
                        return (
                          <li key={t} className="flex items-center gap-2 rounded-xl bg-surface-2 px-3 py-2 text-sm font-semibold text-ink">
                            <Ikon className="h-4 w-4 shrink-0 text-brand-pink" /> {t}
                          </li>
                        );
                      })}
                    </ul>
                    <p className="font-display text-lg font-bold italic text-brand-pink">“{modul.latar_belakang.pertanyaan_kunci}”</p>
                  </div>
                </Reveal>
              </div>
            </div>
          )}
        </section>

        {/* Lima pola, satu radar (slide 5) */}
        <section>
          <Reveal className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <SectionTag>SOLUSI</SectionTag>
              <h2 className="mt-2 font-display text-2xl md:text-3xl font-bold text-ink">
                Lima pola, satu radar: RIAK menghitung kapan paling lambat bersiap
              </h2>
            </div>
            <Link to="/pola" className="text-sm font-semibold text-brand-blue hover:underline">
              Lihat lima pola →
            </Link>
          </Reveal>
          {modul && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {modul.modul.map((m, i) => (
                <Reveal key={m.id} delay={i * 80} className="h-full">
                  <button
                    type="button"
                    onClick={() => bukaPola(m.id)}
                    className={`group relative flex h-full w-full flex-col gap-3 rounded-2xl border p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:shadow-elevated ${
                      m.kelompok_menu === 'MODE_PUNCAK' ? 'border-brand-pink/30 bg-brand-pink-50/60' : 'border-line bg-surface'
                    }`}
                  >
                    {m.kelompok_menu === 'MODE_PUNCAK' && (
                      <span className="absolute -top-2.5 right-3 rounded-full bg-brand-pink px-2 py-0.5 text-[10px] font-bold text-white">MODE PUNCAK</span>
                    )}
                    <span className="flex items-center gap-2 text-sm font-bold text-brand-blue">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gradient text-white">
                        <ModulIcon ikon={m.ikon} />
                      </span>
                      {m.pola.split(' (acuan')[0]}
                    </span>
                    <span className="font-display text-lg font-bold text-ink">{m.nama}</span>
                    <span>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-ink-muted">Sinyal</span>
                      <span className="text-sm text-ink">{m.sinyal_pemicu}</span>
                    </span>
                    <span>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-brand-pink">Siapkan</span>
                      <span className="text-sm font-semibold text-ink">{m.siapkan.join(', ')}</span>
                    </span>
                    <span className="mt-auto inline-flex items-center gap-1 text-xs font-semibold text-brand-blue">
                      Lihat pola <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </button>
                </Reveal>
              ))}
            </div>
          )}
          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
            {[
              { icon: ListChecks, t: 'Tanggal, daftar, jumlah — bukan proyeksi kasus' },
              { icon: CalendarCheck, t: 'Dipakai tiap musim, teruji saat pandemi' },
              { icon: Plug, t: 'Nol input baru: membaca sistem resmi' },
            ].map((p) => (
              <div key={p.t} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 shadow-card">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue-50 text-brand-blue">
                  <p.icon className="h-5 w-5" />
                </span>
                <span className="text-sm font-semibold text-ink">{p.t}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Bukti */}
        <section>
          <Reveal className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <SectionTag>BUKTI UJI 2021</SectionTag>
              <h2 className="mt-2 font-display text-2xl md:text-3xl font-bold text-ink">Diuji ulang pada gelombang Delta DKI</h2>
            </div>
            <Link to="/studi-kasus-2021" className="text-sm font-semibold text-brand-blue hover:underline">
              Lihat studi kasus →
            </Link>
          </Reveal>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: 'Selisih tanggal faskes penuh',
                value: <Angka nilai="1–4" format="angka" status="KALIBRASI" sumber="Uji retrospektif 2021" />,
                sub: 'Hari selisih proyeksi (22–25 Jun) vs kejadian (~21 Jun 2021)',
                accent: 'bg-status-aman',
              },
              {
                title: 'Peringatan lebih awal',
                value: <Angka nilai="11–15" format="hari" status="KALIBRASI" sumber="10 Jun ke 21–25 Jun" />,
                sub: 'Waktu bersiap sebelum kapasitas kritis terlampaui',
                accent: 'bg-brand-blue',
              },
              {
                title: 'Jeda keputusan',
                value: <Angka nilai="15–24" format="hari" status="KALIBRASI" sumber="BWB 11–20 Jun vs RS Darurat 5 Jul" />,
                sub: 'Antara BWB RIAK dan konversi RS darurat 5 Jul 2021',
                accent: 'bg-brand-pink',
              },
              {
                title: 'Hemat biaya pengadaan (ilustrasi)',
                value: (
                  <Angka
                    nilai={`±${fmtMiliar(biaya.hemat)}`}
                    status="ILUSTRASI"
                    sumber={SUMBER_DAMPAK_2021}
                  />
                ),
                sub: `−${Math.round(biaya.persenHemat * 100)}% biaya pengadaan. Estimasi kontrafaktual 900 tabung O₂ + favipiravir 1.000 pasien; bukan klaim jumlah nyawa`,
                accent: 'bg-transparency-ilustrasi',
              },
            ].map((s, i) => (
              <Reveal key={s.title} delay={i * 100} className="h-full [&>div]:h-full">
                <StatTile title={s.title} value={s.value} subtext={s.sub} accentColor={s.accent} />
              </Reveal>
            ))}
          </div>
        </section>

        {/* Cara kerja: stepper interaktif */}
        <section>
          <Reveal className="mb-5">
            <SectionTag>CARA KERJA</SectionTag>
            <h2 className="mt-2 font-display text-2xl md:text-3xl font-bold text-ink">Empat modul, satu alur keputusan — untuk lima pola</h2>
          </Reveal>

          <Reveal>
            <div className="overflow-hidden rounded-card border border-line bg-surface shadow-card">
              {/* Tab langkah */}
              <div className="grid grid-cols-2 md:grid-cols-4 border-b border-line">
                {STEPS.map((s, i) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => {
                      setStep(i);
                      setAutoplay(false);
                    }}
                    className={`relative flex items-center gap-2.5 px-4 py-4 text-left transition ${
                      i === step ? 'bg-brand-blue-50/60' : 'hover:bg-surface-2'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                        i === step ? 'bg-brand-gradient text-white shadow-glass' : 'bg-surface-2 text-ink-muted'
                      }`}
                    >
                      <s.icon className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block text-[10px] font-bold text-ink-muted">LANGKAH {i + 1}</span>
                      <span className={`block text-sm font-bold ${i === step ? 'text-brand-blue' : 'text-ink'}`}>{s.name}</span>
                    </span>
                    {i === step && (
                      <span className="absolute bottom-0 left-0 h-0.5 bg-brand-gradient" style={{ width: '100%' }}>
                        {autoplay && <span key={step} className="block h-full bg-white/60 origin-left animate-[progress_6s_linear]" />}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <div key={current.key} className="grid grid-cols-1 md:grid-cols-2 riak-fade-up">
                <div className="aspect-[16/9] md:aspect-auto md:min-h-[300px]">
                  <current.Illu />
                </div>
                <div className="flex flex-col justify-center gap-4 p-6 md:p-8">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-pink">{current.phase}</span>
                  <h3 className="font-display text-2xl font-bold text-ink">“{current.question}”</h3>
                  <ul className="space-y-2">
                    {current.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm text-ink-muted">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-status-aman-bg text-status-aman">
                          <Check className="h-3 w-3" />
                        </span>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <div className="flex items-center gap-3 pt-2">
                    <Link
                      to={current.to}
                      className="inline-flex items-center gap-2 rounded-xl bg-brand-blue px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-blue/90"
                    >
                      Buka {current.name} <ArrowRight className="h-4 w-4" />
                    </Link>
                    {step < STEPS.length - 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          setStep(step + 1);
                          setAutoplay(false);
                        }}
                        className="text-sm font-semibold text-ink-muted hover:text-ink"
                      >
                        Langkah berikutnya →
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Rumus BWB + contoh keluaran (slide 5) */}
        <Reveal>
          <section className="space-y-6 rounded-3xl bg-gradient-to-r from-[#0F172A] via-[#1E1B4B] to-[#3B0F33] p-6 text-white shadow-xl md:p-8">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="space-y-2">
                <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
                  <Sparkles className="h-3.5 w-3.5" /> Rumus inti · Batas Waktu Bertindak
                </span>
                <div className="font-mono text-2xl md:text-3xl font-extrabold">
                  BWB = T<sub className="text-base">habis</sub> − L − S
                </div>
                <p className="max-w-xl text-xs text-white/65">
                  RIAK memberi tenggat, opsi, dan dampak; keputusan ada pada pejabat berwenang.
                </p>
              </div>
              <Link to="/metodologi" className="shrink-0 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-xs font-bold transition hover:bg-white/20">
                Pelajari metodologi →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-3 text-xs md:grid-cols-3">
              {[
                ['T_habis', 'tanggal stok habis (skenario P90)'],
                ['L', 'waktu tunggu jalur pengadaan'],
                ['S', 'cadangan administrasi (default 3 hari)'],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <span className="font-mono text-sm font-extrabold text-cyan-300">{k === 'T_habis' ? <>T<sub>habis</sub></> : k}</span>
                  <span className="ml-2 text-white/80">= {v}</span>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-white p-5 text-ink dark:bg-surface">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold">
                  Contoh keluaran{' '}
                  <span className="ml-1 rounded bg-transparency-ilustrasi/15 px-1.5 py-0.5 text-[10px] font-bold text-transparency-ilustrasi">ILUSTRASI</span>
                </span>
                <span className="text-sm text-ink-muted">
                  Stok RL Puskesmas <strong className="text-ink">400 kolf</strong> → habis{' '}
                  <strong className="text-ink">{fmtTanggal(contoh.tHabis).replace(' 2027', '')}</strong>
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {contoh.jalur.map((j) => (
                  <div key={j.jalurId} className="rounded-xl border border-line bg-surface-2 p-3">
                    <div className="text-xs font-bold text-ink-muted">{j.nama}</div>
                    <div className="mt-1 font-mono text-xl font-extrabold">
                      <Angka nilai={fmtTanggal(j.bwb).replace(' 2027', '')} status="ILUSTRASI" sumber="Contoh hitung Final Pitch Deck slide 5 & Lampiran A4" />
                    </div>
                    <div className="text-xs text-ink-muted">
                      L {j.L} hr + S 3 hr · per 1 Feb 2027: {j.status && <StatusBadge status={j.status} customLabel={`${j.status === 'AMAN' ? 'Aman' : j.status === 'SIAGA' ? 'Siaga' : 'Terlewat'} · ${j.sisaHari} hari`} />}
                    </div>
                  </div>
                ))}
                <div className="rounded-xl border border-status-terlewat/30 bg-status-terlewat-bg p-3">
                  <div className="text-xs font-bold text-ink-muted">T<sub>habis</sub></div>
                  <div className="mt-1 font-mono text-xl font-extrabold">
                    <Angka nilai={fmtTanggal(contoh.tHabis).replace(' 2027', '')} status="ILUSTRASI" sumber="Kebutuhan P90 8,5 kolf/hari (ilustrasi)" />
                  </div>
                  <div className="text-xs text-ink-muted">stok habis (P90)</div>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  <StatusBadge status="AMAN" customLabel="AMAN > 14 hari" />
                  <StatusBadge status="SIAGA" customLabel="SIAGA 0–14 hari" />
                  <StatusBadge status="TERLEWAT" customLabel="TERLEWAT BWB lewat" />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setScenario('dbd');
                    navigate('/respons');
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-blue px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-blue/90"
                >
                  Coba di RESPONS <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>
        </Reveal>

        {/* Dampak yang diukur (Lampiran A1–A2) */}
        <section>
          <Reveal className="mb-5">
            <SectionTag>TARGET TERUKUR</SectionTag>
            <h2 className="mt-2 font-display text-2xl md:text-3xl font-bold text-ink">Dampak yang diukur pada pilot</h2>
          </Reveal>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Bell, t: 'Waktu peringatan', v: '≥ 2–4 minggu', s: 'lebih awal dari metode konsumsi' },
              { icon: PackageX, t: 'Hari kekosongan obat', v: 'turun', s: 'dibanding musim lalu' },
              { icon: Truck, t: 'Pengadaan darurat', v: 'turun', s: 'dibanding musim lalu' },
              { icon: CalendarClock, t: 'Persiapan sebelum BWB', v: '≥ 80%', s: 'persiapan dimulai sebelum BWB' },
            ].map((d, i) => (
              <Reveal key={d.t} delay={i * 80} className="h-full [&>div]:h-full">
                <StatTile
                  title={d.t}
                  value={<Angka nilai={d.v} status="ASUMSI" sumber="Target pilot (usulan tim), Lampiran A1" />}
                  subtext={d.s}
                  statusBadge={<d.icon className="h-4 w-4 text-brand-blue" />}
                />
              </Reveal>
            ))}
          </div>
        </section>

        {/* Jelajahi lainnya */}
        <section>
          <Reveal className="mb-5">
            <SectionTag>JELAJAHI</SectionTag>
            <h2 className="mt-2 font-display text-2xl md:text-3xl font-bold text-ink">Uji, bandingkan, pelajari</h2>
          </Reveal>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {MORE.map((m, i) => (
              <Reveal key={m.to} delay={i * 100} className="h-full">
                <TiltCard className="h-full">
                  <Link to={m.to} className="group block h-full overflow-hidden rounded-card border border-line bg-surface shadow-card transition hover:shadow-elevated">
                    <div className="aspect-[16/9] overflow-hidden">
                      <m.Illu className="transition-transform duration-500 group-hover:scale-105" />
                    </div>
                    <div className="p-5">
                      <h3 className="flex items-center justify-between font-display text-lg font-bold text-ink group-hover:text-brand-blue">
                        {m.title}
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </h3>
                      <p className="mt-1 text-sm text-ink-muted">{m.desc}</p>
                    </div>
                  </Link>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Prinsip */}
        <Reveal>
          <section className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
            {PRINSIP.map((p) => (
              <div key={p.label} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 shadow-card">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue-50 text-brand-blue">
                  <p.icon className="h-5 w-5" />
                </span>
                <span className="text-sm font-semibold text-ink">{p.label}</span>
              </div>
            ))}
          </section>
        </Reveal>
      </div>
    </div>
  );
};
