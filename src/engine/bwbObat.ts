/**
 * BWB obat & BMHP per jalur pengadaan (Dokumen Induk bagian 3; Final Pitch Deck slide 5 & A4).
 *
 *   BWB = T_habis − L − S
 *   T_habis = tanggal pertama kebutuhan kumulatif (skenario P90) melebihi stok + barang masuk
 *   L       = waktu tunggu jalur pengadaan
 *   S       = cadangan administrasi & verifikasi (default 3 hari)
 *
 * Fungsi murni, tanpa React. Aritmetika tanggal memakai UTC seperti engine/bwb.ts.
 */

export type StatusJalur = 'AMAN' | 'SIAGA' | 'TERLEWAT';

export interface JalurPengadaan {
  id: string;
  nama: string;
  L_hari: number;
}

export interface HasilJalur {
  jalurId: string;
  nama: string;
  L: number;
  bwb: string | null;
  status: StatusJalur | null;
  sisaHari: number | null;
}

const MS_HARI = 24 * 60 * 60 * 1000;

function keUtc(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function tambahHari(iso: string, hari: number): string {
  const t = new Date(keUtc(iso) + hari * MS_HARI);
  const y = t.getUTCFullYear();
  const m = String(t.getUTCMonth() + 1).padStart(2, '0');
  const d = String(t.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Selisih hari b − a (bilangan bulat). */
export function selisihHari(aISO: string, bISO: string): number {
  return Math.round((keUtc(bISO) - keUtc(aISO)) / MS_HARI);
}

/** Kebutuhan(t) = Kasus(t) × proporsi × jumlah per pasien per hari × lama pemakaian */
export function kebutuhanHarian(
  kasus: number[],
  p: { proporsi: number; jumlahPerPasienPerHari: number; lamaHari: number },
): number[] {
  return kasus.map((k) => k * p.proporsi * p.jumlahPerPasienPerHari * p.lamaHari);
}

/**
 * T_habis = hari pertama kebutuhan kumulatif > stok + barang masuk kumulatif.
 * `kebutuhan[0]` jatuh pada `mulaiISO`. Null bila tidak habis dalam horizon.
 */
export function tanggalHabis(stok: number, kebutuhan: number[], mulaiISO: string, masuk?: number[]): string | null {
  let kumulatif = 0;
  let masukKumulatif = 0;
  for (let i = 0; i < kebutuhan.length; i++) {
    kumulatif += kebutuhan[i];
    masukKumulatif += masuk?.[i] ?? 0;
    if (kumulatif > stok + masukKumulatif + 1e-9) return tambahHari(mulaiISO, i);
  }
  return null;
}

/** BWB = T_habis − L − S */
export function hitungBwb(tHabisISO: string, L: number, S: number): string {
  return tambahHari(tHabisISO, -(L + S));
}

/** sisa = BWB − hari ini; > 14 AMAN, 0–14 SIAGA, < 0 TERLEWAT */
export function statusJalur(bwbISO: string, hariIniISO: string): { status: StatusJalur; sisaHari: number } {
  const sisaHari = selisihHari(hariIniISO, bwbISO);
  const status: StatusJalur = sisaHari > 14 ? 'AMAN' : sisaHari >= 0 ? 'SIAGA' : 'TERLEWAT';
  return { status, sisaHari };
}

export function bwbPerJalur(
  tHabisISO: string | null,
  jalur: JalurPengadaan[],
  S: number,
  hariIniISO: string,
): HasilJalur[] {
  return jalur.map((j) => {
    if (!tHabisISO) return { jalurId: j.id, nama: j.nama, L: j.L_hari, bwb: null, status: null, sisaHari: null };
    const bwb = hitungBwb(tHabisISO, j.L_hari, S);
    const { status, sisaHari } = statusJalur(bwb, hariIniISO);
    return { jalurId: j.id, nama: j.nama, L: j.L_hari, bwb, status, sisaHari };
  });
}

/** Jalur yang masih sempat = status ≠ TERLEWAT, urut BWB paling awal. */
export function jalurMasihSempat(hasil: HasilJalur[]): string[] {
  return hasil
    .filter((h) => h.bwb && h.status && h.status !== 'TERLEWAT')
    .sort((a, b) => (a.bwb as string).localeCompare(b.bwb as string))
    .map((h) => h.jalurId);
}

/** Versi industri: BWB Produksi = T_habis pasar wilayah − (L produksi + L distribusi) − S */
export function bwbProduksi(tHabisPasarISO: string, Lproduksi: number, Ldistribusi: number, S: number): string {
  return tambahHari(tHabisPasarISO, -(Lproduksi + Ldistribusi + S));
}

/**
 * Kunci urutan baris tabel BWB obat & BMHP:
 * 1) item yang semua jalurnya TERLEWAT paling atas,
 * 2) lalu BWB terdekat yang belum TERLEWAT,
 * 3) item yang tidak habis dalam horizon paling bawah.
 */
export function urutkanBarisBwb<T extends { jalur: HasilJalur[] }>(baris: T[]): T[] {
  const kunci = (b: T): [number, string] => {
    const ada = b.jalur.filter((j) => j.bwb);
    if (ada.length === 0) return [2, '9999-12-31'];
    const sempat = ada.filter((j) => j.status !== 'TERLEWAT');
    if (sempat.length === 0) return [0, ada.map((j) => j.bwb as string).sort()[0]];
    return [1, sempat.map((j) => j.bwb as string).sort()[0]];
  };
  return [...baris].sort((a, b) => {
    const [ga, ta] = kunci(a);
    const [gb, tb] = kunci(b);
    return ga !== gb ? ga - gb : ta.localeCompare(tb);
  });
}

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
/** `2027-03-20` → `20 Mar 2027` */
export function fmtTanggal(iso: string | null | undefined): string {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-').map(Number);
  return y && m && d ? `${d} ${BULAN[m - 1]} ${y}` : iso;
}
