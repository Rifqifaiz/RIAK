/**
 * Menyambungkan data contoh faskes primer (demo_paket_kebutuhan.json) dengan mesin mutasi.
 * Fungsi murni.
 */
import { DemoPaketFile, FaskesDemoId, SumberDana } from '../types';
import { JalurPengadaan, StatusJalur } from './bwbObat';
import { BarisItem, OpsiHitung, hitungItem } from './paketKebutuhan';
import { FaskesStokItem, UsulanMutasi, bwbMutasi, kekuranganJembatan, kelebihanStok, usulkanMutasi } from './mutasi';

export const ID_MUTASI = 'mutasi';

/** Jalur pengadaan milik faskes sendiri (reguler, darurat): semua kecuali mutasi. */
export const jalurSendiri = (jalur: JalurPengadaan[]) => jalur.filter((j) => j.id !== ID_MUTASI);
export const jalurMutasi = (jalur: JalurPengadaan[]) => jalur.find((j) => j.id === ID_MUTASI) ?? null;

export function keFaskesStok(data: DemoPaketFile, b: BarisItem): FaskesStokItem {
  const f = data.faskes.find((x) => x.id === b.faskesId)!;
  return {
    faskesId: f.id,
    nama: f.nama,
    lat: f.lat,
    lon: f.lon,
    wilayahSudin: f.wilayah_sudin,
    stok: b.stok,
    kebutuhanP90: b.kebutuhanP90,
    sumberDana: b.item.sumber_dana[b.faskesId] as SumberDana,
  };
}

export interface HasilMutasiBaris {
  /** Kolom "Jalur mutasi": terisi hanya bila reguler & darurat penerima TERLEWAT. */
  berlaku: boolean;
  bwb: string | null;
  status: StatusJalur | null;
  sisaHari: number | null;
  L: number;
  kekurangan: number;
  usulan: UsulanMutasi[];
  sisaKekurangan: number;
  /** Mutasi masuk "jalur yang masih sempat": berlaku, belum TERLEWAT, dan ada pemberi. */
  masihSempat: boolean;
}

/**
 * Hitung jalur mutasi untuk satu baris (item × faskes penerima).
 * `opsi.jalur` adalah daftar lengkap (termasuk mutasi); reguler = jalur pertama, darurat = jalur kedua.
 */
export function mutasiUntukBaris(data: DemoPaketFile, b: BarisItem, opsi: OpsiHitung, cadanganDonorHari: number): HasilMutasiBaris | null {
  const sendiri = jalurSendiri(opsi.jalur);
  const mut = jalurMutasi(opsi.jalur);
  const reg = sendiri.find((j) => j.id === 'reguler') ?? sendiri[0];
  const dar = sendiri.find((j) => j.id === 'darurat') ?? sendiri[1];
  if (!mut || !reg || !dar) return null;

  const semuaLewat = !!b.tHabis && b.jalur.length > 0 && b.jalur.every((j) => j.status === 'TERLEWAT');
  const x = keFaskesStok(data, b);
  const opsiSendiri = { ...opsi, jalur: sendiri };
  const pemberi = data.faskes
    .filter((f) => f.id !== b.faskesId)
    .map((f) => hitungItem(data, b.item, f.id as FaskesDemoId, opsiSendiri))
    .filter((r): r is BarisItem => r !== null)
    .map((r) => keFaskesStok(data, r));

  const o = {
    hariIniISO: opsi.hariIniISO,
    S: opsi.S,
    Lreguler: reg.L_hari,
    Ldarurat: dar.L_hari,
    Lmutasi: mut.L_hari,
    cadanganDonorHari,
  };
  const { usulan, sisaKekurangan } = usulkanMutasi(x, pemberi, o, b.item.id);
  const bm = semuaLewat ? bwbMutasi(x, opsi.hariIniISO, opsi.S, mut.L_hari) : null;
  return {
    berlaku: semuaLewat,
    bwb: bm?.bwb ?? null,
    status: bm?.status ?? null,
    sisaHari: bm?.sisaHari ?? null,
    L: mut.L_hari,
    kekurangan: semuaLewat ? kekuranganJembatan(x, opsi.hariIniISO, opsi.S, dar.L_hari) : 0,
    usulan,
    sisaKekurangan,
    masihSempat: semuaLewat && !!bm && bm.status !== 'TERLEWAT' && usulan.length > 0,
  };
}

/** Kelebihan yang bisa dibagi per faskes untuk satu item (kolom visibilitas stok lintas faskes). */
export function kelebihanPerFaskes(data: DemoPaketFile, b: BarisItem, opsi: OpsiHitung, cadanganDonorHari: number): Record<string, number> {
  const sendiri = jalurSendiri(opsi.jalur);
  const reg = sendiri.find((j) => j.id === 'reguler') ?? sendiri[0];
  const dar = sendiri.find((j) => j.id === 'darurat') ?? sendiri[1];
  const out: Record<string, number> = {};
  for (const f of data.faskes) {
    const r = hitungItem(data, b.item, f.id as FaskesDemoId, { ...opsi, jalur: sendiri });
    out[f.id] = r && reg && dar ? kelebihanStok(keFaskesStok(data, r), opsi.hariIniISO, opsi.S, reg.L_hari, cadanganDonorHari, dar.L_hari) : 0;
  }
  return out;
}
