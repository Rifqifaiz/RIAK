import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2, Package, Eye, MessageSquareText, Info, Database, CalendarClock, AlertTriangle, CloudRain, RotateCcw, ArrowRightLeft,
} from 'lucide-react';
import { UsulanMutasiKartu, BarisUsulan } from './UsulanMutasi';
import { jalurSendiri, mutasiUntukBaris, kelebihanPerFaskes, HasilMutasiBaris } from '../../engine/mutasiPaket';
import { GradientCard, TimelineBwb } from '../common/CommonUi';
import { StatusBadge } from '../common/StatusBadge';
import { DataMissing } from '../common/DataMissing';
import { Angka } from '../common/Angka';
import { useDemoPaket, useDiseaseModules } from '../../data/useModules';
import { isPandemi } from '../../data/modules';
import { useScenario } from '../../store/scenario';
import {
  hitungTabel, hitungItem, jumlahKebutuhan, ringkasStatus, statusItem, offsetHariIni, BarisItem, OpsiHitung,
} from '../../engine/paketKebutuhan';
import { fmtTanggal, tambahHari, JalurPengadaan, HasilJalur } from '../../engine/bwbObat';
import { DemoPaketFile, FaskesDemoId, ModulId } from '../../types';

const SUMBER_DEMO = 'Data contoh demo_paket_kebutuhan.json (ILUSTRASI)';
const fmtAngka = (v: number, d = 0) => v.toLocaleString('id-ID', { maximumFractionDigits: d });

/** Jalur pengadaan dengan waktu tunggu yang bisa diubah di Metodologi (store). */
export function useJalur(data: DemoPaketFile | null): JalurPengadaan[] {
  const leadJalur = useScenario((s) => s.leadJalur);
  return useMemo(
    () => (data?.jalur_pengadaan ?? []).map((j) => ({ id: j.id, nama: j.nama, L_hari: leadJalur[j.id] ?? j.L_hari })),
    [data, leadJalur],
  );
}

export function tindakanUntuk(b: BarisItem, m?: HasilMutasiBaris | null, namaPemberi?: (id: string) => string): string {
  const st = statusItem(b);
  if (st === 'TERLEWAT' && m && m.usulan.length > 0) {
    const dari = m.usulan.map((u) => namaPemberi?.(u.dariFaskesId) ?? u.dariFaskesId).join(', ');
    return `Ajukan mutasi dari ${dari}; laporkan ke Sudin.`;
  }
  if (st === 'TIDAK_HABIS') return 'Pantau; stok cukup dalam horizon data contoh.';
  if (st === 'AMAN') return 'Pantau; siapkan dokumen pengadaan.';
  if (st === 'TERLEWAT') return 'Pinjam stok faskes tetangga; ajukan jalur darurat; laporkan ke Sudin.';
  const jalur = b.jalur.find((j) => j.jalurId === b.masihSempat[0]);
  return `Mulai pengadaan lewat ${jalur?.nama.toLowerCase() ?? 'jalur yang masih sempat'}.`;
}

const SelJalur: React.FC<{ j: HasilJalur | undefined }> = ({ j }) => {
  if (!j || !j.bwb || !j.status) return <span className="text-ink-muted">—</span>;
  return (
    <div className="space-y-1 whitespace-nowrap">
      <Angka nilai={fmtTanggal(j.bwb)} status="ILUSTRASI" sumber={`BWB = T_habis − L ${j.L} hari − S (${SUMBER_DEMO})`} />
      <div>
        <StatusBadge
          status={j.status}
          customLabel={`${j.status === 'AMAN' ? 'Aman' : j.status === 'SIAGA' ? 'Siaga' : 'Terlewat'} · ${j.sisaHari === 0 ? 'hari ini' : `${j.sisaHari} hr`}`}
        />
      </div>
    </div>
  );
};

export interface FaskesPrimerProps {
  /** Disuntik oleh fitur lanjutan (mis. simulasi banjir). */
  pengaliKasus?: OpsiHitung['pengaliKasus'];
  /** Slot tambahan di bawah tabel (mis. usulan mutasi). */
  children?: (ctx: KonteksFaskesPrimer) => React.ReactNode;
}

export interface KonteksFaskesPrimer {
  data: DemoPaketFile;
  modul: ModulId;
  faskesId: FaskesDemoId;
  opsi: OpsiHitung;
  baris: BarisItem[];
  terpilih: BarisItem | null;
}

export const pendekFaskes = (nama: string) => nama.replace(' (ILUSTRASI)', '');

export const FaskesPrimer: React.FC<FaskesPrimerProps> = ({ pengaliKasus: pengaliLuar, children }) => {
  const data = useDemoPaket();
  const modulFile = useDiseaseModules();
  const { scenarioId, simulationDate, cadanganS, setScenario, setDate } = useScenario();
  const jalurLengkap = useJalur(data);
  const jalur = useMemo(() => jalurSendiri(jalurLengkap), [jalurLengkap]);
  const jalurMut = jalurLengkap.find((j) => j.id === 'mutasi');
  const [faskesId, setFaskesId] = useState<FaskesDemoId>('A');
  const [itemId, setItemId] = useState<string | null>(null);
  /** Simulasi banjir (FIKTIF): kasus lepto-banjir ×3 selama 21 hari di faskes ini. */
  const [banjirDi, setBanjirDi] = useState<FaskesDemoId | null>(null);

  const modul = (isPandemi(scenarioId) ? null : scenarioId) as ModulId | null;
  const modulInfo = modulFile?.modul.find((m) => m.id === modul);
  const pengaliKasus: OpsiHitung['pengaliKasus'] =
    banjirDi && modul === 'lepto-banjir' ? { faktor: 3, hari: 21, faskesId: banjirDi, modul: 'lepto-banjir' } : pengaliLuar;
  const opsi: OpsiHitung = { hariIniISO: simulationDate, S: cadanganS, jalur, pengaliKasus };
  const opsiLengkap: OpsiHitung = { ...opsi, jalur: jalurLengkap };
  const cadanganDonor = data?.cadangan_donor_hari ?? 7;

  const baris = useMemo(
    () => (data && modul ? hitungTabel(data, modul, faskesId, opsi) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data, modul, faskesId, simulationDate, cadanganS, jalur, pengaliKasus?.faktor, pengaliKasus?.faskesId, pengaliKasus?.modul],
  );
  const mutasi = useMemo(() => {
    const out: Record<string, HasilMutasiBaris | null> = {};
    if (data) for (const b of baris) out[b.item.id] = mutasiUntukBaris(data, b, opsiLengkap, cadanganDonor);
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, baris, jalurLengkap, cadanganDonor]);

  useEffect(() => {
    if (baris.length && !baris.some((b) => b.item.id === itemId)) setItemId(baris[0].item.id);
  }, [baris, itemId]);

  if (!data) return <p className="p-6 text-sm text-ink-muted">Memuat data contoh faskes primer…</p>;

  const terpilih = baris.find((b) => b.item.id === itemId) ?? baris[0] ?? null;
  const faskes = data.faskes.find((f) => f.id === faskesId)!;
  const namaFaskes = (id: string) => pendekFaskes(data.faskes.find((f) => f.id === id)?.nama ?? id);
  const barisUsulan: BarisUsulan[] = baris
    .map((b) => ({ b, m: mutasi[b.item.id] }))
    .filter((x): x is BarisUsulan => !!x.m && x.m.usulan.length > 0);
  const mutTerpilih = terpilih ? mutasi[terpilih.item.id] : null;
  const kelebihanTerpilih = terpilih ? kelebihanPerFaskes(data, terpilih, opsiLengkap, cadanganDonor) : {};
  const pemberiTerpilih = new Set(mutTerpilih?.usulan.map((u) => u.dariFaskesId) ?? []);
  const ringkas = ringkasStatus(baris);
  const bwbTerdekat = baris
    .flatMap((b) => b.jalur)
    .filter((j) => j.bwb && j.status !== 'TERLEWAT')
    .map((j) => j.bwb as string)
    .sort()[0];
  const diLuarHorizon = offsetHariIni(data, simulationDate) === null;
  const akhirData = tambahHari(data.tanggal_mulai, data.horizon_hari - 1);

  // Paket Kebutuhan per Kejadian: dikelompokkan per kelompok rentan
  const perKelompok = baris.reduce<Record<string, BarisItem[]>>((acc, b) => {
    (acc[b.item.kelompok] ??= []).push(b);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-2 rounded-2xl border border-transparency-ilustrasi/40 bg-transparency-ilustrasi/10 p-3 text-xs text-ink">
        <span className="shrink-0 rounded-full bg-transparency-ilustrasi px-2 py-0.5 text-[10px] font-bold text-white">ILUSTRASI</span>
        <span>
          Data contoh, bukan stok faskes nyata. {data.catatan}
        </span>
      </div>

      {/* Pemilih */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-line bg-surface p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <label className="block text-xs font-bold text-ink-muted">
          Faskes (contoh)
          <select
            value={faskesId}
            onChange={(e) => setFaskesId(e.target.value as FaskesDemoId)}
            className="mt-1.5 w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-xs font-semibold text-ink focus:border-brand-blue focus:outline-none"
          >
            {data.faskes.map((f) => (
              <option key={f.id} value={f.id}>{f.nama}</option>
            ))}
          </select>
        </label>
        <label className="block text-xs font-bold text-ink-muted">
          Pola / modul
          <select
            value={modul ?? ''}
            onChange={(e) => setScenario(e.target.value as ModulId)}
            className="mt-1.5 w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-xs font-semibold text-ink focus:border-brand-blue focus:outline-none"
          >
            {!modul && <option value="">Pilih pola (pandemi memakai tampilan RS)</option>}
            {modulFile?.modul
              .filter((m) => m.id !== 'covid-delta')
              .map((m) => (
                <option key={m.id} value={m.id}>{m.nama} · {m.pola}</option>
              ))}
          </select>
        </label>
        <label className="block text-xs font-bold text-ink-muted">
          Hari ini (simulasi)
          <input
            type="date"
            value={simulationDate}
            onChange={(e) => e.target.value && setDate(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-line bg-surface-2 px-3 py-2 font-mono text-xs font-bold text-ink focus:border-brand-blue focus:outline-none"
          />
        </label>
        <div className="text-xs font-bold text-ink-muted">
          Cadangan administrasi S
          <div className="mt-1.5 rounded-xl border border-line bg-surface-2 px-3 py-2 font-mono text-xs font-bold text-ink">
            {cadanganS} hari <span className="font-sans font-normal text-ink-muted">(ubah di pengaturan skenario)</span>
          </div>
        </div>
      </div>

      {/* Simulasi banjir (FIKTIF) */}
      <div className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-xs text-ink-muted">
          <span className="rounded-full bg-transparency-fiktif px-1.5 py-0.5 text-[9px] font-bold text-white">FIKTIF</span>
          {banjirDi && modul === 'lepto-banjir' ? (
            <span className="font-semibold text-ink">
              Simulasi banjir aktif di {namaFaskes(banjirDi)}: kasus Leptospirosis & Diare ×3 selama 21 hari mulai {fmtTanggal(simulationDate)}.
            </span>
          ) : (
            <span>Uji skenario bencana: kasus Leptospirosis & Diare di faskes terpilih dikali 3 selama 21 hari.</span>
          )}
        </p>
        {banjirDi && modul === 'lepto-banjir' ? (
          <button
            type="button"
            onClick={() => setBanjirDi(null)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-line bg-surface-2 px-3 py-2 text-xs font-bold text-ink hover:border-brand-blue/40"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Kembalikan
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (modul !== 'lepto-banjir') setScenario('lepto-banjir');
              setBanjirDi(faskesId);
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-blue px-3 py-2 text-xs font-bold text-white shadow-sm hover:bg-brand-blue/90"
          >
            <CloudRain className="h-3.5 w-3.5" /> Simulasikan banjir di faskes ini
          </button>
        )}
      </div>

      {!modul && (
        <GradientCard hoverEffect={false}>
          <p className="flex items-center gap-2 text-sm text-ink-muted">
            <Info className="h-4 w-4 shrink-0" /> Skenario pandemi memakai tampilan RS (kapasitas TT/ICU/O₂). Pilih salah satu dari empat pola
            sepanjang tahun untuk melihat BWB obat & BMHP.
          </p>
        </GradientCard>
      )}

      {modul && diLuarHorizon && (
        <GradientCard hoverEffect={false}>
          <DataMissing
            label={`Data contoh hanya tersedia ${fmtTanggal(data.tanggal_mulai)} – ${fmtTanggal(akhirData)}. Ubah tanggal simulasi.`}
            showLink={false}
          />
        </GradientCard>
      )}

      {modul && !diLuarHorizon && (
        <>
          {/* Kartu ringkas */}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            <div className="col-span-2 flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 shadow-card md:col-span-1">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue-50 text-brand-blue">
                <Building2 className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold leading-tight text-ink">{faskes.nama.replace(' (ILUSTRASI)', '')}</span>
                <span className="block text-[11px] text-ink-muted">{faskes.wilayah_sudin} · {modulInfo?.nama}</span>
              </span>
            </div>
            {(['AMAN', 'SIAGA', 'TERLEWAT'] as const).map((st) => (
              <div key={st} className="rounded-2xl border border-line bg-surface p-4 shadow-card">
                <StatusBadge status={st} />
                <div className="mt-2 font-mono text-2xl font-extrabold text-ink">{ringkas[st]}</div>
                <div className="text-[11px] text-ink-muted">item obat & BMHP</div>
              </div>
            ))}
            <div className="rounded-2xl border border-line bg-surface p-4 shadow-card">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
                <CalendarClock className="h-3.5 w-3.5" /> BWB terdekat
              </div>
              <div className="mt-2 font-mono text-lg font-extrabold text-ink">
                {bwbTerdekat ? <Angka nilai={fmtTanggal(bwbTerdekat)} status="ILUSTRASI" sumber={SUMBER_DEMO} /> : '—'}
              </div>
              <div className="text-[11px] text-ink-muted">jalur yang masih sempat</div>
            </div>
          </div>

          {/* Tabel BWB obat & BMHP */}
          <GradientCard hoverEffect={false}>
            <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <h3 className="font-display text-lg font-bold text-ink">BWB obat & BMHP per jalur pengadaan</h3>
                <p className="text-xs text-ink-muted">
                  <span className="font-mono font-semibold">BWB = T<sub>habis</sub> − L − S</span> · urut: semua jalur lewat paling atas, lalu BWB
                  terdekat. Klik baris untuk rincian.
                </p>
              </div>
              <div className="text-xs font-mono text-ink-muted">
                Hari ini: <span className="font-bold text-brand-blue">{fmtTanggal(simulationDate)}</span> · S = {cadanganS} hari
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-line bg-surface-2 text-ink-muted">
                    <th className="px-3 py-3">Item</th>
                    <th className="px-3 py-3">Kelompok → bentuk sediaan</th>
                    <th className="px-3 py-3 font-mono">Stok</th>
                    <th className="px-3 py-3 font-mono">T<sub>habis</sub> (P90)</th>
                    {jalur.map((j) => (
                      <th key={j.id} className="px-3 py-3">
                        {j.nama}
                        <span className="block font-mono font-normal">L {j.L_hari} hari</span>
                      </th>
                    ))}
                    {jalurMut && (
                      <th className="px-3 py-3">
                        {jalurMut.nama}
                        <span className="block font-mono font-normal">L {jalurMut.L_hari} hari</span>
                      </th>
                    )}
                    <th className="px-3 py-3">Jalur yang masih sempat</th>
                    <th className="px-3 py-3">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {baris.map((b) => {
                    const aktif = terpilih?.item.id === b.item.id;
                    return (
                      <tr
                        key={b.item.id}
                        onClick={() => setItemId(b.item.id)}
                        className={`cursor-pointer align-top transition ${aktif ? 'bg-brand-blue-50/60' : 'hover:bg-surface-2/60'}`}
                      >
                        <td className="px-3 py-3 font-semibold text-ink">
                          {b.item.nama}
                          <span className="mt-0.5 block font-normal">
                            {b.item.kode_kfa ?? <DataMissing label="Kode KFA belum dipetakan" showLink={false} />}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-ink-muted">
                          <span className="font-semibold text-ink">{b.item.kelompok}</span> → {b.item.bentuk_sediaan}
                        </td>
                        <td className="px-3 py-3 font-mono">
                          <Angka nilai={b.stok} status="ILUSTRASI" sumber={SUMBER_DEMO} /> {b.item.satuan}
                        </td>
                        <td className="px-3 py-3 font-mono">
                          {b.tHabis ? (
                            <Angka nilai={fmtTanggal(b.tHabis)} status="ILUSTRASI" sumber={`Kebutuhan kumulatif P90 > stok (${SUMBER_DEMO})`} />
                          ) : (
                            <span className="text-ink-muted">tidak habis dalam {b.kebutuhanP90.length} hari</span>
                          )}
                        </td>
                        {jalur.map((j) => (
                          <td key={j.id} className="px-3 py-3">
                            <SelJalur j={b.jalur.find((x) => x.jalurId === j.id)} />
                          </td>
                        ))}
                        {jalurMut && (
                          <td className="px-3 py-3">
                            {mutasi[b.item.id]?.berlaku ? (
                              <SelJalur
                                j={{
                                  jalurId: 'mutasi',
                                  nama: jalurMut.nama,
                                  L: jalurMut.L_hari,
                                  bwb: mutasi[b.item.id]!.bwb,
                                  status: mutasi[b.item.id]!.status,
                                  sisaHari: mutasi[b.item.id]!.sisaHari,
                                }}
                              />
                            ) : (
                              <span className="cursor-help text-ink-muted" title="Mutasi hanya diusulkan bila jalur pengadaan sendiri sudah tidak sempat">
                                —
                              </span>
                            )}
                          </td>
                        )}
                        <td className="px-3 py-3 text-ink">
                          {b.masihSempat.length || mutasi[b.item.id]?.masihSempat
                            ? [
                                ...b.masihSempat.map((id) => jalur.find((j) => j.id === id)?.nama),
                                ...(mutasi[b.item.id]?.masihSempat ? ['Mutasi'] : []),
                              ].join(', ')
                            : b.tHabis
                              ? <span className="font-semibold text-status-terlewat">Tidak ada</span>
                              : '—'}
                        </td>
                        <td className="max-w-[220px] px-3 py-3 leading-snug text-ink-muted">{tindakanUntuk(b, mutasi[b.item.id], namaFaskes)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3 text-[11px] text-ink-muted">
              <Database className="h-3.5 w-3.5" />
              {['Stok: SMILE/SSL (E1)', 'Konsumsi: JakSIMPUS (E2)', 'Sinyal: SKDR (A)', 'Waktu tunggu: Tabel RIAK (G)', 'Kode: KFA (H)', 'Umur data: —'].map((c) => (
                <span key={c} className="rounded-full border border-line bg-surface-2 px-2 py-0.5 font-semibold">{c}</span>
              ))}
              <span className="italic">Nol input baru: di produk, angka ini dibaca dari sistem resmi.</span>
              <Link to="/metodologi" className="ml-auto font-semibold text-brand-blue hover:underline">Ubah waktu tunggu jalur →</Link>
            </div>
          </GradientCard>

          {barisUsulan.length > 0 && (
            <UsulanMutasiKartu data={data} penerimaId={faskesId} baris={barisUsulan} hariIniISO={simulationDate} S={cadanganS} cadanganDonorHari={cadanganDonor} />
          )}

          {children?.({ data, modul, faskesId, opsi, baris, terpilih })}

          {terpilih && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Penjelasan + garis waktu */}
              <GradientCard hoverEffect={false}>
                <h3 className="mb-3 flex items-center gap-2 font-display text-base font-bold text-ink">
                  <MessageSquareText className="h-4 w-4 text-brand-blue" /> Penjelasan rekomendasi
                </h3>
                <p className="text-sm leading-relaxed text-ink">
                  {penjelasan(terpilih, faskes.nama, jalur, cadanganS)}
                  {mutTerpilih && mutTerpilih.usulan.length > 0 && <> {kalimatMutasi(terpilih, mutTerpilih, namaFaskes, cadanganDonor)}</>}
                </p>
                <p className="mt-2 text-[11px] italic text-ink-muted">
                  Teks templat deterministik. Pada produk, penjelasan ditulis LLM; LLM tidak menghitung BWB.
                </p>
                {terpilih.tHabis && (
                  <div className="mt-4">
                    <TimelineBwb
                      tanggalHariIni={fmtTanggal(simulationDate)}
                      tanggalBwb={fmtTanggal(
                        terpilih.jalur.find((j) => j.status !== 'TERLEWAT')?.bwb ??
                          (mutTerpilih?.masihSempat ? mutTerpilih.bwb : null) ??
                          terpilih.jalur[terpilih.jalur.length - 1]?.bwb,
                      )}
                      tanggalPenuh={fmtTanggal(terpilih.tHabis)}
                      labelAkhir="Stok Habis"
                    />
                  </div>
                )}
              </GradientCard>

              {/* Visibilitas stok lintas faskes */}
              <GradientCard hoverEffect={false}>
                <h3 className="mb-1 flex items-center gap-2 font-display text-base font-bold text-ink">
                  <Eye className="h-4 w-4 text-brand-blue" /> Visibilitas stok lintas faskes
                </h3>
                <p className="mb-3 text-xs text-ink-muted">{terpilih.item.nama} di tiga faskes contoh ({faskes.wilayah_sudin}).</p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-line text-ink-muted">
                        <th className="py-2 pr-2">Faskes</th>
                        <th className="py-2 pr-2 font-mono">Stok</th>
                        <th className="py-2 pr-2 font-mono">T<sub>habis</sub></th>
                        <th className="py-2 pr-2">Status reguler / darurat</th>
                        <th className="py-2 font-mono">Kelebihan yang bisa dibagi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {data.faskes.map((f) => {
                        const r = hitungItem(data, terpilih.item, f.id, opsi);
                        return (
                          <tr key={f.id} className={f.id === faskesId ? 'bg-brand-blue-50/50' : pemberiTerpilih.has(f.id) ? 'bg-status-aman-bg/50' : ''}>
                            <td className="py-2 pr-2 font-semibold text-ink">
                              {f.nama.replace(' (ILUSTRASI)', '')}
                              {pemberiTerpilih.has(f.id) && (
                                <span className="mt-0.5 flex items-center gap-1 text-[10px] font-bold text-status-aman">
                                  <ArrowRightLeft className="h-3 w-3" /> pemberi diusulkan
                                </span>
                              )}
                            </td>
                            <td className="py-2 pr-2 font-mono">
                              <Angka nilai={r?.stok ?? 0} status="ILUSTRASI" sumber={SUMBER_DEMO} />
                            </td>
                            <td className="py-2 pr-2 font-mono">{r?.tHabis ? fmtTanggal(r.tHabis) : '—'}</td>
                            <td className="space-x-1 py-2 pr-2">
                              {r?.jalur.map((j) => (j.status ? <StatusBadge key={j.jalurId} status={j.status} customLabel={j.status} /> : null))}
                            </td>
                            <td className="py-2 font-mono">
                              <Angka
                                nilai={kelebihanTerpilih[f.id] ?? 0}
                                status="ILUSTRASI"
                                sumber={`Stok − kebutuhan P90 s.d. pengadaan reguler tiba − cadangan ${cadanganDonor} hari (${SUMBER_DEMO})`}
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </GradientCard>
            </div>
          )}

          {/* Paket Kebutuhan per Kejadian */}
          <GradientCard hoverEffect={false}>
            <h3 className="mb-1 flex items-center gap-2 font-display text-base font-bold text-ink">
              <Package className="h-4 w-4 text-brand-pink" /> Paket Kebutuhan per Kejadian · {modulInfo?.nama}
            </h3>
            <p className="mb-4 text-xs text-ink-muted">
              Jumlah kebutuhan 30 hari ke depan (rentang P50–P90), dikelompokkan per kelompok rentan → bentuk sediaan.
            </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {Object.entries(perKelompok).map(([kelompok, items]) => (
                <div key={kelompok} className="rounded-xl border border-line bg-surface-2 p-3">
                  <div className="mb-2 text-sm font-bold text-ink">{kelompok}</div>
                  <ul className="space-y-1.5 text-xs">
                    {items.map((b) => {
                      const j = jumlahKebutuhan(b, 30);
                      return (
                        <li key={b.item.id} className="flex items-baseline justify-between gap-2">
                          <span className="text-ink-muted">{b.item.nama}</span>
                          <span className="shrink-0 font-mono text-ink">
                            <Angka
                              nilai={`${fmtAngka(Math.round(j.p50))}–${fmtAngka(Math.ceil(j.p90))}`}
                              status="ILUSTRASI"
                              sumber={`Kebutuhan(t) = Kasus × proporsi × jumlah × lama (${SUMBER_DEMO})`}
                            />{' '}
                            {b.item.satuan}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-[11px] text-ink-muted">
              <AlertTriangle className="h-3.5 w-3.5" /> Parameter klinis (proporsi, jumlah, lama pemakaian) menunggu verifikasi tim klinis dari pedoman resmi.
            </p>
          </GradientCard>
        </>
      )}
    </div>
  );
};

/** Kalimat tambahan bila ada usulan mutasi (templat, bukan LLM). */
export function kalimatMutasi(b: BarisItem, m: HasilMutasiBaris, nama: (id: string) => string, cadanganHari: number): string {
  const bagian = m.usulan.map(
    (u) => `mutasi ${fmtAngka(u.jumlah)} ${b.item.satuan} dari ${nama(u.dariFaskesId)} (kelebihan ${fmtAngka(u.kelebihanPemberi)} ${b.item.satuan} setelah menyisakan cadangan ${cadanganHari} hari)`,
  );
  const mulai =
    m.sisaHari === null ? '' : m.sisaHari > 0 ? `, dimulai paling lambat ${fmtTanggal(m.bwb)}` : m.sisaHari === 0 ? ', dimulai paling lambat hari ini' : `; tenggat mutasi pun sudah lewat ${-m.sisaHari} hari, kirim secepatnya`;
  const sisa = m.sisaKekurangan > 0 ? ` Masih kurang ${fmtAngka(m.sisaKekurangan)} ${b.item.satuan}: laporkan ke Sudin.` : '';
  return `Usulan: ${bagian.join('; ')}${mulai}.${sisa}`;
}

/** Teks penjelasan templat (bukan LLM). */
export function penjelasan(b: BarisItem, namaFaskes: string, jalur: JalurPengadaan[], S: number): string {
  const nama = `${b.item.nama} ${namaFaskes.replace(' (ILUSTRASI)', '')}`;
  if (!b.tHabis) return `Stok ${nama} (${fmtAngka(b.stok)} ${b.item.satuan}) diperkirakan cukup selama horizon data contoh (skenario P90). Pantau mingguan.`;
  const kalimat = b.jalur.map((j) => {
    const def = jalur.find((x) => x.id === j.jalurId);
    const waktu = `${def?.L_hari ?? j.L} hari + ${S} hari administrasi`;
    return j.status === 'TERLEWAT'
      ? `${j.nama} (${waktu}) sudah lewat tenggat sejak ${fmtTanggal(j.bwb)}`
      : `${j.nama} (${waktu}) harus dimulai paling lambat ${fmtTanggal(j.bwb)}`;
  });
  return `Stok ${nama} (${fmtAngka(b.stok)} ${b.item.satuan}) diperkirakan habis ${fmtTanggal(b.tHabis)} (P90). ${kalimat.join('; ')}.`;
}
