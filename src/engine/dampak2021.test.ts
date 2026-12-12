import { describe, it, expect } from 'vitest';
import { biayaPengadaan2021, fmtMiliar } from './dampak2021';

describe('ilustrasi biaya pengadaan 2021 (slide 8)', () => {
  const r = biayaPengadaan2021();
  it('Tanpa RIAK Rp4,5 M = O₂ Rp1,8 M + obat Rp2,7 M', () => {
    expect(r.tanpaRiak).toEqual({ o2: 1_800_000_000, obat: 2_700_000_000, total: 4_500_000_000 });
    expect(fmtMiliar(r.tanpaRiak.total)).toBe('Rp4,5 M');
  });
  it('Dengan RIAK ≈ Rp1,5 M = O₂ Rp0,58 M + obat Rp0,90 M', () => {
    expect(r.denganRiak.total).toBe(1_485_000_000);
    expect(fmtMiliar(r.denganRiak.total)).toBe('Rp1,5 M');
    expect(fmtMiliar(r.denganRiak.o2, { bawah: true })).toBe('Rp0,58 M');
    expect(fmtMiliar(r.denganRiak.obat, { bawah: true })).toBe('Rp0,90 M');
  });
  it('hemat ≈ Rp3,0 M (≈67%)', () => {
    expect(fmtMiliar(r.hemat)).toBe('Rp3,0 M');
    expect(Math.round(r.persenHemat * 100)).toBe(67);
  });
});
