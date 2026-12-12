import { useEffect, useState } from 'react';
import { DiseaseModulesFile, DemoPaketFile } from '../types';
import { loadDiseaseModules, loadDemoPaket } from './modules';

/** Memuat disease_modules.json sekali (dicache). */
export function useDiseaseModules(): DiseaseModulesFile | null {
  const [d, setD] = useState<DiseaseModulesFile | null>(null);
  useEffect(() => {
    let hidup = true;
    loadDiseaseModules().then((v) => hidup && setD(v));
    return () => {
      hidup = false;
    };
  }, []);
  return d;
}

/** Memuat demo_paket_kebutuhan.json sekali (dicache). */
export function useDemoPaket(): DemoPaketFile | null {
  const [d, setD] = useState<DemoPaketFile | null>(null);
  useEffect(() => {
    let hidup = true;
    loadDemoPaket().then((v) => hidup && setD(v));
    return () => {
      hidup = false;
    };
  }, []);
  return d;
}
