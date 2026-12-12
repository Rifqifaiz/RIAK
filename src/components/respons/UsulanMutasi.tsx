import React, { useEffect, useState } from 'react';
import { MapContainer, CircleMarker, Polyline, Tooltip as LeafletTooltip } from 'react-leaflet';
import { ArrowRightLeft, ChevronDown, ClipboardCopy, AlertTriangle, CheckCircle2, ClipboardCheck } from 'lucide-react';
import { GradientCard } from '../common/CommonUi';
import { StatusBadge } from '../common/StatusBadge';
import { Angka } from '../common/Angka';
import { DataMissing } from '../common/DataMissing';
import { BaseLayers } from '../map/FacilityLayer';
import { useTheme } from '../common/theme';
import { BarisItem } from '../../engine/paketKebutuhan';
import { HasilMutasiBaris } from '../../engine/mutasiPaket';
import { UsulanMutasi } from '../../engine/mutasi';
import { fmtTanggal } from '../../engine/bwbObat';
import { DemoPaketFile, FaskesDemoId } from '../../types';

export interface BarisUsulan {
  b: BarisItem;
  m: HasilMutasiBaris;
}

const SUMBER = 'Data contoh demo_paket_kebutuhan.json (ILUSTRASI)';
const fmt = (v: number) => v.toLocaleString('id-ID', { maximumFractionDigits: 1 });
const pendek = (n: string) => n.replace(' (ILUSTRASI)', '');

/** Templat draf nota permintaan mutasi (tidak mengirim apa pun). */
export function drafNota(data: DemoPaketFile, b: BarisItem, u: UsulanMutasi, hariIniISO: string): string {
  const nama = (id: string) => pendek(data.faskes.find((f) => f.id === id)?.nama ?? id);
  return [
    'DRAF NOTA PERMINTAAN MUTASI OBAT ANTARFASKES',
    `Tanggal: ${fmtTanggal(hariIniISO)}`,
    `Faskes peminta: ${nama(u.keFaskesId)}`,
    `Faskes pemberi: ${nama(u.dariFaskesId)}`,
    `Item: ${b.item.nama} (${b.item.bentuk_sediaan})`,
    `Jumlah: ${u.jumlah.toLocaleString('id-ID')} ${b.item.satuan}`,
    `Alasan: stok diperkirakan habis ${fmtTanggal(b.tHabis)}; jalur reguler dan darurat sudah lewat tenggat.`,
    '',
    'Mohon persetujuan Sudin/Dinkes sesuai prosedur mutasi obat antarfaskes.',
    '',
    '(Draf dari prototipe RIAK, data contoh ILUSTRASI.)',
  ].join('\n');
}

async function salin(teks: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(teks);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = teks;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  }
}

const PetaMutasi: React.FC<{ data: DemoPaketFile; penerimaId: string; pemberi: string[] }> = ({ data, penerimaId, pemberi }) => {
  const { theme } = useTheme();
  const ke = data.faskes.find((f) => f.id === penerimaId)!;
  const lat = data.faskes.reduce((a, f) => a + f.lat, 0) / data.faskes.length;
  const lon = data.faskes.reduce((a, f) => a + f.lon, 0) / data.faskes.length;
  return (
    <div className="relative isolate h-56 overflow-hidden rounded-xl border border-line">
      <MapContainer center={[lat, lon]} zoom={12} scrollWheelZoom={false} className="h-full w-full" attributionControl={false}>
        <BaseLayers mode="peta" darkStreets={theme === 'dark'} />
        {pemberi.map((id) => {
          const dari = data.faskes.find((f) => f.id === id)!;
          return <Polyline key={id} positions={[[dari.lat, dari.lon], [ke.lat, ke.lon]]} pathOptions={{ color: '#047857', weight: 3, dashArray: '6 6' }} />;
        })}
        {data.faskes.map((f) => {
          const peran = f.id === penerimaId ? 'penerima' : pemberi.includes(f.id) ? 'pemberi' : 'lain';
          return (
            <CircleMarker
              key={f.id}
              center={[f.lat, f.lon]}
              radius={peran === 'lain' ? 6 : 9}
              pathOptions={{
                color: peran === 'penerima' ? '#B91C1C' : peran === 'pemberi' ? '#047857' : '#64748B',
                fillOpacity: 0.85,
                weight: 2,
              }}
            >
              <LeafletTooltip direction="top" permanent={peran !== 'lain'}>
                {pendek(f.nama)}
                {peran !== 'lain' ? ` · ${peran}` : ''}
              </LeafletTooltip>
            </CircleMarker>
          );
        })}
      </MapContainer>
      <span className="pointer-events-none absolute bottom-2 left-2 z-[1000] rounded-md bg-surface/90 px-2 py-1 text-[10px] text-ink-muted shadow-sm">
        <span className="mr-1 rounded-full bg-transparency-ilustrasi px-1.5 py-0.5 text-[9px] font-bold text-white">ILUSTRASI</span>
        Koordinat fiktif
      </span>
    </div>
  );
};

export const UsulanMutasiKartu: React.FC<{
  data: DemoPaketFile;
  penerimaId: FaskesDemoId;
  baris: BarisUsulan[];
  hariIniISO: string;
  S: number;
  cadanganDonorHari: number;
  /** Dipakai Latihan: catat usulan sebagai keputusan peserta. */
  onCatat?: (b: BarisItem, u: UsulanMutasi) => void;
  tampilPeta?: boolean;
}> = ({ data, penerimaId, baris, hariIniISO, S, cadanganDonorHari, onCatat, tampilPeta = true }) => {
  const [buka, setBuka] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [dicatat, setDicatat] = useState<Set<string>>(new Set());
  const nama = (id: string) => pendek(data.faskes.find((f) => f.id === id)?.nama ?? id);
  const pemberi = [...new Set(baris.flatMap(({ m }) => m.usulan.map((u) => u.dariFaskesId)))];
  const adaPeringatan = baris.some(({ m }) => m.usulan.some((u) => u.perluCekSumberDana || u.lintasSudin));

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <GradientCard hoverEffect={false}>
      <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
        <div>
          <h3 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
            <ArrowRightLeft className="h-4 w-4 text-brand-blue" /> Usulan Mutasi Stok Antarfaskes
          </h3>
          <p className="text-xs text-ink-muted">
            Jalur ketiga untuk {nama(penerimaId)}: <span className="font-mono font-semibold">BWB_mutasi = T_habis − L_mutasi − S</span>
          </p>
        </div>
        <span className="shrink-0 rounded-full border border-line bg-surface-2 px-3 py-1 text-[11px] font-bold text-ink">
          USULAN · keputusan pada apoteker penanggung jawab dan Sudin/Dinkes
        </span>
      </div>

      {adaPeringatan && (
        <div className="mb-3 flex items-start gap-2 rounded-xl border border-status-siaga/30 bg-status-siaga-bg/60 p-3 text-xs text-ink">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-status-siaga" />
          <span>Sebagian usulan perlu dicek: kepemilikan sumber dana obat berbeda/program, atau lintas Sudin (perlu persetujuan dinas).</span>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-line bg-surface-2 text-ink-muted">
              <th className="px-3 py-2.5">Dari → Ke</th>
              <th className="px-3 py-2.5">Item</th>
              <th className="px-3 py-2.5 font-mono">Jumlah usulan</th>
              <th className="px-3 py-2.5 font-mono">Jarak</th>
              <th className="px-3 py-2.5 font-mono">Kelebihan pemberi setelah kirim</th>
              <th className="px-3 py-2.5">BWB mutasi</th>
              <th className="px-3 py-2.5">Catatan</th>
              <th className="px-3 py-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {baris.flatMap(({ b, m }) =>
              m.usulan.map((u) => {
                const kunci = `${b.item.id}:${u.dariFaskesId}`;
                const terbuka = buka === kunci;
                return (
                  <React.Fragment key={kunci}>
                    <tr className="align-top">
                      <td className="px-3 py-2.5 font-semibold text-ink">
                        {nama(u.dariFaskesId)} <span className="text-brand-blue">→</span> {nama(u.keFaskesId)}
                      </td>
                      <td className="px-3 py-2.5 text-ink">{b.item.nama}</td>
                      <td className="px-3 py-2.5 font-mono font-bold">
                        <Angka nilai={u.jumlah} status="ILUSTRASI" sumber={`min(kekurangan jembatan, kelebihan pemberi) — ${SUMBER}`} /> {b.item.satuan}
                      </td>
                      <td className="px-3 py-2.5 font-mono">
                        <Angka nilai={`${fmt(u.jarakKm)} km`} status="ILUSTRASI" sumber="Haversine antar-koordinat fiktif faskes contoh" />
                      </td>
                      <td className="px-3 py-2.5 font-mono">
                        <Angka nilai={u.kelebihanSetelahKirim} status="ILUSTRASI" sumber={SUMBER} /> {b.item.satuan}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5">
                        <div className="font-mono">{fmtTanggal(u.bwbMutasi)}</div>
                        <StatusBadge
                          status={u.statusMutasi}
                          customLabel={u.sisaHariMutasi === 0 ? 'Siaga · mulai hari ini' : `${u.statusMutasi === 'TERLEWAT' ? 'Terlewat' : u.statusMutasi === 'SIAGA' ? 'Siaga' : 'Aman'} · ${u.sisaHariMutasi} hr`}
                        />
                      </td>
                      <td className="max-w-[220px] px-3 py-2.5 text-ink-muted">
                        {u.catatan.length ? (
                          <ul className="space-y-0.5">
                            {u.catatan.map((c) => (
                              <li key={c} className="flex items-start gap-1 text-status-siaga">
                                <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" /> {c}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <span>Sumber dana sama ({b.item.sumber_dana[u.dariFaskesId as FaskesDemoId]}), satu Sudin.</span>
                        )}
                        <span className="mt-1 block">
                          <DataMissing label="ED per batch menunggu integrasi SMILE" showLink={false} />
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex flex-col gap-1.5">
                          <button
                            type="button"
                            onClick={async () => setToast((await salin(drafNota(data, b, u, hariIniISO))) ? 'Draf disalin' : 'Gagal menyalin; salin manual dari rincian')}
                            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-brand-blue px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-brand-blue/90"
                          >
                            <ClipboardCopy className="h-3.5 w-3.5" /> Salin draf nota permintaan mutasi
                          </button>
                          {onCatat && (
                            <button
                              type="button"
                              disabled={dicatat.has(kunci)}
                              onClick={() => {
                                onCatat(b, u);
                                setDicatat((s) => new Set(s).add(kunci));
                              }}
                              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-line bg-surface-2 px-2.5 py-1.5 text-[11px] font-bold text-ink disabled:opacity-60"
                            >
                              <ClipboardCheck className="h-3.5 w-3.5" /> {dicatat.has(kunci) ? 'Sudah dicatat' : 'Catat sebagai keputusan'}
                            </button>
                          )}
                          <button
                            type="button"
                            aria-expanded={terbuka}
                            onClick={() => setBuka(terbuka ? null : kunci)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-blue hover:underline"
                          >
                            Rincian hitung <ChevronDown className={`h-3 w-3 transition ${terbuka ? 'rotate-180' : ''}`} />
                          </button>
                        </div>
                      </td>
                    </tr>
                    {terbuka && (
                      <tr>
                        <td colSpan={8} className="bg-surface-2/60 px-3 py-3">
                          <dl className="grid grid-cols-1 gap-3 text-xs md:grid-cols-3">
                            <div>
                              <dt className="font-bold text-ink">Kekurangan jembatan penerima</dt>
                              <dd className="mt-0.5 text-ink-muted">
                                Kebutuhan P90 s.d. pasokan darurat tiba (hari ini + S {S} + L darurat) − stok {fmt(b.stok)} ={' '}
                                <span className="font-mono font-bold text-ink">
                                  <Angka nilai={m.kekurangan} status="ILUSTRASI" sumber={SUMBER} /> {b.item.satuan}
                                </span>
                              </dd>
                            </div>
                            <div>
                              <dt className="font-bold text-ink">Kelebihan pemberi</dt>
                              <dd className="mt-0.5 text-ink-muted">
                                Stok − kebutuhan P90 s.d. pengadaan reguler pemberi tiba − cadangan donor ={' '}
                                <span className="font-mono font-bold text-ink">
                                  <Angka nilai={u.kelebihanPemberi} status="ILUSTRASI" sumber={SUMBER} /> {b.item.satuan}
                                </span>
                              </dd>
                            </div>
                            <div>
                              <dt className="font-bold text-ink">Cadangan donor</dt>
                              <dd className="mt-0.5 text-ink-muted">
                                <span className="font-mono font-bold text-ink">
                                  <Angka
                                    nilai={`${cadanganDonorHari} hari`}
                                    status={data.cadangan_donor_status ?? 'ASUMSI'}
                                    sumber={data.cadangan_donor_sumber ?? 'Usulan tim'}
                                  />
                                </span>{' '}
                                kebutuhan P90 tetap disisakan di faskes pemberi.
                              </dd>
                            </div>
                          </dl>
                          <pre className="mt-3 whitespace-pre-wrap rounded-lg border border-line bg-surface p-3 font-mono text-[11px] text-ink">
                            {drafNota(data, b, u, hariIniISO)}
                          </pre>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              }),
            )}
          </tbody>
        </table>
      </div>

      {baris.some(({ m }) => m.sisaKekurangan > 0) && (
        <p className="mt-2 text-xs font-semibold text-status-terlewat">
          Kelebihan faskes tetangga belum menutup seluruh kekurangan: laporkan sisa kekurangan ke Sudin/Dinkes.
        </p>
      )}

      {tampilPeta && (
        <div className="mt-4">
          <PetaMutasi data={data} penerimaId={penerimaId} pemberi={pemberi} />
        </div>
      )}

      <p className="mt-3 text-[11px] text-ink-muted">
        RIAK hanya mengusulkan dan membuat draf nota; pengiriman dan persetujuan tetap lewat prosedur dinas. Tidak ada stok yang dipindahkan
        otomatis.
      </p>

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-[2000] flex -translate-x-1/2 items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-xs font-semibold text-surface shadow-elevated"
        >
          <CheckCircle2 className="h-4 w-4" /> {toast}
        </div>
      )}
    </GradientCard>
  );
};
