import { describe, it, expect } from 'vitest';
import {
  kebutuhanHarian, tanggalHabis, hitungBwb, statusJalur, bwbPerJalur, jalurMasihSempat, bwbProduksi,
  urutkanBarisBwb, fmtTanggal, HasilJalur,
} from './bwbObat';

const JALUR = [
  { id: 'reguler', nama: 'Jalur reguler', L_hari: 30 },
  { id: 'darurat', nama: 'Jalur darurat Sudin', L_hari: 2 },
];

describe('BWB obat & BMHP — angka penerimaan contoh deck (slide 5 & A4)', () => {
  const kebutuhan = kebutuhanHarian(Array(120).fill(4.25), { proporsi: 0.5, jumlahPerPasienPerHari: 2, lamaHari: 2 });

  it('kebutuhan P90 = 8,5 kolf/hari', () => {
    expect(kebutuhan[0]).toBe(8.5);
  });

  it('T_habis Infus RL 400 kolf = 20 Mar 2027', () => {
    expect(tanggalHabis(400, kebutuhan, '2027-02-01')).toBe('2027-03-20');
  });

  it('jalur reguler 15 Feb 2027 SIAGA (sisa 14), darurat 15 Mar 2027 AMAN (sisa 42)', () => {
    const h = bwbPerJalur('2027-03-20', JALUR, 3, '2027-02-01');
    expect(h[0]).toMatchObject({ bwb: '2027-02-15', status: 'SIAGA', sisaHari: 14 });
    expect(h[1]).toMatchObject({ bwb: '2027-03-15', status: 'AMAN', sisaHari: 42 });
    expect(jalurMasihSempat(h)).toEqual(['reguler', 'darurat']);
  });

  it('S = 0 menggeser BWB: reguler 18 Feb, darurat 18 Mar', () => {
    const h = bwbPerJalur('2027-03-20', JALUR, 0, '2027-02-01');
    expect(h.map((x) => x.bwb)).toEqual(['2027-02-18', '2027-03-18']);
  });

  it('format tanggal', () => {
    expect(fmtTanggal('2027-03-20')).toBe('20 Mar 2027');
  });
});

describe('batas status jalur', () => {
  it.each([
    [15, 'AMAN'],
    [14, 'SIAGA'],
    [0, 'SIAGA'],
    [-1, 'TERLEWAT'],
  ])('sisa %i hari → %s', (sisa, status) => {
    const bwb = hitungBwb('2027-03-01', 0, 0);
    const hariIni = new Date(Date.UTC(2027, 2, 1 - sisa)).toISOString().slice(0, 10);
    expect(statusJalur(bwb, hariIni)).toEqual({ status, sisaHari: sisa });
  });
});

describe('kasus khusus', () => {
  it('tidak habis dalam 120 hari → null', () => {
    expect(tanggalHabis(10_000, Array(120).fill(8.5), '2027-02-01')).toBeNull();
    const h = bwbPerJalur(null, JALUR, 3, '2027-02-01');
    expect(h.every((x) => x.bwb === null && x.status === null)).toBe(true);
  });

  it('barang masuk menunda T_habis', () => {
    const masuk = Array(120).fill(0);
    masuk[10] = 85;
    expect(tanggalHabis(400, Array(120).fill(8.5), '2027-02-01', masuk)).toBe('2027-03-30');
  });

  it('BWB Produksi = T_habis pasar − (L produksi + L distribusi) − S', () => {
    expect(bwbProduksi('2027-03-20', 21, 7, 3)).toBe('2027-02-17');
  });
});

describe('urutan tabel BWB', () => {
  const j = (bwb: string | null, status: HasilJalur['status']): HasilJalur => ({
    jalurId: 'x', nama: 'x', L: 0, bwb, status, sisaHari: null,
  });
  it('semua TERLEWAT di atas, lalu BWB terdekat, lalu yang tidak habis', () => {
    const baris = [
      { id: 'tidak-habis', jalur: [j(null, null), j(null, null)] },
      { id: 'jauh', jalur: [j('2027-03-01', 'AMAN'), j('2027-03-29', 'AMAN')] },
      { id: 'terlewat', jalur: [j('2027-01-03', 'TERLEWAT'), j('2027-01-31', 'TERLEWAT')] },
      { id: 'dekat', jalur: [j('2027-01-20', 'TERLEWAT'), j('2027-02-05', 'SIAGA')] },
    ];
    expect(urutkanBarisBwb(baris).map((b) => b.id)).toEqual(['terlewat', 'dekat', 'jauh', 'tidak-habis']);
  });
});
