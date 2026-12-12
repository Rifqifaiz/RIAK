import React, { useState, useEffect } from 'react';
import { fetchCsv, normalizeLeadTimes } from '../data/loader';
import { LeadTime } from '../types';
import { SectionTag, GradientCard } from '../components/common/CommonUi';
import { Angka } from '../components/common/Angka';
import { KartuRumus, AsalRumus, TabelJalur, JalurMutasi } from '../components/metodologi/DasarRumus';
import { MesinModel, TktBukti, ArsitekturData, PetaKemampuan, DaftarPustaka } from '../components/metodologi/ArsitekturModel';

export const Metodologi: React.FC = () => {
  const [leadTimes, setLeadTimes] = useState<LeadTime[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchCsv<Record<string, any>>('./data/lead_times.csv').then(normalizeLeadTimes).then((data) => {
      setLeadTimes(data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 space-y-8">
      {/* Header */}
      <div>
        <SectionTag>TRANSPARANSI & FORMULA</SectionTag>
        <h1 className="mt-2 font-display text-3xl md:text-4xl font-extrabold text-ink tracking-tight">
          Metodologi, Asumsi, & Parameter Model
        </h1>
        <p className="mt-2 text-sm text-ink-muted max-w-3xl leading-relaxed">
          Dokumentasi terbuka mengenai seluruh formulasi matematis, nilai parameter, batas ketidakpastian, dan waktu tunggu logistik yang digunakan mesin RIAK.
        </p>
        <div className="mt-4 h-0.5 w-full bg-brand-gradient rounded-full" />
      </div>

      <KartuRumus />
      <AsalRumus />
      <TabelJalur />
      <JalurMutasi />

      {/* Editable Lead Times Table */}
      <GradientCard hoverEffect={false}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-line">
          <div>
            <h3 className="font-display text-lg font-bold text-ink">
              Tabel Waktu Tunggu Logistik RS · mode pandemi (Lead Times)
            </h3>
            <p className="text-xs text-ink-muted">
              Waktu tunggu dapat disesuaikan untuk menguji sensitivitas terhadap pergeseran BWB
            </p>
          </div>
          <span className="text-[11px] font-mono text-ink-muted bg-surface-2 px-2.5 py-1 rounded-lg border border-line">
            Sumber: lead_times.csv
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-line bg-surface-2 text-ink-muted">
                <th className="py-2.5 px-3">Jenis Persiapan</th>
                <th className="py-2.5 px-3 font-mono">Waktu Tunggu Min (Hari)</th>
                <th className="py-2.5 px-3 font-mono">Waktu Tunggu Max (Hari)</th>
                <th className="py-2.5 px-3">Dasar & Referensi</th>
                <th className="py-2.5 px-3 text-center">Status Data</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {leadTimes.map((lt, idx) => (
                <tr key={idx} className="hover:bg-surface-2/60 transition">
                  <td className="py-2.5 px-3 font-semibold text-ink">{lt.persiapan}</td>
                  <td className="py-2.5 px-3 font-mono">
                    <input
                      type="number"
                      value={lt.lead_time_min_hari}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setLeadTimes((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, lead_time_min_hari: val } : item))
                        );
                      }}
                      className="w-16 rounded border border-line bg-surface-2 px-2 py-1 text-xs font-mono font-bold text-ink"
                    />
                  </td>
                  <td className="py-2.5 px-3 font-mono">
                    <input
                      type="number"
                      value={lt.lead_time_max_hari}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setLeadTimes((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, lead_time_max_hari: val } : item))
                        );
                      }}
                      className="w-16 rounded border border-line bg-surface-2 px-2 py-1 text-xs font-mono font-bold text-ink"
                    />
                  </td>
                  <td className="py-2.5 px-3 text-ink-muted max-w-sm">{lt.dasar}</td>
                  <td className="py-2.5 px-3 text-center">
                    <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-surface-2 border border-line text-ink">
                      {lt.status_data}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GradientCard>

      <MesinModel />
      <TktBukti />
      <ArsitekturData />
      <PetaKemampuan />
      <DaftarPustaka />
    </div>
  );
};

