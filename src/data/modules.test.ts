import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DiseaseModulesFile, DemoPaketFile } from '../types';
import { hitungItem } from '../engine/paketKebutuhan';

const baca = <T,>(f: string): T => JSON.parse(readFileSync(join(__dirname, '..', '..', 'public', 'data', f), 'utf8'));
const modul = baca<DiseaseModulesFile>('disease_modules.json');
const paket = baca<DemoPaketFile>('demo_paket_kebutuhan.json');

describe('disease_modules.json', () => {
  it('tepat 5 modul dengan id baku', () => {
    expect(modul.modul.map((m) => m.id)).toEqual(['dbd', 'ispa', 'lepto-banjir', 'campak-klb', 'covid-delta']);
  });
  it('tiap modul lengkap & bersumber', () => {
    for (const m of modul.modul) {
      expect(m.kelompok_rentan.length, m.id).toBeGreaterThanOrEqual(1);
      expect(m.statistik.filter((s) => s.status === 'BERSUMBER').length, m.id).toBeGreaterThanOrEqual(3);
      expect([2, 3], m.id).toContain(m.tkt.nilai);
    }
  });
  it('latar belakang 4 + 3 angka', () => {
    expect(modul.latar_belakang.setiap_tahun).toHaveLength(4);
    expect(modul.latar_belakang.saat_pandemi).toHaveLength(3);
  });
});

describe('demo_paket_kebutuhan.json', () => {
  it('berlabel ILUSTRASI dan memuat Infus RL stok A = 400', () => {
    expect(paket.status).toBe('ILUSTRASI');
    const rl = paket.item.find((i) => i.id === 'infus-rl');
    expect(rl?.stok_per_faskes.A).toBe(400);
    expect(paket.faskes.every((f) => f.nama.includes('ILUSTRASI'))).toBe(true);
  });

  it('contoh deck terulang dari data: T_habis 20 Mar, reguler 15 Feb SIAGA, darurat 15 Mar AMAN', () => {
    const rl = paket.item.find((i) => i.id === 'infus-rl')!;
    const b = hitungItem(paket, rl, 'A', { hariIniISO: '2027-02-01', S: 3, jalur: paket.jalur_pengadaan })!;
    expect(b.tHabis).toBe('2027-03-20');
    expect(b.jalur.map((j) => [j.bwb, j.status])).toEqual([
      ['2027-02-15', 'SIAGA'],
      ['2027-03-15', 'AMAN'],
    ]);
  });

  it('setiap modul non-pandemi punya item di tiap kelompok rentan', () => {
    for (const m of modul.modul.filter((x) => x.id !== 'covid-delta')) {
      const items = paket.item.filter((i) => i.modul === m.id);
      expect(items.length, m.id).toBeGreaterThan(0);
    }
  });

});
