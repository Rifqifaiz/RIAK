import React, { useEffect, useState } from 'react';
import { Pill, Hospital } from 'lucide-react';
import { SectionTag } from '../components/common/CommonUi';
import { TampilanRS } from '../components/respons/TampilanRS';
import { FaskesPrimer } from '../components/respons/FaskesPrimer';
import { useScenario } from '../store/scenario';
import { isPandemi } from '../data/modules';

type Tampilan = 'primer' | 'rs';

export const Respons: React.FC = () => {
  const scenarioId = useScenario((s) => s.scenarioId);
  const [tampilan, setTampilan] = useState<Tampilan>(isPandemi(scenarioId) ? 'rs' : 'primer');

  // Bawaan mengikuti skenario: pandemi → RS, empat pola lain → faskes primer
  useEffect(() => {
    setTampilan(isPandemi(scenarioId) ? 'rs' : 'primer');
  }, [scenarioId]);

  const tombol = (id: Tampilan, label: string, Icon: typeof Pill) => (
    <button
      type="button"
      role="tab"
      aria-selected={tampilan === id}
      onClick={() => setTampilan(id)}
      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
        tampilan === id ? 'bg-brand-blue text-white shadow-card' : 'text-ink-muted hover:bg-surface-2 hover:text-ink'
      }`}
    >
      <Icon className="h-4 w-4" /> {label}
    </button>
  );

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 space-y-8">
      <div>
        <SectionTag>MODUL INTI OPERASIONAL</SectionTag>
        <h1 className="mt-2 font-display text-3xl md:text-4xl font-extrabold text-ink tracking-tight">
          RESPONS — Batas Waktu Bertindak & Paket Kebutuhan
        </h1>
        <p className="mt-2 text-sm text-ink-muted max-w-3xl leading-relaxed">
          Kapan stok obat, BMHP, dan vaksin di faskes primer — atau kapasitas RS saat pandemi — akan habis, dan tanggal paling lambat tiap jalur pengadaan harus dimulai agar barang tiba tepat waktu:{' '}
          <span className="font-mono font-semibold text-ink">BWB = T<sub>habis</sub> − L − S</span>.
        </p>
        <div className="mt-4 h-0.5 w-full bg-brand-gradient rounded-full" />
      </div>

      <div role="tablist" aria-label="Pilih tampilan RESPONS" className="inline-flex flex-wrap gap-1 rounded-2xl border border-line bg-surface p-1 shadow-sm">
        {tombol('primer', 'Faskes primer · obat & BMHP', Pill)}
        {tombol('rs', 'RS · kapasitas pandemi', Hospital)}
      </div>

      {tampilan === 'primer' ? <FaskesPrimer /> : <TampilanRS />}
    </div>
  );
};
