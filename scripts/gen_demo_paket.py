"""Membuat public/data/demo_paket_kebutuhan.json (ILUSTRASI).

Data contoh untuk demo RESPONS faskes primer. Bukan data faskes nyata.
Jalankan: python scripts/gen_demo_paket.py public/data/demo_paket_kebutuhan.json
"""
import json, math, sys

HARI = 120
MULAI = "2027-02-01"
FASKES = [
    {"id": "A", "nama": "Puskesmas Contoh A (ILUSTRASI)", "jenis": "Puskesmas", "lat": -6.2615, "lon": 106.8106, "wilayah_sudin": "Sudin Contoh Selatan"},
    {"id": "B", "nama": "Puskesmas Contoh B (ILUSTRASI)", "jenis": "Puskesmas", "lat": -6.2440, "lon": 106.8420, "wilayah_sudin": "Sudin Contoh Selatan"},
    {"id": "C", "nama": "Klinik Contoh C (ILUSTRASI)", "jenis": "Klinik", "lat": -6.2810, "lon": 106.8290, "wilayah_sudin": "Sudin Contoh Selatan"},
]


def bump(base, amp, puncak, lebar, skala=1.0):
    return [round(skala * (base + amp * math.exp(-(((d - puncak) / lebar) ** 2))), 2) for d in range(HARI)]


def seri(p50, faktor_p90):
    return {"p50": p50, "p90": [round(v * faktor_p90, 2) for v in p50]}


kasus = {
    # DBD: P90 4,25 kasus/hari konstan di ketiga faskes (contoh hitung deck slide 5 & A4)
    "dbd": {f["id"]: {"p50": [3.0] * HARI, "p90": [4.25] * HARI} for f in FASKES},
    "ispa": {
        "A": seri(bump(14, 6, 18, 14), 1.35),
        "B": seri(bump(14, 6, 18, 14, 0.8), 1.35),
        "C": seri(bump(14, 6, 18, 14, 0.5), 1.35),
    },
    "lepto-banjir": {
        "A": seri(bump(0.6, 1.4, 35, 10), 1.5),
        "B": seri(bump(0.6, 1.4, 35, 10, 1.2), 1.5),
        "C": seri(bump(0.6, 1.4, 35, 10, 0.6), 1.5),
    },
    "campak-klb": {
        "A": seri(bump(0.3, 0.9, 45, 15), 1.5),
        "B": seri(bump(0.3, 0.9, 45, 15, 1.2), 1.5),
        "C": seri(bump(0.3, 0.9, 45, 15, 0.6), 1.5),
    },
}


def item(id, nama, satuan, modul, kelompok, bentuk, proporsi, jumlah, lama, stok, dana="BLUD"):
    return {
        "id": id, "nama": nama, "satuan": satuan, "modul": modul, "kelompok": kelompok,
        "bentuk_sediaan": bentuk, "kode_kfa": None, "proporsi": proporsi,
        "jumlah_per_pasien_per_hari": jumlah, "lama_hari": lama,
        "stok_per_faskes": dict(zip("ABC", stok)),
        "sumber_dana": {k: dana for k in "ABC"},
        "tanggal_kedaluwarsa": {k: None for k in "ABC"},
    }


ITEM = [
    # DBD
    item("infus-rl", "Infus Ringer Laktat (RL)", "kolf", "dbd", "Dewasa", "Infus 500 mL", 0.5, 2, 2, [400, 40, 100]),
    item("infus-anak", "Infus dosis anak", "kolf", "dbd", "Anak 5–14 th", "Infus (dosis anak)", 0.3, 1, 2, [180, 30, 25]),
    item("parasetamol-sirup", "Parasetamol sirup", "botol", "dbd", "Anak 5–14 th", "Sirup", 0.6, 0.25, 4, [140, 25, 60]),
    item("parasetamol-tablet", "Parasetamol tablet 500 mg", "tablet", "dbd", "Dewasa", "Tablet", 0.5, 3, 4, [1500, 320, 700]),
    item("ns1", "Tes cepat NS1", "tes", "dbd", "Anak 5–14 th & dewasa", "Tes cepat (BMHP)", 1, 1, 1, [260, 30, 90]),
    # ISPA
    item("sirup-anak-ispa", "Obat simptomatik sirup anak", "botol", "ispa", "Balita", "Sirup", 0.3, 1, 1, [420, 60, 150]),
    item("oksigen-tabung", "Oksigen tabung 1 m³ (pneumonia)", "tabung", "ispa", "Balita & lansia", "Gas medis", 0.03, 1, 3, [70, 8, 15]),
    item("simptomatik-tablet", "Obat simptomatik tablet", "tablet", "ispa", "Dewasa & lansia", "Tablet", 0.6, 3, 3, [16000, 2500, 5000]),
    item("antibiotik-oral", "Antibiotik oral sesuai indikasi", "tablet", "ispa", "Dewasa", "Tablet", 0.15, 3, 5, [5500, 700, 1200]),
    item("masker", "Masker medis", "lembar", "ispa", "Dewasa & lansia", "BMHP", 1, 2, 3, [9000, 1200, 6000]),
    # Leptospirosis & diare (banjir)
    item("doksisiklin", "Doksisiklin 100 mg", "kapsul", "lepto-banjir", "Laki-laki dewasa pekerja luar ruang", "Kapsul", 1, 2, 7, [1400, 150, 600]),
    item("oralit", "Oralit 200 mL", "sachet", "lepto-banjir", "Anak", "Serbuk", 1, 3, 3, [600, 60, 300]),
    item("zinc", "Zinc 20 mg", "tablet", "lepto-banjir", "Anak", "Tablet dispersibel", 1, 1, 10, [900, 120, 450]),
    item("obat-kulit", "Salep obat kulit", "tube", "lepto-banjir", "Pengungsi", "Salep", 0.5, 1, 1, [60, 10, 40]),
    item("obat-kronis", "Paket obat kronis pengungsi (7 hari)", "paket", "lepto-banjir", "Pengungsi", "Tablet", 0.3, 1, 1, [40, 5, 25]),
    # Campak & difteri
    item("vaksin-mr", "Vaksin MR (ORI)", "dosis", "campak-klb", "Balita belum imunisasi", "Vaksin (vial multidosis)", 1, 20, 1, [1100, 200, 300], "PROGRAM"),
    item("vitamin-a", "Vitamin A 200.000 IU", "kapsul", "campak-klb", "Balita belum imunisasi", "Kapsul", 1, 1, 2, [120, 30, 80], "PROGRAM"),
    item("ads", "Anti Difteri Serum (ADS)", "vial", "campak-klb", "Kasus terkonfirmasi", "Injeksi", 0.05, 1, 1, [3, 1, 0], "PROGRAM"),
]

out = {
    "status": "ILUSTRASI",
    "catatan": "Angka contoh untuk demo alur. Bukan data faskes nyata; parameter klinis (proporsi, jumlah, lama pemakaian) menunggu verifikasi tim klinis (CMO) dari pedoman resmi.",
    "tanggal_mulai": MULAI,
    "horizon_hari": HARI,
    "S_default_hari": 3,
    "jalur_pengadaan": [
        {"id": "reguler", "nama": "Jalur reguler", "L_hari": 30, "status": "ILUSTRASI", "sumber": "Contoh hitung Final Pitch Deck (slide 5 & A4)"},
        {"id": "darurat", "nama": "Jalur darurat Sudin", "L_hari": 2, "status": "ILUSTRASI", "sumber": "Contoh hitung Final Pitch Deck (slide 5 & A4)"},
        {"id": "mutasi", "nama": "Mutasi dari faskes tetangga", "L_hari": 1, "status": "ILUSTRASI", "sumber": "Wawancara apoteker puskesmas Des 2026: pengadaan darurat 1–2 hari bila stok ada; transfer antar-puskesmas dimungkinkan"},
    ],
    "cadangan_donor_hari": 7,
    "cadangan_donor_status": "ASUMSI",
    "cadangan_donor_sumber": "Stok pengaman faskes pemberi = 7 hari kebutuhan P90; usulan tim, disepakati dengan apoteker pilot",
    "faskes": FASKES,
    "kasus_harian": kasus,
    "item": ITEM,
}

json.dump(out, open(sys.argv[1], "w"), ensure_ascii=False, indent=1)
