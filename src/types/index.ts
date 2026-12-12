export type TransparencyStatus = 
  | 'BERSUMBER' 
  | 'KALIBRASI' 
  | 'ASUMSI' 
  | 'ILUSTRASI' 
  | 'FIKTIF';

export type BwbStatus = 
  | 'AMAN' 
  | 'SIAGA' 
  | 'TERLEWAT' 
  | 'SIAGA_SEBAGIAN';

export interface Region {
  kode_bps: string;
  nama: string;
  provinsi: string;
  penduduk?: number;
  luas_km2?: number;
  lat: number;
  lon: number;
  n_rs: number;
}

export interface Facility {
  kode_rs: string;
  nama: string;
  kode_wilayah: string;
  tipe: string;
  lat: number;
  lon: number;
  tempat_tidur: number;
  tt_isolasi?: number;
  tt_icu?: number;
  kapasitas_oksigen_liter_per_hari?: number;
  stok_apd_n95?: number;
  stok_obat_suportif_dosis?: number;
  tenaga_kesehatan_perawat?: number;
}

export interface LeadTime {
  persiapan: string;
  lead_time_min_hari: number;
  lead_time_max_hari: number;
  dasar: string;
  status_data: TransparencyStatus;
}

export interface BorObs {
  tanggal: string;
  pasien_isolasi: number;
  kapasitas_isolasi: number;
  pasien_icu: number;
  kapasitas_icu: number;
  catatan?: string;
  sumber?: string;
}

export interface Event2021 {
  id: string;
  tanggal: string;
  judul: string;
  deskripsi: string;
  jenis: 'krisis' | 'kebijakan' | 'respons' | 'sinyal';
  dampak_sistem?: string;
}

export interface PathogenProfile {
  nama: string;
  deskripsi: string;
  r_min: number;
  r_nilai: number;
  r_max: number;
  inkubasi_hari: number;
  infeksius_hari: number;
  rasio_okupansi_isolasi: number;
  rasio_okupansi_icu: number;
  kebutuhan_o2_lpm_per_pasien: number;
  jalur_penularan: string;
  tahan_di_permukaan: string;
  ketahanan_lingkungan_catatan: string;
  terapi_dan_alat: string[];
  status_profil: TransparencyStatus;
}

export interface EntryPoint {
  kode: string;
  nama: string;
  jenis: string;
  wilayah: string;
  volume_wisman_per_bulan?: number;
  peringkat?: number;
}

export interface DailyCase {
  tanggal: string;
  kasus: number;
}

export interface BwbItemResult {
  sumberDaya: string;
  penuhDalamMinHari: number;
  penuhDalamMaxHari: number;
  leadTimeMinHari: number;
  leadTimeMaxHari: number;
  tanggalPenuhMin: string;
  tanggalPenuhMax: string;
  bwbMin: string;
  bwbMax: string;
  status: BwbStatus;
  tindakanDisarankan: string;
  adaData: boolean;
}


/* ------------------------------------------------------------------ */
/* Revisi Grand Final (12 Des 2026): lima pola & paket kebutuhan       */
/* ------------------------------------------------------------------ */

export type ModulId = 'dbd' | 'ispa' | 'lepto-banjir' | 'campak-klb' | 'covid-delta';
export type SkenarioId = ModulId | 'disease-x-sedang';

export interface StatistikModul {
  nilai: string;
  label: string;
  sumber: string;
  status: 'BERSUMBER';
}

export interface DiseaseModule {
  id: ModulId;
  nama: string;
  nama_pendek: string;
  pola: string;
  kelompok_menu: 'SEPANJANG_TAHUN' | 'MODE_PUNCAK';
  ikon: string;
  penggerak: string;
  sinyal_pemicu: string;
  jeda_sinyal: string;
  yang_berpindah: string;
  data_utama: string;
  proksi: { nama: string; status: 'RANCANGAN'; catatan: string };
  siapkan: string[];
  kelompok_rentan: { kelompok: string; sediaan: string[]; catatan?: string }[];
  model: { nama: string; rujukan: string[]; alasan: string };
  tkt: { nilai: number; dasar: string };
  status_bukti: string;
  statistik: StatistikModul[];
  pemetaan_data: { A_sinyal: string; BD_pemicu_rentan: string; E_stok_konsumsi: string; F_kapasitas: string | null };
  umpan_sinyal: string[];
  industri: { kategori: string; calon_pembeli: string };
  perluasan?: string;
  tanggal_simulasi_default: string;
  catatan_pola: string;
}

export interface LatarBelakangAngka {
  modul?: ModulId;
  nilai: string;
  label: string;
  sumber: string;
  status: 'BERSUMBER';
}

export interface DiseaseModulesFile {
  status: 'BERSUMBER';
  sumber: string;
  modul: DiseaseModule[];
  latar_belakang: {
    setiap_tahun: LatarBelakangAngka[];
    saat_pandemi: LatarBelakangAngka[];
    akar_masalah: string[];
    pertanyaan_kunci: string;
  };
}

export type FaskesDemoId = 'A' | 'B' | 'C';
export type SumberDana = 'PROGRAM' | 'BLUD' | 'APBD';

export interface FaskesDemo {
  id: FaskesDemoId;
  nama: string;
  jenis: string;
  lat: number;
  lon: number;
  wilayah_sudin: string;
}

export interface JalurPengadaanDemo {
  id: string;
  nama: string;
  L_hari: number;
  status: TransparencyStatus;
  sumber: string;
}

export interface ItemDemo {
  id: string;
  nama: string;
  satuan: string;
  modul: ModulId;
  kelompok: string;
  bentuk_sediaan: string;
  kode_kfa: string | null;
  proporsi: number;
  jumlah_per_pasien_per_hari: number;
  lama_hari: number;
  stok_per_faskes: Record<FaskesDemoId, number>;
  sumber_dana: Record<FaskesDemoId, SumberDana>;
  tanggal_kedaluwarsa: Record<FaskesDemoId, string | null>;
}

export interface DemoPaketFile {
  status: 'ILUSTRASI';
  catatan: string;
  tanggal_mulai: string;
  horizon_hari: number;
  S_default_hari: number;
  cadangan_donor_hari?: number;
  cadangan_donor_status?: TransparencyStatus;
  cadangan_donor_sumber?: string;
  jalur_pengadaan: JalurPengadaanDemo[];
  faskes: FaskesDemo[];
  kasus_harian: Partial<Record<ModulId, Record<FaskesDemoId, { p50: number[]; p90: number[] }>>>;
  item: ItemDemo[];
}
