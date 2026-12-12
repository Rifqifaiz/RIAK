import React from 'react';
import { SectionTag, GradientCard } from '../components/common/CommonUi';
import { Shield, BookCheck } from 'lucide-react';
import { TimRiak, ValidasiLapangan, PetaJalanPilot, EtikaRegulasi, TujuanDampak, Keberlanjutan } from '../components/tentang/BagianTentang';

export const Tentang: React.FC = () => {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 space-y-8">
      {/* Header */}
      <div>
        <SectionTag>PROFIL & ETIKA RISET</SectionTag>
        <h1 className="mt-2 font-display text-3xl md:text-4xl font-extrabold text-ink tracking-tight">
          Tentang RIAK & Tim Pengembang
        </h1>
        <p className="mt-2 text-sm text-ink-muted max-w-3xl leading-relaxed">
          Karya inovasi kesiapsiagaan lonjakan penyakit, sepanjang tahun dan saat pandemi, untuk The 10th Open Innovation 2026, IMERI Fakultas Kedokteran Universitas Indonesia.
        </p>
        <div className="mt-4 h-0.5 w-full bg-brand-gradient rounded-full" />
      </div>

      <TimRiak />
      <ValidasiLapangan />
      <TujuanDampak />
      <PetaJalanPilot />
      <Keberlanjutan />
      <EtikaRegulasi />

      {/* Ethical Framework & Claims (SPEC §11) */}
      <GradientCard hoverEffect={false}>
        <div className="flex items-center gap-2 mb-3 text-status-aman font-bold text-sm">
          <Shield className="h-4 w-4" />
          <h3>Etika, Batasan Klaim, & Kebaruan yang Jujur</h3>
        </div>

        <div className="space-y-4 text-xs text-ink leading-relaxed">
          <div className="p-3.5 rounded-xl bg-surface-2 border border-line">
            <h4 className="font-bold text-ink mb-1">Klaim Kebaruan:</h4>
            <p className="text-ink-muted">
              "Dalam penelusuran tim, belum ditemukan sistem yang menyambungkan sinyal lonjakan (SKDR, iklim, imunisasi, wabah luar negeri), stok faskes, dan waktu tunggu pengadaan menjadi tenggat bertindak per faskes dan per produk."
            </p>
            <p className="mt-2 text-ink-muted">
              Preseden: WHO EIOS · BlueDot (deteksi sinyal); WHO COVID-ESFT (estimasi kebutuhan suplai); CHIME (Weissman 2020, proyeksi kapasitas RS);
              model surge Northeastern · Safavi 2021 (tenggat kapasitas tingkat RS).
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-surface-2 border border-line">
            <h4 className="font-bold text-ink mb-1">Jalur Dampak & Nyawa Manusia:</h4>
            <p className="text-ink-muted">
              "Persiapan tepat waktu → tempat tidur, oksigen, dan tenaga kesehatan tersedia saat lonjakan tiba → pasien tidak terlambat mendapatkan penanganan darurat → kematian yang dapat dicegah berkurang. Kami tidak mengklaim jumlah nyawa yang diselamatkan; yang diukur secara objektif adalah ketepatan waktu dimulainya persiapan."
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-surface-2 border border-line">
            <h4 className="font-bold text-ink mb-1">Kepatuhan Privasi:</h4>
            <p className="text-ink-muted">
              Sistem ini murni menggunakan data agregat dan bersifat statis di sisi klien tanpa pengumpulan data pribadi pasien, pelacak lokasi pengguna, atau cookie pihak ketiga. Sesuai prinsip UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi.
            </p>
          </div>
        </div>
      </GradientCard>

      {/* Regulatory Alignment */}
      <GradientCard hoverEffect={false}>
        <div className="flex items-center gap-2 mb-3 text-brand-blue font-bold text-sm">
          <BookCheck className="h-4 w-4" />
          <h3>Dukungan Terhadap Regulasi Nasional</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-surface-2 border border-line">
            <span className="font-bold text-ink block">UU No. 17 Tahun 2023 tentang Kesehatan</span>
            <span className="text-ink-muted">Mendukung penguatan sistem kesiapsiagaan dan ketahanan kesehatan nasional menghadapi kedaruratan kesehatan masyarakat.</span>
          </div>
          <div className="p-3 rounded-xl bg-surface-2 border border-line">
            <span className="font-bold text-ink block">Permenkes No. 1 Tahun 2026</span>
            <span className="text-ink-muted">Mendukung protokol penanggulangan Kejadian Luar Biasa (KLB), Wabah, dan Krisis Kesehatan dengan pedoman aksi cepat berbasis tenggat.</span>
          </div>
        </div>
      </GradientCard>
    </div>
  );
};

