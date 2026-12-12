import { create } from 'zustand';
import { SkenarioId } from '../types';

export interface PilihanSkenario {
  id: SkenarioId;
  label: string;
  pendek: string;
  ikon: string;
  grup: 'SEPANJANG_TAHUN' | 'MODE_PUNCAK';
  tanggalDefault: string;
}

/** Menu skenario: 5 pola + Disease X (FIKTIF). Tanggal default = tanggal_simulasi_default modul. */
export const SKENARIO: PilihanSkenario[] = [
  { id: 'dbd', label: 'DBD · Nyamuk (vektor)', pendek: 'DBD', ikon: 'Bug', grup: 'SEPANJANG_TAHUN', tanggalDefault: '2027-02-01' },
  { id: 'ispa', label: 'ISPA · Udara musiman', pendek: 'ISPA', ikon: 'Wind', grup: 'SEPANJANG_TAHUN', tanggalDefault: '2027-02-01' },
  { id: 'lepto-banjir', label: 'Leptospirosis & Diare · Banjir', pendek: 'Lepto & Diare', ikon: 'Waves', grup: 'SEPANJANG_TAHUN', tanggalDefault: '2027-02-01' },
  { id: 'campak-klb', label: 'Campak & Difteri · KLB imunisasi', pendek: 'Campak & Difteri', ikon: 'Syringe', grup: 'SEPANJANG_TAHUN', tanggalDefault: '2027-02-01' },
  { id: 'covid-delta', label: 'Pandemi · COVID-19 Delta (acuan)', pendek: 'Pandemi Delta', ikon: 'Globe2', grup: 'MODE_PUNCAK', tanggalDefault: '2021-06-10' },
  { id: 'disease-x-sedang', label: 'Disease X (FIKTIF, latihan)', pendek: 'Disease X', ikon: 'FlaskConical', grup: 'MODE_PUNCAK', tanggalDefault: '2021-06-10' },
];

export const cariSkenario = (id: string) => SKENARIO.find((s) => s.id === id) ?? SKENARIO[4];

const KUNCI = 'riak-skenario-v1';

interface Tersimpan {
  scenarioId: SkenarioId;
  simulationDate: string;
  cadanganS: number;
  /** Waktu tunggu per jalur (bisa diedit di Metodologi). */
  leadJalur: Record<string, number>;
}

const DEFAULT: Tersimpan = {
  scenarioId: 'covid-delta',
  simulationDate: '2021-06-10',
  cadanganS: 3,
  leadJalur: {},
};

function baca(): Tersimpan {
  try {
    const raw = globalThis.localStorage?.getItem(KUNCI);
    if (!raw) return DEFAULT;
    const v = JSON.parse(raw);
    if (!SKENARIO.some((s) => s.id === v.scenarioId)) return DEFAULT;
    return { ...DEFAULT, ...v };
  } catch {
    return DEFAULT;
  }
}

function simpan(s: Tersimpan) {
  try {
    globalThis.localStorage?.setItem(KUNCI, JSON.stringify(s));
  } catch {
    /* penyimpanan tidak tersedia: abaikan */
  }
}

export interface ScenarioState extends Tersimpan {
  setScenario: (id: SkenarioId) => void;
  setDate: (iso: string) => void;
  setCadanganS: (n: number) => void;
  setLeadJalur: (jalurId: string, hari: number | null) => void;
}

const batasS = (n: number) => Math.min(14, Math.max(0, Math.round(Number.isFinite(n) ? n : 3)));

export const useScenario = create<ScenarioState>((set, get) => {
  const tulis = (patch: Partial<Tersimpan>) => {
    set(patch);
    const { scenarioId, simulationDate, cadanganS, leadJalur } = { ...get(), ...patch };
    simpan({ scenarioId, simulationDate, cadanganS, leadJalur });
  };
  return {
    ...baca(),
    setScenario: (id) => tulis({ scenarioId: id, simulationDate: cariSkenario(id).tanggalDefault }),
    setDate: (iso) => tulis({ simulationDate: iso }),
    setCadanganS: (n) => tulis({ cadanganS: batasS(n) }),
    setLeadJalur: (jalurId, hari) => {
      const leadJalur = { ...get().leadJalur };
      if (hari === null || !Number.isFinite(hari)) delete leadJalur[jalurId];
      else leadJalur[jalurId] = Math.max(0, Math.round(hari));
      tulis({ leadJalur });
    },
  };
});
