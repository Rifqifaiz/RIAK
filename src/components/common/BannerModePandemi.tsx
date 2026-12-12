import React from 'react';
import { Globe2, Info } from 'lucide-react';
import { useScenario } from '../../store/scenario';
import { isPandemi } from '../../data/modules';

/**
 * Banner untuk halaman yang hanya berlaku di mode puncak pandemi (Peta Riak, Simulator).
 * Tampil hanya bila skenario aktif bukan pandemi/Disease X.
 */
export const BannerModePandemi: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { scenarioId, setScenario } = useScenario();
  if (isPandemi(scenarioId)) return null;
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-brand-blue/30 bg-brand-blue-50/60 p-4 text-sm text-ink sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-start gap-2 leading-relaxed">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" />
        <span>{children}</span>
      </p>
      <button
        type="button"
        onClick={() => setScenario('covid-delta')}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-blue px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-brand-blue/90"
      >
        <Globe2 className="h-3.5 w-3.5" /> Ganti ke mode pandemi
      </button>
    </div>
  );
};
