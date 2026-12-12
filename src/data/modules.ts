import { DiseaseModulesFile, DemoPaketFile, DiseaseModule, SkenarioId, ModulId } from '../types';

let cacheModul: Promise<DiseaseModulesFile | null> | null = null;
let cachePaket: Promise<DemoPaketFile | null> | null = null;

async function ambil<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/** Lima modul penyakit (BERSUMBER: Final Pitch Deck & Dokumen Induk). */
export function loadDiseaseModules(): Promise<DiseaseModulesFile | null> {
  cacheModul ??= ambil<DiseaseModulesFile>('./data/disease_modules.json');
  return cacheModul;
}

/** Data contoh RESPONS faskes primer (ILUSTRASI). */
export function loadDemoPaket(): Promise<DemoPaketFile | null> {
  cachePaket ??= ambil<DemoPaketFile>('./data/demo_paket_kebutuhan.json');
  return cachePaket;
}

export const MODUL_IDS: ModulId[] = ['dbd', 'ispa', 'lepto-banjir', 'campak-klb', 'covid-delta'];

/** Skenario pandemi (memakai tampilan RS & logika 2021). */
export function isPandemi(id: SkenarioId | string): boolean {
  return id === 'covid-delta' || id === 'disease-x-sedang';
}

/** Modul yang menggerakkan halaman: Disease X memakai kerangka modul pandemi. */
export function modulUntukSkenario(id: SkenarioId | string): ModulId {
  return id === 'disease-x-sedang' ? 'covid-delta' : (id as ModulId);
}

export function cariModul(file: DiseaseModulesFile | null, id: SkenarioId | string): DiseaseModule | undefined {
  return file?.modul.find((m) => m.id === modulUntukSkenario(id));
}
