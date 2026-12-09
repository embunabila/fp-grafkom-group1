// ============================================================
// 📏 UKURAN.JS — SEMUA UKURAN RUANGAN & BARANG (dalam METER)
// ------------------------------------------------------------
// File BERSAMA. Ubah hanya setelah bilang di grup.
//
// ⚠️ Angka di bawah masih PERKIRAAN dari foto.
//    Ganti dengan HASIL UKUR ASLI setelah mengukur bareng.
//
// Aturan arah (lihat README → Aturan 1):
//   • 1 unit = 1 meter
//   • (0, 0, 0) = pojok KIRI DEPAN kelas (dekat papan tulis), di lantai
//   • sumbu X = ke kanan (lebar kelas)
//   • sumbu Y = ke atas
//   • sumbu Z = ke belakang (dari papan tulis ke belakang kelas)
// ============================================================

export const UKURAN = {
  // ---------- Nayla ----------
  ruangan: {
    lebar: 13.82,       // kiri → kanan (diukur dinding ke dinding)
    panjang: 9.7,       // diukur 8.7 + ±1 m lantai jalan di belakang baris terakhir (lihat foto dari belakang)
    tinggiPlafon: 2.95, // dari foto: ±0.7 m di atas papan tulis; di belakang jendela → AC → plafon mepet
    tebalDinding: 0.1,
  },

  jendela: {
    lebar: 2.7,         // disesuaikan supaya 4 jendela muat di dinding 13.82 m (cek lagi dgn foto)
    tinggi: 0.6,        // dari foto: jendela pendek memanjang (lebar : tinggi ±5 : 1)
    // tepi bawah jendela, diukur dari LANTAI PALING BELAKANG (bukan lantai depan).
    // Dari foto lorong: panel kayu di bawah jendela ±1 m.
    tinggiDariLantaiBelakang: 1.0,
    jumlah: 4,
  },

  areaDepan: {
    kedalaman: 3.85,    // lantai paling bawah (diukur), termasuk baris meja paling depan
  },
  undakan: {
    jumlah: 4,          // 4 undakan + 1 baris meja di lantai paling bawah = 5 baris
    // Tinggi tiap undakan, dari depan ke belakang (dibandingkan dgn tinggi meja di foto lorong):
    // undakan 1–2: 1 langkah, undakan 3: 2 langkah, undakan 4: 3 langkah. 1 langkah = 12 cm.
    tinggi: [0.12, 0.12, 0.24, 0.36],
    kedalaman: 1.21,    // hitungan: (8.7 − 3.85) ÷ 4; undakan terakhir memanjang sampai dinding belakang
  },
  anakTangga: {
    // Undakan yang tingginya lebih dari 1 langkah (20 cm) TIDAK diberi kotak
    // di depannya. Di lorong, undakan itu dipotong CEKUNG ke dalam:
    // tepi depan di lorong cuma 10 cm, lalu ada lantai cekung, lalu naik
    // lagi 10 cm ke lantai undakan (lihat foto lorong).
    tinggi: 0.12,         // tinggi 1 langkah (diukur 10 cm pakai HP, di foto ±12–15 cm)
    kedalaman: 0.30,      // dalam lantai cekung (perkiraan dari foto)
    lebarCekungan: 0.85,  // lebar cekungan di lorong (perkiraan dari foto)
  },
  lorong: {
    lebar: 1.1,         // celah antar kelompok meja (diukur 1.08–1.47)
  },
  pintu: {
    lebar: 2.15,
    tinggi: 2.55,
  },



  // ---------- Nuha ----------
  mejaPutih: {
    panjang: 2.8,
    kedalaman: 0.6,
    tinggi: 0.75,
    tebalDaun: 0.04,
    jumlahKursi: 3,     // kursi per meja
    perBaris: 2,        // meja per baris (kiri & kanan lorong)
    tinggiPanel: 0.5,   // panel putih di depan (dari bawah daun ke bawah)
    tebalPanel: 0.03,
    tebalRangka: 0.04,  // besi kotak rangka meja
  },
  mejaCokelat: {
    panjang: 1.8,
    kedalaman: 0.6,
    tinggi: 0.75,
    tebalDaun: 0.04,
    tebalRangka: 0.04,
  },
  mejaDosen: {
    panjang: 1.8,           // perkiraan dari foto (dibanding papan tulis 4.13 m)
    kedalaman: 0.7,
    tinggi: 0.78,
    tebalDaun: 0.06,        // tebal daun meja = tebal kaki lengkung
    radiusLengkung: 0.25,   // lengkungan atas ujung kanan (daun → sisi turun)
    kakiMelebar: 0.10,      // sisi lengkung makin keluar saat turun ke lantai
    panjangTelapak: 0.42,   // telapak di lantai, melengkung balik ke bawah meja
    lebarLemari: 0.45,      // lemari putih di ujung kiri
    // meja tambahan putih di belakang kiri (bentuk L, ke arah dinding papan):
    // rak terbuka (tempat amplifier) + lemari laci, menghadap ke dalam L
    tambahan: { lebar: 0.5, kedalaman: 0.85, tinggi: 0.68, panjangRak: 0.45 },
  },


  // ---------- Della ----------
  kursi: {
    tinggiDudukan: 0.45,
    lebar: 0.45,
    kedalaman: 0.45,
    tinggiSandaran: 0.45,  // dari dudukan ke atas
    jarak: 0.55,           // jarak antarkursi, tengah ke tengah (diukur)
    diameterPipa: 0.025,
  },

  // ---------- Embun ----------
  tv: {
    // Dari foto depan: tinggi TV hampir sama dengan papan tulis (1.1 m) dan
    // tepi bawahnya sejajar. Angka 2.45 m dari pengukuran kemungkinan tinggi
    // puncak TV dari lantai, bukan lebar TV.
    lebar: 2.05,            // ±92 inci, 16:9
    tinggi: 1.15,
    tebal: 0.06,
    tinggiTengahLayar: 1.535, // bawah TV 0.96 (diukur) + setengah tinggi layar
  },
  standTV: {
    lebarAlas: 0.95,        // alas hitam beroda (kiri → kanan)
    kedalamanAlas: 0.6,     // alas (depan → belakang)
    tebalAlas: 0.04,
    tinggiRoda: 0.07,       // dari lantai ke bawah alas
    jarakTiang: 0.6,        // jarak antar 2 tiang tegak (tengah ke tengah)
    tebalTiang: 0.05,       // tiang besi kotak
    tinggiRak: 0.55,        // tinggi permukaan rak dari lantai
    lebarRak: 0.7,
    kedalamanRak: 0.35,
  },
  papanTulis: {
    lebar: 4.13,            // lebar total 2 lembar kaca (diukur)
    tinggi: 1.1,            // diukur
    tinggiDariLantai: 0.88, // tepi bawah kaca dari lantai (diukur)
    jumlahPanel: 2,         // kaca terdiri dari 2 lembar, ada sambungan di tengah
    tebalKaca: 0.008,
    jarakDinding: 0.015,    // celah antara kaca & dinding (baut penyangga)
    kedalamanTatakan: 0.06, // tatakan spidol di bawah kaca
  },
};