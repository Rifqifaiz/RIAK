import React, { useState } from 'react';
import { SectionTag, GradientCard } from '../components/common/CommonUi';
import { StatusBadge } from '../components/common/StatusBadge';
import { Play, AlertTriangle, FileText, CheckCircle2, RotateCcw } from 'lucide-react';
import { useScenario, SKENARIO, cariSkenario } from '../store/scenario';
import { ModulIcon } from '../components/common/ModulIcon';
import { SkenarioId } from '../types';
import { useDemoPaket } from '../data/useModules';
import { useJalur, pendekFaskes } from '../components/respons/FaskesPrimer';
import { UsulanMutasiKartu, BarisUsulan } from '../components/respons/UsulanMutasi';
import { hitungTabel } from '../engine/paketKebutuhan';
import { jalurSendiri, mutasiUntukBaris } from '../engine/mutasiPaket';

interface Inject {
  label: string;
  pesan: string;
  /** Efek simulasi: banjir di faskes contoh B (kasus lepto-banjir ×3 selama 21 hari). */
  efek?: 'banjir-B';
}

/** Inject latihan per pola. Semua angka di dalamnya FIKTIF (untuk latihan, bukan data nyata). */
const INJECT_PANDEMI: Inject[] = [
  { label: 'Pengiriman Oksigen Tertunda 7 Hari', pesan: 'Pengiriman pasokan oksigen tertunda 7 hari akibat gangguan rantai pasok pabrik.' },
  { label: 'RS Rujukan Menutup ICU Sementara', pesan: 'RS Rujukan Utama menutup sementara 30% tempat tidur ICU untuk sterilisasi.' },
  { label: 'Lonjakan Kasus Impor Bandara (2×)', pesan: 'Lonjakan kepulangan jemaah/wisatawan: kasus impor awal melonjak 2× lipat.' },
  { label: 'Tenaga Perawat Sakit 15%', pesan: 'Klaster internal nakes: 15% perawat isolasi terkonfirmasi sakit.' },
];

export const INJECT_PER_POLA: Record<SkenarioId, Inject[]> = {
  dbd: [
    { label: 'Prakiraan BMKG: hujan di atas normal 3 minggu', pesan: 'Prakiraan BMKG: curah hujan di atas normal 3 minggu ke depan.' },
    { label: 'Infus jalur reguler tertunda 10 hari', pesan: 'Pengiriman infus jalur reguler tertunda 10 hari.' },
  ],
  ispa: [
    { label: 'PM2.5 > ambang sehat 7 hari', pesan: 'PM2.5 di atas ambang sehat 7 hari berturut-turut.' },
    { label: 'Sirup anak menipis di puskesmas tetangga', pesan: 'Stok sirup anak menipis di puskesmas tetangga.' },
  ],
  'lepto-banjir': [
    { label: 'Peringatan dini banjir BMKG', pesan: 'Peringatan dini banjir BMKG untuk wilayah Anda.' },
    { label: 'Posko pengungsi dibuka (300 orang)', pesan: 'Posko pengungsi dibuka untuk 300 orang.' },
    {
      label: 'Banjir melanda wilayah faskes B; posko pengungsi dibuka',
      pesan: 'Banjir melanda wilayah Puskesmas Contoh B; posko pengungsi dibuka. Kasus Leptospirosis & Diare di faskes B diperkirakan ×3 selama 21 hari.',
      efek: 'banjir-B',
    },
  ],
  'campak-klb': [
    { label: 'Cakupan MR kelurahan X < 80%', pesan: 'Cakupan imunisasi MR kelurahan X di bawah 80%.' },
    { label: 'Libur sekolah & arus mudik dimulai', pesan: 'Libur sekolah dan arus mudik dimulai.' },
  ],
  'covid-delta': INJECT_PANDEMI,
  'disease-x-sedang': INJECT_PANDEMI,
};

const KEPUTUSAN_CONTOH: Record<SkenarioId, [string, string]> = {
  dbd: ['Infus RL', 'Ajukan pengadaan lewat jalur darurat Sudin'],
  ispa: ['Sirup parasetamol anak', 'Mulai pengadaan jalur reguler'],
  'lepto-banjir': ['Doksisiklin & oralit', 'Siapkan paket posko pengungsi'],
  'campak-klb': ['Vaksin MR & vitamin A', 'Minta alokasi program untuk ORI'],
  'covid-delta': ['Obat Antiviral', 'Rilis Stok Penyangga Gudang Farmasi'],
  'disease-x-sedang': ['Obat Antiviral', 'Rilis Stok Penyangga Gudang Farmasi'],
};

interface DecisionLogItem {
  id: number;
  waktu: string;
  sumberDaya: string;
  tindakan: string;
  sebelumBwb: boolean;
}

export const Latihan: React.FC = () => {
  const [skenario, setSkenario] = useState<string>('sedang');
  const [logs, setLogs] = useState<DecisionLogItem[]>([
    {
      id: 1,
      waktu: 'Hari ke-8',
      sumberDaya: 'Oksigen Likuid',
      tindakan: 'Kirim PO Darurat ke Pemasok Regional',
      sebelumBwb: true,
    },
    {
      id: 2,
      waktu: 'Hari ke-14',
      sumberDaya: 'TT ICU Tambahan',
      tindakan: 'Konversi Ruang Rawat Biasa menjadi HCU/ICU',
      sebelumBwb: true,
    },
  ]);

  const [activeInject, setActiveInject] = useState<string | null>(null);
  const [efek, setEfek] = useState<Inject['efek'] | null>(null);
  const { scenarioId, setScenario, simulationDate, cadanganS } = useScenario();
  const paket = useDemoPaket();
  const jalurLengkap = useJalur(paket);
  const pola = cariSkenario(scenarioId);
  const injects = INJECT_PER_POLA[scenarioId] ?? INJECT_PANDEMI;

  function addInject(msg: string, ef?: Inject['efek']) {
    setActiveInject(msg);
    setEfek(ef ?? null);
  }

  // Efek inject banjir: hitung usulan mutasi untuk faskes B (FIKTIF + data contoh ILUSTRASI)
  const usulanBanjir: BarisUsulan[] = (() => {
    if (efek !== 'banjir-B' || !paket || scenarioId !== 'lepto-banjir') return [];
    const opsi = {
      hariIniISO: simulationDate,
      S: cadanganS,
      jalur: jalurSendiri(jalurLengkap),
      pengaliKasus: { faktor: 3, hari: 21, faskesId: 'B' as const, modul: 'lepto-banjir' as const },
    };
    return hitungTabel(paket, 'lepto-banjir', 'B', opsi)
      .map((b) => ({ b, m: mutasiUntukBaris(paket, b, { ...opsi, jalur: jalurLengkap }, paket.cadangan_donor_hari ?? 7) }))
      .filter((x): x is BarisUsulan => !!x.m && x.m.usulan.length > 0);
  })();

  function addDecision(sumberDaya: string, tindakan: string, sebelumBwb = true) {
    setLogs((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        waktu: 'Hari ke-18',
        sumberDaya,
        tindakan,
        sebelumBwb,
      },
    ]);
  }

  const tindakanSebelumBwbCount = logs.filter(l => l.sebelumBwb).length;
  const persenTepat = logs.length > 0 ? Math.round((tindakanSebelumBwbCount / logs.length) * 100) : 100;

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 space-y-8">
      {/* Header */}
      <div>
        <SectionTag>MASA DAMAI: SIMULASI KESIAPSIAGAAN</SectionTag>
        <h1 className="mt-2 font-display text-3xl md:text-4xl font-extrabold text-ink tracking-tight">
          Mode Latihan — Simulasi Meja (Tabletop) per Pola
        </h1>
        <p className="mt-2 text-sm text-ink-muted max-w-3xl leading-relaxed">
          Simulasi latihan kesiapsiagaan meja (tabletop exercise) bagi jajaran pimpinan faskes dan dinas kesehatan untuk menguji kecepatan pengambilan keputusan logistik sebelum krisis terjadi.
        </p>
        <div className="mt-4 h-0.5 w-full bg-brand-gradient rounded-full" />
      </div>

      {/* Pemilih pola latihan */}
      <div className="rounded-2xl border border-line bg-surface p-4 shadow-sm">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-ink-muted">Pola latihan</span>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-ink-muted">
            <span className="rounded-full bg-transparency-fiktif px-1.5 py-0.5 text-[9px] font-bold text-white">FIKTIF</span>
            Semua angka dalam inject adalah skenario latihan, bukan data nyata.
          </span>
        </div>
        <div role="radiogroup" aria-label="Pola latihan" className="flex flex-wrap gap-2">
          {SKENARIO.map((sk) => (
            <button
              key={sk.id}
              role="radio"
              aria-checked={scenarioId === sk.id}
              onClick={() => {
                setScenario(sk.id);
                setActiveInject(null);
                setEfek(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                scenarioId === sk.id
                  ? 'border-brand-blue bg-brand-blue text-white shadow-sm'
                  : 'border-line bg-surface-2 text-ink-muted hover:border-brand-blue/40 hover:text-ink'
              }`}
            >
              <ModulIcon ikon={sk.ikon} className="h-3.5 w-3.5" /> {sk.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Facilitator Panel */}
        <div className="space-y-6">
          <GradientCard hoverEffect={false}>
            <div className="flex items-center gap-2 mb-3 text-brand-pink font-bold text-sm">
              <AlertTriangle className="h-4 w-4" />
              <h3>Panel Fasilitator (Injects)</h3>
            </div>
            <p className="text-xs text-ink-muted mb-4">
              Klik tombol untuk memunculkan disrupsi logistik tak terduga kepada peserta latihan:
            </p>

            <div className="space-y-2.5">
              {injects.map((inj) => (
                <button
                  key={inj.label}
                  onClick={() => addInject(inj.pesan, inj.efek)}
                  className="w-full text-left p-2.5 rounded-xl border border-line bg-surface-2 hover:border-brand-pink hover:bg-brand-pink-50/30 text-xs font-semibold text-ink transition"
                >
                  + {inj.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-ink-muted">
              Pola: <span className="font-semibold text-ink">{pola.label}</span> ·{' '}
              <span className="rounded-full bg-transparency-fiktif px-1.5 py-0.5 text-[9px] font-bold text-white">FIKTIF</span>
            </p>

            {activeInject && (
              <div className="mt-4 p-3 rounded-xl bg-status-terlewat-bg border border-status-terlewat/30 text-xs text-ink">
                <span className="font-bold text-status-terlewat block mb-1">INJECT AKTIF (FIKTIF):</span>
                {activeInject}
              </div>
            )}
          </GradientCard>

          {/* Quick Metrics */}
          <GradientCard hoverEffect={false}>
            <h4 className="text-xs font-bold text-ink uppercase mb-2">Evaluasi Respons Peserta</h4>
            <div className="space-y-3">
              <div>
                <span className="text-xs text-ink-muted">Tindakan Sebelum BWB Terlewat:</span>
                <div className="font-mono text-2xl font-bold text-status-aman">{persenTepat}%</div>
              </div>
              <div>
                <span className="text-xs text-ink-muted">Total Keputusan Dicatat:</span>
                <div className="font-mono text-lg font-bold text-ink">{logs.length} keputusan</div>
              </div>
            </div>
          </GradientCard>
        </div>

        {/* Decision Log & Action */}
        <div className="lg:col-span-2 space-y-6">
          <GradientCard hoverEffect={false}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-line">
              <div>
                <h3 className="font-display text-lg font-bold text-ink">Log Keputusan Peserta</h3>
                <p className="text-xs text-ink-muted">Pencatatan tindakan mitigasi yang diambil selama skenario berjalan</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => addDecision(...KEPUTUSAN_CONTOH[scenarioId])}
                  className="rounded-xl bg-brand-blue px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-blue/90 shadow transition"
                >
                  + Catat Keputusan
                </button>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-line bg-surface-2 text-ink-muted">
                    <th className="py-2.5 px-3">Waktu Simulasi</th>
                    <th className="py-2.5 px-3">Sumber Daya</th>
                    <th className="py-2.5 px-3">Tindakan Peserta</th>
                    <th className="py-2.5 px-3 text-center">Ketepatan Waktu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {logs.map((l) => (
                    <tr key={l.id} className="hover:bg-surface-2/60 transition">
                      <td className="py-2.5 px-3 font-mono font-semibold text-ink">{l.waktu}</td>
                      <td className="py-2.5 px-3 font-medium text-ink">{l.sumberDaya}</td>
                      <td className="py-2.5 px-3 text-ink-muted">{l.tindakan}</td>
                      <td className="py-2.5 px-3 text-center">
                        {l.sebelumBwb ? (
                          <span className="inline-flex items-center gap-1 text-status-aman font-bold">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Sebelum BWB
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-status-terlewat font-bold">
                            <AlertTriangle className="h-3.5 w-3.5" /> Setelah BWB
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 border-t border-line pt-4 flex items-center justify-between text-xs text-ink-muted">
              <span>Disimpan secara lokal di browser (`localStorage`).</span>
              <button
                onClick={() => window.print()}
                className="font-semibold text-brand-blue hover:underline"
              >
                Cetak Ringkasan Latihan (PDF) →
              </button>
            </div>
          </GradientCard>
        </div>
      </div>

      {efek === 'banjir-B' && paket && (
        usulanBanjir.length > 0 ? (
          <UsulanMutasiKartu
            data={paket}
            penerimaId="B"
            baris={usulanBanjir}
            hariIniISO={simulationDate}
            S={cadanganS}
            cadanganDonorHari={paket.cadangan_donor_hari ?? 7}
            tampilPeta={false}
            onCatat={(b, u) =>
              addDecision(
                b.item.nama,
                `Usulkan mutasi ${u.jumlah.toLocaleString('id-ID')} ${b.item.satuan} dari ${pendekFaskes(
                  paket.faskes.find((f) => f.id === u.dariFaskesId)?.nama ?? u.dariFaskesId,
                )} ke Puskesmas Contoh B (persetujuan Sudin)`,
                u.statusMutasi !== 'TERLEWAT',
              )
            }
          />
        ) : (
          <GradientCard hoverEffect={false}>
            <p className="text-xs text-ink-muted">
              Dengan tanggal simulasi & cadangan S saat ini, jalur pengadaan Puskesmas Contoh B masih sempat, jadi belum ada usulan mutasi.
            </p>
          </GradientCard>
        )
      )}
    </div>
  );
};

