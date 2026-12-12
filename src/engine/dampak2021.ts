/**
 * Ilustrasi biaya pengadaan Tanpa RIAK vs Dengan RIAK (Final Pitch Deck slide 8).
 * Estimasi kontrafaktual, bukan klaim jumlah nyawa. Semua parameter berstatus ILUSTRASI.
 */

export const SUMBER_DAMPAK_2021 =
  'KPPU Jul 2021 (harga tabung O₂ 1 m³ normal ±Rp650 rb vs ±Rp2 jt saat lonjakan); HET favipiravir Rp22.500/tablet; biaya beli >3× (Soegiantoro 2022)';

export const PARAM_DAMPAK_2021 = {
  tabungO2: 900, // 1 per TT RS darurat
  hargaO2Normal: 650_000,
  hargaO2Lonjakan: 2_000_000,
  pasien: 1_000,
  tabletPerPasien: 40,
  hetFavipiravir: 22_500,
  pengaliHargaObatLonjakan: 3,
} as const;

export interface RincianBiaya {
  o2: number;
  obat: number;
  total: number;
}

export function biayaPengadaan2021(p = PARAM_DAMPAK_2021): {
  tanpaRiak: RincianBiaya;
  denganRiak: RincianBiaya;
  hemat: number;
  persenHemat: number;
} {
  const obatNormal = p.pasien * p.tabletPerPasien * p.hetFavipiravir;
  const tanpaRiak = {
    o2: p.tabungO2 * p.hargaO2Lonjakan,
    obat: obatNormal * p.pengaliHargaObatLonjakan,
    total: 0,
  };
  tanpaRiak.total = tanpaRiak.o2 + tanpaRiak.obat;
  const denganRiak = { o2: p.tabungO2 * p.hargaO2Normal, obat: obatNormal, total: 0 };
  denganRiak.total = denganRiak.o2 + denganRiak.obat;
  const hemat = tanpaRiak.total - denganRiak.total;
  return { tanpaRiak, denganRiak, hemat, persenHemat: hemat / tanpaRiak.total };
}

/**
 * 4_500_000_000 → "Rp4,5 M"; 900_000_000 → "Rp0,90 M" (dua desimal bila < 1 M).
 * `bawah: true` memotong ke bawah (dipakai untuk rincian komponen agar sama dengan deck:
 * 900 × Rp650 rb = Rp0,585 M ditulis "Rp0,58 M").
 */
export function fmtMiliar(rp: number, opsi: { desimal?: number; bawah?: boolean } = {}): string {
  const m = rp / 1e9;
  const d = opsi.desimal ?? (m < 1 ? 2 : 1);
  const f = 10 ** d;
  const v = opsi.bawah ? Math.floor(m * f + 1e-9) / f : m;
  return `Rp${v.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d })} M`;
}
