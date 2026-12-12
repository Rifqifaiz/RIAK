import React from 'react';
import { XCircle, CheckCircle2, FlaskConical, PiggyBank } from 'lucide-react';
import { GradientCard } from '../common/CommonUi';
import { Angka } from '../common/Angka';
import { biayaPengadaan2021, fmtMiliar, SUMBER_DAMPAK_2021 } from '../../engine/dampak2021';

/** Garis waktu 1 Mei → 15 Jul 2021 (75 hari). */
const MULAI = Date.UTC(2021, 4, 1);
const PANJANG = 75;
const pos = (bulan: number, tgl: number) => ((Date.UTC(2021, bulan - 1, tgl) - MULAI) / 86_400_000 / PANJANG) * 100;

interface Penanda {
  label: string;
  dari: [number, number];
  sampai?: [number, number];
}

const BERSAMA: Penanda[] = [
  { label: 'Delta masuk 3 Mei', dari: [5, 3] },
  { label: 'ICU penuh ~21 Jun', dari: [6, 21] },
];

const TANPA: Penanda[] = [
  { label: 'Tahu ICU penuh: saat sudah penuh', dari: [6, 21] },
  { label: 'Putuskan tambah TT 5 Jul', dari: [7, 5] },
  { label: 'Pesan O₂ impor 14 Jul', dari: [7, 14] },
];

const DENGAN: Penanda[] = [
  { label: 'Pesan O₂ 11–28 Mei', dari: [5, 11], sampai: [5, 28] },
  { label: 'Data s.d. 10 Jun', dari: [6, 10] },
  { label: 'Putuskan tambah TT 11–20 Jun', dari: [6, 11], sampai: [6, 20] },
];

const GarisWaktu: React.FC<{ penanda: Penanda[]; warna: 'terlewat' | 'aman' }> = ({ penanda, warna }) => {
  const bg = warna === 'terlewat' ? 'bg-status-terlewat' : 'bg-status-aman';
  const teks = warna === 'terlewat' ? 'text-status-terlewat' : 'text-status-aman';
  return (
    <div className="mt-4" aria-hidden="true">
      <div className="relative h-2 rounded-full bg-surface-2 ring-1 ring-line">
        {BERSAMA.map((p) => (
          <span key={p.label} className="absolute -top-1 h-4 w-px bg-ink-muted/60" style={{ left: `${pos(...p.dari)}%` }} />
        ))}
        {penanda.map((p) =>
          p.sampai ? (
            <span
              key={p.label}
              className={`absolute top-0 h-2 rounded-full ${bg}`}
              style={{ left: `${pos(...p.dari)}%`, width: `${Math.max(1.5, pos(...p.sampai) - pos(...p.dari))}%` }}
            />
          ) : (
            <span
              key={p.label}
              className={`absolute -top-1 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-surface ${bg}`}
              style={{ left: `${pos(...p.dari)}%` }}
            />
          ),
        )}
      </div>
      <div className="relative mt-1.5 h-3 font-mono text-[10px] text-ink-muted">
        <span className="absolute left-0">1 Mei</span>
        <span className="absolute -translate-x-1/2" style={{ left: `${pos(6, 1)}%` }}>1 Jun</span>
        <span className="absolute -translate-x-1/2" style={{ left: `${pos(7, 1)}%` }}>1 Jul</span>
        <span className="absolute right-0">15 Jul</span>
      </div>
      <ul className={`mt-2 space-y-0.5 text-[11px] font-semibold ${teks}`}>
        {penanda.map((p) => (
          <li key={p.label}>● {p.label}</li>
        ))}
      </ul>
    </div>
  );
};

const BARIS: [string, string, string][] = [
  ['Tahu ICU akan penuh', 'saat sudah penuh · 0 hari', '11–15 hari sebelumnya'],
  ['Putuskan tambah TT', '5 Jul', '11–20 Jun'],
  ['Isolasi penuh tanpa kapasitas tambahan', '24 hari', '1–16 hari'],
  ['Pesan O₂ impor (tunggu 4–6 mgg)', '14 Jul, saat krisis', '11–28 Mei'],
];

export const TanpaDenganRiak: React.FC = () => {
  const b = biayaPengadaan2021();
  const biayaTanpa = `${fmtMiliar(b.tanpaRiak.total)} (O₂ ${fmtMiliar(b.tanpaRiak.o2)} + obat ${fmtMiliar(b.tanpaRiak.obat)})`;
  const biayaDengan = `${fmtMiliar(b.denganRiak.total)} (O₂ ${fmtMiliar(b.denganRiak.o2, { bawah: true })} + obat ${fmtMiliar(b.denganRiak.obat, { bawah: true })})`;
  const persen = Math.round(b.persenHemat * 100);

  return (
    <section className="space-y-4" aria-labelledby="judul-tanpa-dengan">
      <GradientCard hoverEffect={false}>
        <div className="mb-4 flex flex-col justify-between gap-3 md:flex-row md:items-start">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">Tanpa RIAK vs Dengan RIAK</span>
            <h3 id="judul-tanpa-dengan" className="mt-1 font-display text-lg font-bold text-ink md:text-xl">
              Dengan RIAK: 15–24 hari lebih awal, ±Rp3 miliar lebih hemat (ilustrasi)
            </h3>
          </div>
          <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-status-aman/30 bg-status-aman-bg px-3 py-1.5 text-xs font-bold text-status-aman">
            <PiggyBank className="h-4 w-4" />
            <span>
              Hemat ±<Angka nilai={fmtMiliar(b.hemat)} status="ILUSTRASI" sumber={SUMBER_DAMPAK_2021} /> · −{persen}% biaya pengadaan
            </span>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-status-terlewat/25 bg-status-terlewat-bg/40 p-4">
            <h4 className="flex items-center gap-2 text-sm font-bold text-status-terlewat">
              <XCircle className="h-4 w-4" /> Tanpa RIAK (kejadian nyata)
            </h4>
            <GarisWaktu penanda={TANPA} warna="terlewat" />
          </div>
          <div className="rounded-xl border border-status-aman/25 bg-status-aman-bg/40 p-4">
            <h4 className="flex items-center gap-2 text-sm font-bold text-status-aman">
              <CheckCircle2 className="h-4 w-4" /> Dengan RIAK (uji retrospektif, data s.d. 10 Jun 2021)
            </h4>
            <GarisWaktu penanda={DENGAN} warna="aman" />
          </div>
        </div>
        <p className="mt-2 text-[11px] text-ink-muted">Garis tipis abu-abu: Delta masuk 3 Mei · ICU penuh ~21 Jun.</p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-surface-2 text-ink-muted">
                <th className="px-3 py-2.5">Keputusan</th>
                <th className="px-3 py-2.5">Tanpa RIAK (kejadian nyata)</th>
                <th className="px-3 py-2.5">Dengan RIAK (uji retrospektif, data s.d. 10 Jun 2021)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {BARIS.map(([k, t, d]) => (
                <tr key={k}>
                  <td className="px-3 py-2.5 font-semibold text-ink">{k}</td>
                  <td className="px-3 py-2.5 font-mono text-status-terlewat">{t}</td>
                  <td className="px-3 py-2.5 font-mono font-semibold text-status-aman">{d}</td>
                </tr>
              ))}
              <tr>
                <td className="px-3 py-2.5 font-semibold text-ink">Biaya pengadaan (ilustrasi)</td>
                <td className="px-3 py-2.5 text-ink">
                  <Angka nilai={biayaTanpa} status="ILUSTRASI" sumber={SUMBER_DAMPAK_2021} />
                  <span className="block text-[11px] text-ink-muted">dibeli saat harga melonjak</span>
                </td>
                <td className="px-3 py-2.5 text-ink">
                  <Angka nilai={biayaDengan} status="ILUSTRASI" sumber={SUMBER_DAMPAK_2021} />
                  <span className="block text-[11px] text-ink-muted">harga normal</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="mt-4 border-t border-line pt-3 text-[11px] leading-relaxed text-ink-muted">
          Garis waktu: uji retrospektif RIAK (INACOVID & rilis Pemprov DKI), Setkab & Kemenkes (Jul 2021), Jakarta Post/Reuters (14 Jul 2021).
          Ilustrasi biaya: 900 tabung O₂ 1 m³ (1 per TT RS darurat; normal ±Rp650 rb vs ±Rp2 jt saat lonjakan, KPPU Jul 2021) + favipiravir 40
          tablet/pasien × 1.000 pasien (HET Rp22.500/tablet; biaya beli &gt;3×, Soegiantoro 2022). Estimasi kontrafaktual, bukan klaim jumlah nyawa.
        </p>
      </GradientCard>

      <div className="flex items-start gap-3 rounded-2xl border border-brand-blue/25 bg-brand-blue-50/50 p-4">
        <FlaskConical className="mt-0.5 h-5 w-5 shrink-0 text-brand-blue" />
        <div className="text-xs leading-relaxed text-ink">
          <h4 className="text-sm font-bold text-ink">Uji berikutnya: DBD 2024 (Fase 0, Jan–Mar 2027)</h4>
          <p className="mt-0.5 text-ink-muted">
            Lolos bila peringatan ≥ 2–4 minggu lebih awal dari metode konsumsi; tingkat alarm palsu dilaporkan.
          </p>
        </div>
      </div>
    </section>
  );
};
