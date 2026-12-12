/**
 * Usulan Mutasi Stok Antarfaskes — jalur ketiga BWB (fungsi murni).
 *
 * Saat jalur reguler DAN darurat faskes penerima X sudah lewat tenggat, RIAK mencari faskes
 * tetangga Y yang punya kelebihan stok tanpa membahayakan dirinya sendiri, lalu mengusulkan
 * jumlah yang dikirim. Mutasi diperlakukan sebagai jalur pengadaan biasa:
 *   BWB_mutasi = T_habis − L_mutasi − S
 * Ini usulan untuk apoteker penanggung jawab dan Sudin/Dinkes, bukan perintah.
 */
import { tambahHari, selisihHari, tanggalHabis, hitungBwb, statusJalur, StatusJalur } from './bwbObat';
import { haversineKm } from '../data/geo';

export interface FaskesStokItem {
  faskesId: string;
  nama: string;
  lat: number;
  lon: number;
  wilayahSudin: string;
  stok: number;
  /** Kebutuhan P90 per hari, indeks 0 = hari ini. */
  kebutuhanP90: number[];
  sumberDana: 'PROGRAM' | 'BLUD' | 'APBD';
}

export interface OpsiMutasi {
  hariIniISO: string;
  S: number;
  Lreguler: number;
  Ldarurat: number;
  Lmutasi: number;
  cadanganDonorHari: number;
}

export interface UsulanMutasi {
  dariFaskesId: string;
  keFaskesId: string;
  itemId: string;
  jumlah: number;
  jarakKm: number;
  bwbMutasi: string;
  statusMutasi: StatusJalur;
  sisaHariMutasi: number;
  /** Kelebihan pemberi sebelum dan sesudah mengirim. */
  kelebihanPemberi: number;
  kelebihanSetelahKirim: number;
  perluCekSumberDana: boolean;
  lintasSudin: boolean;
  catatan: string[];
}

export const CATATAN_SUMBER_DANA = 'Cek kepemilikan sumber dana obat sebelum mutasi';
export const CATATAN_LINTAS_SUDIN = 'Lintas Sudin: perlu persetujuan dinas';

const EPS = 1e-9;

/** Tanggal tiba pengadaan berikutnya bila dipesan hari ini lewat jalur tertentu = hari ini + S + L */
export function tanggalTiba(hariIniISO: string, S: number, L: number): string {
  return tambahHari(hariIniISO, S + L);
}

/** Kebutuhan kumulatif P90 dari hari ini sampai tanggal (inklusif). Dibatasi panjang seri. */
export function kebutuhanSampai(kebutuhanP90: number[], hariIniISO: string, sampaiISO: string): number {
  const n = Math.min(kebutuhanP90.length, selisihHari(hariIniISO, sampaiISO) + 1);
  let jml = 0;
  for (let i = 0; i < n; i++) jml += kebutuhanP90[i];
  return jml;
}

/** Rata-rata kebutuhan P90 harian dalam jendela hari ini s.d. tanggal (inklusif). */
function rataHarian(kebutuhanP90: number[], hariIniISO: string, sampaiISO: string): number {
  const n = Math.min(kebutuhanP90.length, selisihHari(hariIniISO, sampaiISO) + 1);
  return n > 0 ? kebutuhanSampai(kebutuhanP90, hariIniISO, sampaiISO) / n : 0;
}

/** Status jalur reguler & darurat satu faskes untuk item ini (null = stok tidak habis dalam horizon). */
export function statusJalurSendiri(
  f: Pick<FaskesStokItem, 'stok' | 'kebutuhanP90'>,
  hariIniISO: string,
  S: number,
  Lreguler: number,
  Ldarurat: number,
): { tHabis: string | null; reguler: StatusJalur | null; darurat: StatusJalur | null } {
  const tHabis = tanggalHabis(f.stok, f.kebutuhanP90, hariIniISO);
  if (!tHabis) return { tHabis, reguler: null, darurat: null };
  return {
    tHabis,
    reguler: statusJalur(hitungBwb(tHabis, Lreguler, S), hariIniISO).status,
    darurat: statusJalur(hitungBwb(tHabis, Ldarurat, S), hariIniISO).status,
  };
}

/**
 * Kelebihan stok faskes pemberi Y =
 *   stok_Y − kebutuhan P90 Y dari hari ini s.d. tiba pengadaan reguler Y (hari ini + S + L_reguler)
 *          − cadangan donor (cadanganDonorHari × rata-rata kebutuhan P90 harian Y)
 * Dibulatkan ke bawah ke unit utuh; bila < 0 → 0 (bukan calon pemberi).
 * Pemberi yang jalur reguler atau daruratnya sendiri TERLEWAT tidak boleh memberi (kelebihan 0).
 */
export function kelebihanStok(y: FaskesStokItem, hariIniISO: string, S: number, Lreguler: number, cadanganDonorHari: number, Ldarurat = 2): number {
  const st = statusJalurSendiri(y, hariIniISO, S, Lreguler, Ldarurat);
  if (st.reguler === 'TERLEWAT' || st.darurat === 'TERLEWAT') return 0;
  const tiba = tanggalTiba(hariIniISO, S, Lreguler);
  const butuh = kebutuhanSampai(y.kebutuhanP90, hariIniISO, tiba);
  const cadangan = cadanganDonorHari * rataHarian(y.kebutuhanP90, hariIniISO, tiba);
  return Math.max(0, Math.floor(y.stok - butuh - cadangan + EPS));
}

/**
 * Kekurangan faskes penerima X (jembatan sampai pasokan tercepat tiba) =
 *   kebutuhan P90 X dari hari ini s.d. (hari ini + S + L_darurat) − stok_X
 * Dibulatkan ke atas; minimal 0.
 */
export function kekuranganJembatan(x: FaskesStokItem, hariIniISO: string, S: number, Ldarurat: number): number {
  const butuh = kebutuhanSampai(x.kebutuhanP90, hariIniISO, tanggalTiba(hariIniISO, S, Ldarurat));
  return Math.max(0, Math.ceil(butuh - x.stok - EPS));
}

/** BWB_mutasi = T_habis − L_mutasi − S, beserta status. Null bila stok X tidak habis dalam horizon. */
export function bwbMutasi(
  x: Pick<FaskesStokItem, 'stok' | 'kebutuhanP90'>,
  hariIniISO: string,
  S: number,
  Lmutasi: number,
): { bwb: string; status: StatusJalur; sisaHari: number } | null {
  const tHabis = tanggalHabis(x.stok, x.kebutuhanP90, hariIniISO);
  if (!tHabis) return null;
  const bwb = hitungBwb(tHabis, Lmutasi, S);
  return { bwb, ...statusJalur(bwb, hariIniISO) };
}

const URUT_STATUS: Record<StatusJalur, number> = { AMAN: 0, SIAGA: 1, TERLEWAT: 2 };

/**
 * Usulan dibuat hanya bila jalur reguler DAN darurat X untuk item ini TERLEWAT.
 * Urutan calon pemberi: status reguler pemberi AMAN dulu, lalu kelebihan terbesar, lalu jarak
 * (haversine) terdekat. Kekurangan diisi dari pemberi teratas; bila belum cukup, lanjut ke
 * pemberi berikutnya (maksimal 3). Jumlah tidak pernah melebihi kelebihan pemberi.
 */
export function usulkanMutasi(
  x: FaskesStokItem,
  calonPemberi: FaskesStokItem[],
  opsi: OpsiMutasi,
  itemId = '',
): { usulan: UsulanMutasi[]; sisaKekurangan: number } {
  const { hariIniISO, S, Lreguler, Ldarurat, Lmutasi, cadanganDonorHari } = opsi;
  const stX = statusJalurSendiri(x, hariIniISO, S, Lreguler, Ldarurat);
  if (!stX.tHabis || stX.reguler !== 'TERLEWAT' || stX.darurat !== 'TERLEWAT') return { usulan: [], sisaKekurangan: 0 };

  const mut = bwbMutasi(x, hariIniISO, S, Lmutasi)!;
  let sisa = kekuranganJembatan(x, hariIniISO, S, Ldarurat);

  const kandidat = calonPemberi
    .filter((y) => y.faskesId !== x.faskesId)
    .map((y) => ({
      y,
      kelebihan: kelebihanStok(y, hariIniISO, S, Lreguler, cadanganDonorHari, Ldarurat),
      status: statusJalurSendiri(y, hariIniISO, S, Lreguler, Ldarurat).reguler ?? 'AMAN',
      jarak: haversineKm(x.lat, x.lon, y.lat, y.lon),
    }))
    .filter((k) => k.kelebihan > 0)
    .sort((a, b) => URUT_STATUS[a.status] - URUT_STATUS[b.status] || b.kelebihan - a.kelebihan || a.jarak - b.jarak)
    .slice(0, 3);

  const usulan: UsulanMutasi[] = [];
  for (const k of kandidat) {
    if (sisa <= 0) break;
    const jumlah = Math.min(sisa, k.kelebihan);
    sisa -= jumlah;
    const perluCekSumberDana = k.y.sumberDana !== x.sumberDana || k.y.sumberDana === 'PROGRAM' || x.sumberDana === 'PROGRAM';
    const lintasSudin = k.y.wilayahSudin !== x.wilayahSudin;
    const catatan: string[] = [];
    if (perluCekSumberDana) catatan.push(CATATAN_SUMBER_DANA);
    if (lintasSudin) catatan.push(CATATAN_LINTAS_SUDIN);
    usulan.push({
      dariFaskesId: k.y.faskesId,
      keFaskesId: x.faskesId,
      itemId,
      jumlah,
      jarakKm: k.jarak,
      bwbMutasi: mut.bwb,
      statusMutasi: mut.status,
      sisaHariMutasi: mut.sisaHari,
      kelebihanPemberi: k.kelebihan,
      kelebihanSetelahKirim: k.kelebihan - jumlah,
      perluCekSumberDana,
      lintasSudin,
      catatan,
    });
  }
  return { usulan, sisaKekurangan: Math.max(0, sisa) };
}
