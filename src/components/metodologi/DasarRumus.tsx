import React from 'react';
import { BookOpen, GitBranch, Factory, Route, RotateCcw, ArrowRightLeft } from 'lucide-react';
import { GradientCard } from '../common/CommonUi';
import { Angka } from '../common/Angka';
import { useDemoPaket } from '../../data/useModules';
import { useScenario } from '../../store/scenario';

/** Kartu rumus BWB = T_habis − L − S (Lampiran A4). */
export const KartuRumus: React.FC = () => (
  <GradientCard hoverEffect={false}>
    <div className="mb-3 flex items-center gap-2 text-sm font-bold text-brand-blue">
      <BookOpen className="h-4 w-4" />
      <h3>Rumus Inti: Batas Waktu Bertindak (BWB)</h3>
    </div>

    <div className="mb-4 rounded-xl border border-line bg-surface-2 p-4 font-mono text-base font-bold text-ink">
      BWB = T<sub>habis</sub> − L − S
    </div>

    <div className="grid grid-cols-1 gap-4 text-xs leading-relaxed text-ink md:grid-cols-3">
      <div className="rounded-lg border border-line bg-surface p-3">
        <span className="mb-1 block font-bold text-brand-blue">T<sub>habis</sub> — kapan habis/penuh</span>
        Tanggal pertama kebutuhan kumulatif skenario P90 melebihi stok + kapasitas tersedia.
        <span className="mt-1 block font-mono text-ink-muted">Σ Kebutuhan<sub>P90</sub>(t) &gt; Stok + Masuk</span>
      </div>
      <div className="rounded-lg border border-line bg-surface p-3">
        <span className="mb-1 block font-bold text-brand-blue">L — waktu tunggu</span>
        Waktu tunggu jalur pengadaan/produksi, dihitung per jalur (reguler, darurat, dan seterusnya).
        <span className="mt-1 block font-mono text-ink-muted">L<sub>jalur</sub> hari</span>
      </div>
      <div className="rounded-lg border border-line bg-surface p-3">
        <span className="mb-1 block font-bold text-brand-blue">S — cadangan administrasi</span>
        Cadangan waktu administrasi & verifikasi. Default 3 hari; Studi Kasus 2021 memakai 0 agar sama dengan proposal. Tidak dihitung dua kali karena
        ketidakpastian sudah ada di P90.
      </div>
    </div>
  </GradientCard>
);

/** Asal-usul teoretis, rantai kebutuhan, dan versi industri. */
export const AsalRumus: React.FC = () => (
  <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
    <GradientCard hoverEffect={false}>
      <div className="mb-3 flex items-center gap-2 text-sm font-bold text-brand-blue">
        <GitBranch className="h-4 w-4" />
        <h3>Asal-usul teoretis</h3>
      </div>
      <ol className="space-y-2.5 text-xs leading-relaxed text-ink">
        <li>
          <span className="font-bold">1. Titik pemesanan ulang (reorder point):</span> pesan saat stok ≤ kebutuhan selama L + safety stock.
        </li>
        <li>
          <span className="font-bold">2. Agar tiba sebelum habis:</span>{' '}
          <span className="font-mono">tanggal pesan + L ≤ T<sub>habis</sub> − S</span>.
        </li>
        <li>
          <span className="font-bold">3. Keluaran RIAK:</span> <span className="font-mono font-bold">BWB = T<sub>habis</sub> − L − S</span>, yaitu
          tanggal pesan paling lambat.
        </li>
      </ol>
      <p className="mt-3 text-xs leading-relaxed text-ink-muted">
        Varian dinamis berbasis prakiraan (Babai dkk. 2009). Safety stock klasik bisa 30% terlalu rendah bila permintaan diprakirakan (Prak dkk.
        2016), sehingga RIAK memakai P90 dan S hanya untuk waktu administrasi. RIAK menggabungkan metode konsumsi (garis dasar) dan metode morbiditas
        (koreksi saat ada sinyal), sesuai rekomendasi Kemenkes BKPK.
      </p>
    </GradientCard>

    <GradientCard hoverEffect={false}>
      <div className="mb-3 flex items-center gap-2 text-sm font-bold text-brand-blue">
        <Factory className="h-4 w-4" />
        <h3>Rantai kebutuhan & versi industri</h3>
      </div>
      <div className="rounded-xl border border-line bg-surface-2 p-3 font-mono text-xs font-bold text-ink">
        Kebutuhan(t) = Kasus(t) × Proporsi × Jumlah per pasien × Lama pemakaian
      </div>
      <p className="mt-2 text-xs text-ink-muted">Dipecah per kelompok usia → bentuk sediaan:</p>
      <div className="mt-2 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
        {[
          ['Balita', 'Sirup & dosis anak'],
          ['5–14 th', 'Sirup/tablet kecil'],
          ['Dewasa', 'Tablet'],
          ['Lansia', 'Sesuai pedoman'],
        ].map(([k, v]) => (
          <div key={k} className="rounded-lg border border-line bg-surface p-2">
            <span className="block font-bold text-ink">{k}</span>
            <span className="text-ink-muted">{v}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-xl border border-brand-pink/30 bg-brand-pink-50/40 p-3 text-xs">
        <span className="font-bold text-ink">Versi industri:</span>{' '}
        <span className="font-mono font-semibold">
          BWB Produksi = T<sub>habis</sub> pasar wilayah − (L produksi + L distribusi) − S
        </span>
      </div>
    </GradientCard>

    <GradientCard hoverEffect={false} className="lg:col-span-2">
      <h3 className="mb-3 font-display text-base font-bold text-ink">Sumber parameter per penyakit</h3>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-line bg-surface-2 text-ink-muted">
              <th className="px-3 py-2.5">Penyakit</th>
              <th className="px-3 py-2.5">Sumber daya</th>
              <th className="px-3 py-2.5">Sumber parameter</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {[
              ['DBD', 'Infus, parasetamol, NS1, tempat tidur', 'Pedoman dengue Kemenkes/WHO + LPLPO lokal'],
              ['ISPA', 'Simptomatik, antibiotik sesuai indikasi, masker', 'PNPK/pedoman + pola resep historis'],
              ['Lepto + diare', 'Doksisiklin (terapi & profilaksis), oralit, zinc', 'Pedoman leptospirosis & diare Kemenkes/WHO'],
              ['Campak', 'Vaksin MR, vitamin A, ruang isolasi', 'Juknis KLB campak'],
              ['COVID-19', 'TT isolasi/ICU, O₂, APD, obat', 'Parameter uji retrospektif Delta'],
            ].map(([p, s, r]) => (
              <tr key={p}>
                <td className="px-3 py-2.5 font-semibold text-ink">{p}</td>
                <td className="px-3 py-2.5 text-ink-muted">{s}</td>
                <td className="px-3 py-2.5 text-ink">{r}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[11px] text-ink-muted">
        Angka parameter klinis di demo masih ILUSTRASI dan menunggu verifikasi tim klinis dari pedoman di atas.
      </p>
    </GradientCard>
  </div>
);

/** Tabel jalur pengadaan (ILUSTRASI) — L bisa diedit, tersambung ke RESPONS lewat store. */
export const TabelJalur: React.FC = () => {
  const data = useDemoPaket();
  const { leadJalur, setLeadJalur } = useScenario();
  const jalur = data?.jalur_pengadaan ?? [];

  return (
    <GradientCard hoverEffect={false}>
      <div className="mb-4 flex flex-col justify-between gap-2 border-b border-line pb-3 sm:flex-row sm:items-center">
        <div>
          <h3 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
            <Route className="h-4 w-4 text-brand-blue" /> Tabel waktu tunggu per jalur pengadaan
          </h3>
          <p className="text-xs text-ink-muted">Ubah L di sini; tabel BWB obat & BMHP di RESPONS langsung ikut berubah.</p>
        </div>
        <span className="rounded-full bg-transparency-ilustrasi px-2 py-0.5 text-[10px] font-bold text-white">ILUSTRASI</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-line bg-surface-2 text-ink-muted">
              <th className="px-3 py-2.5">Jalur</th>
              <th className="px-3 py-2.5 font-mono">L (hari)</th>
              <th className="px-3 py-2.5">Nilai bawaan</th>
              <th className="px-3 py-2.5">Sumber</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {jalur.map((j) => {
              const nilai = leadJalur[j.id] ?? j.L_hari;
              const diubah = leadJalur[j.id] !== undefined && leadJalur[j.id] !== j.L_hari;
              return (
                <tr key={j.id}>
                  <td className="px-3 py-2.5 font-semibold text-ink">{j.nama}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        max={365}
                        value={nilai}
                        aria-label={`Waktu tunggu ${j.nama} (hari)`}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          if (Number.isFinite(v) && v >= 0) setLeadJalur(j.id, v);
                        }}
                        className="w-20 rounded border border-line bg-surface-2 px-2 py-1 font-mono text-xs font-bold text-ink"
                      />
                      {diubah && (
                        <button
                          type="button"
                          onClick={() => setLeadJalur(j.id, null)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-blue hover:underline"
                        >
                          <RotateCcw className="h-3 w-3" /> kembalikan
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 font-mono">
                    <Angka nilai={`${j.L_hari} hari`} status="ILUSTRASI" sumber={j.sumber} />
                  </td>
                  <td className="max-w-sm px-3 py-2.5 text-ink-muted">{j.sumber}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-ink-muted">
        Tabel waktu tunggu per jalur = jawaban temuan lapangan #4; diisi dari data kirim klien industri (G).
      </p>
    </GradientCard>
  );
};

/** Jalur ketiga: mutasi antarfaskes (BAGIAN B). */
export const JalurMutasi: React.FC = () => {
  const data = useDemoPaket();
  const cadangan = data?.cadangan_donor_hari ?? 7;
  return (
    <GradientCard hoverEffect={false}>
      <div className="mb-3 flex items-center gap-2 text-sm font-bold text-brand-blue">
        <ArrowRightLeft className="h-4 w-4" />
        <h3>Jalur ketiga: mutasi antarfaskes</h3>
      </div>
      <p className="mb-4 max-w-3xl text-xs leading-relaxed text-ink">
        Bila jalur reguler dan darurat sebuah faskes sudah lewat tenggat, RIAK mencari faskes tetangga yang punya kelebihan stok tanpa
        membahayakan dirinya sendiri, lalu mengusulkan jumlah yang dikirim. Mutasi diperlakukan sebagai jalur pengadaan biasa.
      </p>
      <div className="grid grid-cols-1 gap-3 text-xs lg:grid-cols-3">
        <div className="rounded-xl border border-line bg-surface-2 p-3">
          <span className="font-bold text-ink">Kelebihan pemberi (Y)</span>
          <p className="mt-1.5 font-mono text-[11px] font-semibold text-ink">
            Stok<sub>Y</sub> − Σ Kebutuhan<sub>P90,Y</sub>(hari ini → hari ini + S + L<sub>reguler</sub>) − {' '}
            <Angka nilai={cadangan} status={data?.cadangan_donor_status ?? 'ASUMSI'} sumber={data?.cadangan_donor_sumber ?? 'Usulan tim'} /> × rata-rata
            kebutuhan harian
          </p>
          <p className="mt-1 text-ink-muted">Dibulatkan ke bawah; bila &lt; 0 → bukan calon pemberi.</p>
        </div>
        <div className="rounded-xl border border-line bg-surface-2 p-3">
          <span className="font-bold text-ink">Kekurangan jembatan penerima (X)</span>
          <p className="mt-1.5 font-mono text-[11px] font-semibold text-ink">
            Σ Kebutuhan<sub>P90,X</sub>(hari ini → hari ini + S + L<sub>darurat</sub>) − Stok<sub>X</sub>
          </p>
          <p className="mt-1 text-ink-muted">Dibulatkan ke atas; minimal 0.</p>
        </div>
        <div className="rounded-xl border border-line bg-surface-2 p-3">
          <span className="font-bold text-ink">Tenggat mutasi</span>
          <p className="mt-1.5 font-mono text-[11px] font-semibold text-ink">
            BWB<sub>mutasi</sub> = T<sub>habis</sub> − L<sub>mutasi</sub> − S
          </p>
          <p className="mt-1 text-ink-muted">
            Urutan pemberi: status reguler AMAN dulu, lalu kelebihan terbesar, lalu jarak terdekat; maksimal 3 pemberi.
          </p>
        </div>
      </div>
      <h4 className="mb-2 mt-5 text-sm font-bold text-ink">4 pagar pengaman</h4>
      <ol className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
        {[
          `Pemberi tidak boleh ikut terancam: menyisakan kebutuhan sampai pengadaan regulernya tiba + cadangan ${cadangan} hari.`,
          'Mutasi hanya diusulkan setelah jalur reguler dan darurat penerima lewat tenggat.',
          'Kepemilikan sumber dana obat (Program/BLUD/APBD) dicek dulu; lintas Sudin perlu persetujuan dinas.',
          'RIAK hanya mengusulkan dan membuat draf nota; pengiriman dan persetujuan tetap lewat prosedur dinas.',
        ].map((t, i) => (
          <li key={t} className="flex gap-2 rounded-xl border border-line bg-surface p-3">
            <span className="font-mono font-bold text-brand-blue">{i + 1}</span>
            <span className="text-ink">{t}</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-[11px] leading-relaxed text-ink-muted">
        Rencana pengembangan: prioritas pemberi berdasarkan tanggal kedaluwarsa per batch (data batch SMILE/SSL) agar stok yang mendekati ED
        dipakai lebih dulu dan obat kedaluwarsa berkurang.
      </p>
    </GradientCard>
  );
};
