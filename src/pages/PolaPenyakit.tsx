import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Zap, Hourglass, Route as RouteIcon, Database, ArrowRight, Users, Cpu, Info, Layers,
} from 'lucide-react';
import { SectionTag, GradientCard, StatTile } from '../components/common/CommonUi';
import { Angka } from '../components/common/Angka';
import { ModulIcon } from '../components/common/ModulIcon';
import { useDiseaseModules } from '../data/useModules';
import { modulUntukSkenario } from '../data/modules';
import { useScenario } from '../store/scenario';
import { DiseaseModule, ModulId } from '../types';

const InfoKartu: React.FC<{ icon: React.ElementType; judul: string; children: React.ReactNode }> = ({ icon: Ikon, judul, children }) => (
  <div className="rounded-2xl border border-line bg-surface p-4 shadow-card">
    <div className="mb-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-blue">
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-blue-50">
        <Ikon className="h-4 w-4" />
      </span>
      {judul}
    </div>
    <p className="text-sm leading-relaxed text-ink">{children}</p>
  </div>
);

const IsiModul: React.FC<{ m: DiseaseModule }> = ({ m }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      <div className="space-y-4 lg:col-span-3">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <InfoKartu icon={Zap} judul="Penggerak">{m.penggerak}</InfoKartu>
          <InfoKartu icon={Hourglass} judul="Jeda waktu sinyal">{m.jeda_sinyal}</InfoKartu>
          <InfoKartu icon={RouteIcon} judul="Yang berpindah">{m.yang_berpindah}</InfoKartu>
          <InfoKartu icon={Database} judul="Data utama">{m.data_utama}</InfoKartu>
        </div>

        <div className="flex flex-col gap-2 rounded-2xl border border-transparency-asumsi/40 bg-transparency-asumsi/10 p-4 sm:flex-row sm:items-center">
          <span className="shrink-0 rounded-full bg-transparency-asumsi px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            Proksi | Rancangan
          </span>
          <div>
            <div className="text-sm font-bold text-ink">{m.proksi.nama}</div>
            <div className="text-xs text-ink-muted">{m.proksi.catatan}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {m.statistik.map((s) => (
            <StatTile key={s.label} title={s.label} value={<Angka nilai={s.nilai} status="BERSUMBER" sumber={s.sumber} />} subtext={s.sumber} />
          ))}
        </div>
      </div>

      <GradientCard hoverEffect={false} className="lg:col-span-2">
        <h3 className="mb-3 flex items-center gap-2 font-display text-base font-bold text-ink">
          <Users className="h-4 w-4 text-brand-pink" /> Kelompok rentan → penyiapan sediaan
        </h3>
        <div className="space-y-3">
          {m.kelompok_rentan.map((k) => (
            <div key={k.kelompok} className="rounded-xl border border-line bg-surface-2 p-3">
              <div className="text-sm font-bold text-ink">
                {k.kelompok}
                {k.catatan && <span className="ml-1.5 text-xs font-medium italic text-ink-muted">({k.catatan})</span>}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {k.sediaan.map((s) => (
                  <span key={s} className="rounded-full bg-brand-blue-50 px-2.5 py-1 text-xs font-semibold text-brand-blue">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-4 rounded-xl bg-surface-2 p-3 text-xs leading-relaxed text-ink-muted">{m.catatan_pola}</p>
      </GradientCard>
    </div>

    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <GradientCard hoverEffect={false}>
        <h3 className="mb-3 flex items-center gap-2 font-display text-base font-bold text-ink">
          <Cpu className="h-4 w-4 text-brand-blue" /> Model inti
        </h3>
        <p className="text-sm font-semibold text-ink">{m.model.nama}</p>
        <p className="mt-1 text-xs text-ink-muted">{m.model.alasan}</p>
        <ul className="mt-3 space-y-1 text-xs italic text-ink-muted">
          {m.model.rujukan.map((r) => (
            <li key={r}>• {r}</li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3 text-xs">
          <span className="rounded-full bg-brand-gradient px-2.5 py-1 font-bold text-white">TKT {m.tkt.nilai}</span>
          <span className="text-ink-muted">{m.tkt.dasar}</span>
          <span className="w-full text-ink">
            <span className="font-semibold">Status bukti:</span> {m.status_bukti}
          </span>
        </div>
      </GradientCard>

      <GradientCard hoverEffect={false}>
        <h3 className="mb-3 flex items-center gap-2 font-display text-base font-bold text-ink">
          <Database className="h-4 w-4 text-brand-blue" /> Pemetaan data (arsitektur A–H)
        </h3>
        <dl className="divide-y divide-line text-sm">
          {[
            ['A · Sinyal', m.pemetaan_data.A_sinyal],
            ['B–D · Pemicu / rentan', m.pemetaan_data.BD_pemicu_rentan],
            ['E · Stok / konsumsi', m.pemetaan_data.E_stok_konsumsi],
            ['F · Kapasitas', m.pemetaan_data.F_kapasitas ?? 'Tidak dipakai'],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-2">
              <dt className="shrink-0 font-mono text-xs font-bold text-ink-muted">{k}</dt>
              <dd className="text-right text-ink">{v}</dd>
            </div>
          ))}
        </dl>
        <Link
          to="/respons"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-blue px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-blue/90"
        >
          {m.id === 'covid-delta' ? 'Lihat hitung mundur RS di RESPONS' : 'Lihat Paket Kebutuhan di RESPONS'} <ArrowRight className="h-4 w-4" />
        </Link>
      </GradientCard>
    </div>
  </div>
);

export const PolaPenyakit: React.FC = () => {
  const data = useDiseaseModules();
  const { scenarioId, setScenario } = useScenario();
  const { hash } = useLocation();
  const aktif = modulUntukSkenario(scenarioId);

  // Anchor #id (mis. dari kartu Beranda) memilih tab
  useEffect(() => {
    const id = hash.replace('#', '') as ModulId;
    if (data?.modul.some((m) => m.id === id) && id !== aktif) setScenario(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash, data]);

  const m = data?.modul.find((x) => x.id === aktif);

  return (
    <div className="mx-auto max-w-[1240px] space-y-8 px-4 py-10">
      <header className="space-y-2">
        <SectionTag>POLA PENYAKIT</SectionTag>
        <h1 className="font-display text-3xl font-bold text-ink md:text-4xl">
          Setiap penyakit punya polanya sendiri: dari mana RIAK membacanya?
        </h1>
        <p className="max-w-3xl text-sm text-ink-muted">
          Lima pola dipilih karena masing-masing mewakili jenis sinyal pemicu yang berbeda. Pilihan tab ikut mengubah skenario di seluruh halaman.
        </p>
      </header>

      {!data ? (
        <p className="text-sm text-ink-muted">Memuat data lima pola…</p>
      ) : (
        <>
          <div role="tablist" aria-label="Pilih pola penyakit" className="flex flex-wrap gap-2">
            {data.modul.map((x) => (
              <button
                key={x.id}
                id={x.id}
                role="tab"
                aria-selected={x.id === aktif}
                onClick={() => setScenario(x.id)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
                  x.id === aktif
                    ? 'border-transparent bg-brand-gradient text-white shadow-glass'
                    : 'border-line bg-surface text-ink-muted hover:text-ink'
                }`}
              >
                <ModulIcon ikon={x.ikon} />
                {x.nama_pendek}
                {x.kelompok_menu === 'MODE_PUNCAK' && (
                  <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${x.id === aktif ? 'bg-white/20' : 'bg-brand-pink-50 text-brand-pink'}`}>
                    MODE PUNCAK
                  </span>
                )}
              </button>
            ))}
          </div>

          {scenarioId === 'disease-x-sedang' && (
            <p className="flex items-center gap-2 rounded-xl border border-line bg-surface-2 p-3 text-xs text-ink-muted">
              <Info className="h-4 w-4 shrink-0" /> Skenario Disease X (FIKTIF) memakai kerangka modul pandemi.
            </p>
          )}

          {m && (
            <section aria-labelledby="judul-modul" className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-glass">
                  <ModulIcon ikon={m.ikon} className="h-5 w-5" />
                </span>
                <h2 id="judul-modul" className="font-display text-2xl font-bold text-ink">
                  {m.nama}: <span className="text-brand-pink">{m.pola}</span>
                </h2>
              </div>
              <IsiModul m={m} />
            </section>
          )}

          <GradientCard hoverEffect={false} className="overflow-x-auto">
            <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-ink">
              <Layers className="h-5 w-5 text-brand-blue" /> Ringkasan lima pola
            </h2>
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wider text-ink-muted">
                  <th className="py-2 pr-3">Pola</th>
                  <th className="py-2 pr-3">Penggerak</th>
                  <th className="py-2 pr-3">Yang berpindah</th>
                  <th className="py-2 pr-3">Data utama</th>
                  <th className="py-2">Kelompok rentan → sediaan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.modul.map((x) => (
                  <tr key={x.id} className={x.id === aktif ? 'bg-brand-blue-50/50' : ''}>
                    <td className="py-3 pr-3 font-bold text-ink">
                      <span className="inline-flex items-center gap-1.5">
                        <ModulIcon ikon={x.ikon} /> {x.nama_pendek}
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-ink">{x.penggerak}</td>
                    <td className="py-3 pr-3 text-ink-muted">{x.yang_berpindah}</td>
                    <td className="py-3 pr-3 text-ink">
                      {x.data_utama}
                      <span className="block text-xs italic text-transparency-asumsi">proksi: {x.proksi.nama}</span>
                    </td>
                    <td className="py-3 text-ink">
                      <span className="font-semibold text-brand-pink">{x.kelompok_rentan[0].kelompok}</span>
                      <span className="block text-xs text-ink-muted">{x.kelompok_rentan[0].sediaan.join(', ')}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-4 text-xs text-ink-muted">
              <strong className="text-transparency-asumsi">Proksi = rancangan, diuji di Fase 0.</strong> Pendekatan mobilitas, proksi, dan kelompok kunci
              diadaptasi dari masukan Dr. rer. medic. Putri Bungsu (ahli epidemiologi).
            </p>
            <p className="mt-2 text-xs text-ink-muted">
              Malaria, difteri, dan diare memakai sinyal yang sama sehingga masuk sebagai perluasan modul.
            </p>
          </GradientCard>
        </>
      )}
    </div>
  );
};
