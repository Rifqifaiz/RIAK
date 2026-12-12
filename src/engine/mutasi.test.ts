import { describe, it, expect } from 'vitest';
import {
  FaskesStokItem, tanggalTiba, kebutuhanSampai, kelebihanStok, kekuranganJembatan, usulkanMutasi, bwbMutasi,
  statusJalurSendiri, CATATAN_SUMBER_DANA, OpsiMutasi,
} from './mutasi';
import { tanggalHabis, hitungBwb, statusJalur } from './bwbObat';

const HARI_INI = '2027-02-01';
const OPSI: OpsiMutasi = { hariIniISO: HARI_INI, S: 3, Lreguler: 30, Ldarurat: 2, Lmutasi: 1, cadanganDonorHari: 7 };
const KEB = Array(120).fill(8.5);

const faskes = (id: string, stok: number, extra: Partial<FaskesStokItem> = {}): FaskesStokItem => ({
  faskesId: id,
  nama: `Puskesmas Contoh ${id}`,
  lat: -6.26 + (id.charCodeAt(0) - 65) * 0.01,
  lon: 106.81,
  wilayahSudin: 'Sudin Contoh Selatan',
  stok,
  kebutuhanP90: KEB,
  sumberDana: 'BLUD',
  ...extra,
});
const A = faskes('A', 400);
const B = faskes('B', 40);
const C = faskes('C', 100);

describe('mutasi — angka contoh (Infus RL, 8,5 kolf/hari)', () => {
  it('B: T_habis 5 Feb; reguler 3 Jan & darurat 31 Jan TERLEWAT; mutasi 1 Feb SIAGA (sisa 0)', () => {
    expect(tanggalHabis(40, KEB, HARI_INI)).toBe('2027-02-05');
    const st = statusJalurSendiri(B, HARI_INI, 3, 30, 2);
    expect(hitungBwb('2027-02-05', 30, 3)).toBe('2027-01-03');
    expect(st.reguler).toBe('TERLEWAT');
    expect(hitungBwb('2027-02-05', 2, 3)).toBe('2027-01-31');
    expect(statusJalur('2027-01-31', HARI_INI)).toEqual({ status: 'TERLEWAT', sisaHari: -1 });
    expect(bwbMutasi(B, HARI_INI, 3, 1)).toEqual({ bwb: '2027-02-01', status: 'SIAGA', sisaHari: 0 });
  });

  it('kekurangan jembatan B = 6 hari × 8,5 − 40 = 11 kolf', () => {
    expect(tanggalTiba(HARI_INI, 3, 2)).toBe('2027-02-06');
    expect(kebutuhanSampai(KEB, HARI_INI, '2027-02-06')).toBeCloseTo(51);
    expect(kekuranganJembatan(B, HARI_INI, 3, 2)).toBe(11);
  });

  it('A: kelebihan = 400 − 289 − 59,5 → 51 kolf; setelah memberi 11, T_habis 18 Mar & BWB reguler 13 Feb SIAGA', () => {
    expect(tanggalTiba(HARI_INI, 3, 30)).toBe('2027-03-06');
    expect(kebutuhanSampai(KEB, HARI_INI, '2027-03-06')).toBeCloseTo(289);
    expect(kelebihanStok(A, HARI_INI, 3, 30, 7)).toBe(51);
    expect(tanggalHabis(400, KEB, HARI_INI)).toBe('2027-03-20');
    const tSetelah = tanggalHabis(389, KEB, HARI_INI)!;
    expect(tSetelah).toBe('2027-03-18');
    const bwb = hitungBwb(tSetelah, 30, 3);
    expect(bwb).toBe('2027-02-13');
    expect(statusJalur(bwb, HARI_INI)).toEqual({ status: 'SIAGA', sisaHari: 12 });
  });

  it('C: kelebihan 0 (bukan calon pemberi)', () => {
    expect(kelebihanStok(C, HARI_INI, 3, 30, 7)).toBe(0);
  });

  it('usulkanMutasi(B, [A, C]) → tepat 1 usulan A → B 11 kolf', () => {
    const { usulan, sisaKekurangan } = usulkanMutasi(B, [A, C], OPSI, 'infus-rl');
    expect(usulan).toHaveLength(1);
    expect(usulan[0]).toMatchObject({
      dariFaskesId: 'A',
      keFaskesId: 'B',
      itemId: 'infus-rl',
      jumlah: 11,
      bwbMutasi: '2027-02-01',
      statusMutasi: 'SIAGA',
      kelebihanPemberi: 51,
      kelebihanSetelahKirim: 40,
      perluCekSumberDana: false,
      lintasSudin: false,
    });
    expect(sisaKekurangan).toBe(0);
  });
});

describe('mutasi — kasus batas', () => {
  it('jalur darurat penerima masih sempat → tidak ada usulan', () => {
    // C: T_habis 12 Feb → darurat 7 Feb (SIAGA)
    expect(usulkanMutasi(C, [A], OPSI).usulan).toEqual([]);
    // A sendiri: darurat AMAN
    expect(usulkanMutasi(A, [C], OPSI).usulan).toEqual([]);
  });

  it('jumlah tidak melebihi kelebihan pemberi; sisa kekurangan > 0 bila total kelebihan kurang', () => {
    const butuhBanyak = faskes('X', 0, { kebutuhanP90: Array(120).fill(40) }); // kekurangan 6 × 40 = 240
    const { usulan, sisaKekurangan } = usulkanMutasi(butuhBanyak, [A, C], OPSI);
    expect(usulan).toHaveLength(1);
    expect(usulan[0].jumlah).toBe(51);
    expect(usulan[0].jumlah).toBeLessThanOrEqual(usulan[0].kelebihanPemberi);
    expect(sisaKekurangan).toBe(240 - 51);
  });

  it('maksimal 3 pemberi, urut kelebihan terbesar', () => {
    const X = faskes('X', 0, { kebutuhanP90: Array(120).fill(100) });
    const donor = ['D', 'E', 'F', 'G'].map((id, i) => faskes(id, 400 + i * 10));
    const { usulan } = usulkanMutasi(X, donor, OPSI);
    expect(usulan).toHaveLength(3);
    expect(usulan.map((u) => u.dariFaskesId)).toEqual(['G', 'F', 'E']);
  });

  it('sumber dana berbeda atau PROGRAM → perlu cek sumber dana', () => {
    const Bapbd = faskes('B', 40, { sumberDana: 'APBD' });
    const r1 = usulkanMutasi(Bapbd, [A], OPSI).usulan[0];
    expect(r1.perluCekSumberDana).toBe(true);
    expect(r1.catatan).toContain(CATATAN_SUMBER_DANA);

    const Aprog = faskes('A', 400, { sumberDana: 'PROGRAM' });
    const Bprog = faskes('B', 40, { sumberDana: 'PROGRAM' });
    const r2 = usulkanMutasi(Bprog, [Aprog], OPSI).usulan[0];
    expect(r2.perluCekSumberDana).toBe(true);
    expect(r2.catatan).toContain(CATATAN_SUMBER_DANA);
  });

  it('lintas Sudin ditandai', () => {
    const Alain = faskes('A', 400, { wilayahSudin: 'Sudin Contoh Timur' });
    expect(usulkanMutasi(B, [Alain], OPSI).usulan[0].lintasSudin).toBe(true);
  });

  it('S = 0 menggeser BWB mutasi B ke 4 Feb (SIAGA, sisa 3)', () => {
    expect(bwbMutasi(B, HARI_INI, 0, 1)).toEqual({ bwb: '2027-02-04', status: 'SIAGA', sisaHari: 3 });
  });
});
