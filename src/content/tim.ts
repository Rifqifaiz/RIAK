/** Tim RIAK (Final Pitch Deck slide 13). Dipakai halaman Tentang dan Footer. */
export interface AnggotaTim {
  nama: string;
  jabatan: 'CEO' | 'COO' | 'CMO' | 'CFO' | 'CTO';
  bidang: string;
  fakultas: string;
  peran: string;
}

export const TIM: AnggotaTim[] = [
  {
    nama: 'M. Rifqi Faiz',
    jabatan: 'CEO',
    bidang: 'Farmasi',
    fakultas: 'Fakultas Farmasi',
    peran: 'Memimpin koordinasi tim, pemodelan sistem, dan pelaksana uji retrospektif.',
  },
  {
    nama: 'Kelvin Ricardo',
    jabatan: 'COO',
    bidang: 'Farmasi',
    fakultas: 'Fakultas Farmasi',
    peran: 'Menyusun tabel waktu tunggu pengadaan sumber daya (APD dan obat), profil patogen, serta kajian regulasi.',
  },
  {
    nama: 'Alfie Vere Likhie',
    jabatan: 'CMO',
    bidang: 'Kedokteran',
    fakultas: 'Fakultas Kedokteran',
    peran: 'Menerjemahkan kebutuhan klinis menjadi parameter model, memvalidasi hasil pengujian klinis, dan menelaah aspek etika.',
  },
  {
    nama: 'Yuda Ardiansyah',
    jabatan: 'CFO',
    bidang: 'Ekonomi',
    fakultas: 'Fakultas Ekonomi & Bisnis',
    peran: 'Merancang model bisnis, menganalisis ukuran pasar, strategi penetrasi pasar, dan kebutuhan dana.',
  },
  {
    nama: 'Harman Hakim',
    jabatan: 'CTO',
    bidang: 'Sistem Informasi',
    fakultas: 'Fakultas Ilmu Komputer',
    peran: 'Membangun prototipe MVP: penghubung data, mesin model, UI/UX, dan infrastruktur server yang aman.',
  },
];
