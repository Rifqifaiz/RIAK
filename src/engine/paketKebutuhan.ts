/**
 * Menyusun baris RESPONS faskes primer dari data contoh (demo_paket_kebutuhan.json, ILUSTRASI)
 * memakai mesin BWB obat (bwbObat.ts). Fungsi murni.
 */
import { DemoPaketFile, FaskesDemoId, ItemDemo, ModulId } from '../types';
import {
  JalurPengadaan, HasilJalur, kebutuhanHarian, tanggalHabis, bwbPerJalur, jalurMasihSempat, selisihHari,
  urutkanBarisBwb,
} from './bwbObat';

export interface OpsiHitung {
  hariIniISO: string;
  S: number;
  jalur: JalurPengadaan[];
  /** Pengali kasus P50/P90 (mis. simulasi banjir ×3 selama 21 hari mulai hari ini). */
  pengaliKasus?: { faktor: number; hari: number; faskesId: FaskesDemoId; modul: ModulId };
}

export interface BarisItem {
  item: ItemDemo;
  faskesId: FaskesDemoId;
  stok: number;
  /** Kebutuhan P90 per hari, indeks 0 = hari ini. */
  kebutuhanP90: number[];
  kebutuhanP50: number[];
  tHabis: string | null;
  jalur: HasilJalur[];
  masihSempat: string[];
}

/** Indeks hari ini di seri data (null bila di luar horizon). */
export function offsetHariIni(data: DemoPaketFile, hariIniISO: string): number | null {
  const off = selisihHari(data.tanggal_mulai, hariIniISO);
  return off >= 0 && off < data.horizon_hari ? off : null;
}

/** Seri kasus P50/P90 mulai hari ini, setelah pengali simulasi (bila ada). */
export function seriKasus(
  data: DemoPaketFile,
  modul: ModulId,
  faskesId: FaskesDemoId,
  opsi: Pick<OpsiHitung, 'hariIniISO' | 'pengaliKasus'>,
): { p50: number[]; p90: number[] } | null {
  const off = offsetHariIni(data, opsi.hariIniISO);
  const seri = data.kasus_harian[modul]?.[faskesId];
  if (off === null || !seri) return null;
  const kali = (v: number, i: number) => {
    const p = opsi.pengaliKasus;
    return p && p.faskesId === faskesId && p.modul === modul && i < p.hari ? v * p.faktor : v;
  };
  return { p50: seri.p50.slice(off).map(kali), p90: seri.p90.slice(off).map(kali) };
}

export function hitungItem(
  data: DemoPaketFile,
  item: ItemDemo,
  faskesId: FaskesDemoId,
  opsi: OpsiHitung,
  stokOverride?: number,
): BarisItem | null {
  const seri = seriKasus(data, item.modul, faskesId, opsi);
  if (!seri) return null;
  const param = { proporsi: item.proporsi, jumlahPerPasienPerHari: item.jumlah_per_pasien_per_hari, lamaHari: item.lama_hari };
  const kebutuhanP90 = kebutuhanHarian(seri.p90, param);
  const kebutuhanP50 = kebutuhanHarian(seri.p50, param);
  const stok = stokOverride ?? item.stok_per_faskes[faskesId];
  const tHabis = tanggalHabis(stok, kebutuhanP90, opsi.hariIniISO);
  const jalur = bwbPerJalur(tHabis, opsi.jalur, opsi.S, opsi.hariIniISO);
  return { item, faskesId, stok, kebutuhanP90, kebutuhanP50, tHabis, jalur, masihSempat: jalurMasihSempat(jalur) };
}

/** Semua item satu modul di satu faskes, terurut sesuai aturan tabel RESPONS. */
export function hitungTabel(data: DemoPaketFile, modul: ModulId, faskesId: FaskesDemoId, opsi: OpsiHitung): BarisItem[] {
  const baris = data.item
    .filter((it) => it.modul === modul)
    .map((it) => hitungItem(data, it, faskesId, opsi))
    .filter((b): b is BarisItem => b !== null);
  return urutkanBarisBwb(baris);
}

/** Jumlah kebutuhan P50–P90 dalam `hari` ke depan (Paket Kebutuhan per Kejadian). */
export function jumlahKebutuhan(b: BarisItem, hari = 30): { p50: number; p90: number } {
  const jml = (xs: number[]) => xs.slice(0, hari).reduce((a, v) => a + v, 0);
  return { p50: jml(b.kebutuhanP50), p90: jml(b.kebutuhanP90) };
}

export type RingkasStatus = { AMAN: number; SIAGA: number; TERLEWAT: number; TIDAK_HABIS: number };

/** Status ringkas per item = status jalur terbaik yang masih sempat (atau TERLEWAT bila semua lewat). */
export function statusItem(b: BarisItem): 'AMAN' | 'SIAGA' | 'TERLEWAT' | 'TIDAK_HABIS' {
  if (!b.tHabis) return 'TIDAK_HABIS';
  const sempat = b.jalur.filter((j) => j.status && j.status !== 'TERLEWAT');
  if (sempat.length === 0) return 'TERLEWAT';
  // Jalur reguler (pertama) menentukan kesiapan normal
  return b.jalur[0].status === 'AMAN' ? 'AMAN' : 'SIAGA';
}

export function ringkasStatus(baris: BarisItem[]): RingkasStatus {
  const r: RingkasStatus = { AMAN: 0, SIAGA: 0, TERLEWAT: 0, TIDAK_HABIS: 0 };
  for (const b of baris) r[statusItem(b)]++;
  return r;
}
