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
    lebar: 14.44,       // kiri → kanan. Diukur: depan 14.08, belakang 14.80 (ruangan agak
                        // melebar ke belakang). Di kode ruangan masih kotak → pakai rata-rata.
    panjang: 9.85,      // depan → belakang, dinding ke dinding (ukur ulang 9 Des)
    tinggiPlafon: 3.05, // plafon TERTINGGI (dipakai untuk tinggi dinding). Plafon bertingkat → lihat "plafon".
    tebalDinding: 0.1,
  },

  // Plafon BERTINGKAT (dari foto: tiap tingkat tepinya melengkung + lampu LED di tepinya).
  // Tinggi diukur dari LANTAI DEPAN (y = 0):
  //   depan  : 2.80 (perkiraan; beda antar tingkat ±12 cm. 2.57 = puncak panel kayu depan)
  //   tengah : 0.17 + 2.75 = 2.92 (di atas undakan 1) ≈ 0.34 + 2.58 = 2.92 (di atas undakan 2)
  //   belakang: 1.03 + 2.02 = 3.05 (di atas undakan 4)
  plafon: {
    tingkat: [
      { sampaiZ: 3.85, tinggi: 2.80 },   // di atas lantai depan
      { sampaiZ: 6.23, tinggi: 2.92 },   // di atas undakan 1–2
      { sampaiZ: 9.85, tinggi: 3.05 },   // di atas undakan 3–4 sampai dinding belakang
    ],
    lengkung: 0.6,      // tepi tiap tingkat melengkung: di tengah ruangan maju 0.6 m ke depan
    warnaLED: 0xffbd73, // LED kuning hangat, sama dengan LED panel dinding samping
  },

  jendela: {
    lebar: 2.6,         // 1 kelompok = 3 kaca berjejer (diukur)
    tinggi: 0.55,       // tinggi kaca (diukur)
    jarakKelompok: 0.77,// panel putih di antara 2 kelompok dalam 1 bagian dinding (diukur)
    // tepi bawah jendela, diukur dari LANTAI PALING BELAKANG (bukan lantai depan).
    // Perkiraan dari foto: kusen bawah ±setinggi pinggang.
    tinggiDariLantaiBelakang: 1.0,
    jumlah: 4,
  },

  // Dinding belakang (diukur): tiang ujung 60 | bagian jendela | tiang jam 60 | bagian jendela | tiang ujung 60
  dindingBelakang: {
    lebarTiang: 0.6,          // lebar tiang ujung & tiang jam
    dalamTiangTengah: 0.6,    // tiang jam menonjol 60 cm dari dinding
    dalamTiangKiri: 0.38,     // tiang ujung kiri (dilihat menghadap jendela) menonjol 38 cm
    dalamTiangKanan: 0.20,    // tiang ujung kanan (dilihat menghadap jendela) menonjol 20 cm
  },

  areaDepan: {
    kedalaman: 3.85,    // lantai paling bawah (diukur), termasuk baris meja paling depan
    // acuan baris meja paling depan: meja ±2.70 dari dinding papan (diukur),
    // meja diletakkan 0.10 di belakang acuan ini (lihat susunKelas.js)
    tepiBarisDepan: 2.60,
  },
  undakan: {
    jumlah: 4,          // 4 undakan + 1 baris meja di lantai paling bawah = 5 baris
    // Tinggi tiap undakan, dari depan ke belakang (diukur 9 Des):
    // undakan 1: 17, undakan 2: 17, undakan 3: 29 (2 langkah), undakan 4: 40 (3 langkah).
    tinggi: [0.17, 0.17, 0.29, 0.40],
    // Kedalaman tiap undakan, tepi depan → tepi depan berikutnya (diukur 9 Des).
    // Undakan 3 terukur 94 dari lantai cekung → + 27 cekungan = 121.
    // Total 3.85 + 4.82 = 8.67 (cocok dgn ukuran lama "8.7 ujung ke ujung").
    // Undakan 4 tetap memanjang sampai dinding belakang (lantai jalan ±1.18 m).
    kedalaman: [1.18, 1.20, 1.21, 1.23],
  },
  anakTangga: {
    // Undakan yang tingginya lebih dari 1 langkah (20 cm) TIDAK diberi kotak
    // di depannya. Di lorong, undakan itu dipotong CEKUNG ke dalam:
    // naik 1 langkah (15 cm), lalu ada lantai cekung, lalu naik lagi
    // ke lantai undakan (lihat foto lorong).
    tinggi: 0.15,         // tinggi 1 langkah di lorong (diukur); langkah terakhir = sisanya
    kedalaman: 0.27,      // dalam tiap lantai cekung, depan → belakang (diukur, A = B = C = 27)
    lebarCekungan: 0.96,  // lebar anak tangga di lorong, kiri → kanan (diukur)
  },
  lorong: {
    lebar: 1.2,         // celah antar kelompok meja (diukur 1.08–1.47, makin lebar ke belakang)
  },
  pintu: {
    lebar: 2.78,        // lebar total, kaca samping kiri → kaca samping kanan (diukur)
    lebarBukaan: 2.0,   // di antara dua kusen oranye (diukur)
    tinggi: 2.56,       // 2.26 pintu oranye (diukur) + ±0.30 kaca di atasnya (perkiraan, cek ulang)
    // Dinding depan diukur per bagian: 294 | 80 98 102 114 114 118 118 76 | 129+111+54 = 294.
    // 294 = pintu 278 + 16 ke pojok. Dinding di ANTARA kedua pintu = 8.20 m.
    jarakAntarPintu: 8.20,
  },

  // Dinding depan di antara kedua pintu (diukur): pilar 0.80 | kayu 6.64 | pilar 0.76
  dindingDepan: {
    tinggiKayu: 2.57,       // panel kayu & pilar sampai 2.57 (diukur), di atasnya dinding krem
    lebarPilarKiri: 0.80,   // pilar krem ber-LED di samping pintu kiri
    lebarPilarKanan: 0.76,  // pilar krem ber-LED di samping pintu kanan
    panelKayu: [0.98, 1.02, 1.14, 1.14, 1.18, 1.18], // lebar tiap panel kayu (diukur), total 6.64
  },



  // ---------- Nuha ----------
  mejaPutih: {
    // Satu meja = beberapa MODUL yang disambung (diukur):
    //   modul 1.8 m untuk 3 kursi, modul 1.2 m untuk 2 kursi (0.6 m per kursi)
    modul: { 3: 1.8, 2: 1.2 },
    panjang: 1.8,       // panjang 1 modul standar
    kedalaman: 0.46,    // diukur
    tinggi: 0.74,       // permukaan tulis (perkiraan). Tinggi total 0.84 (diukur)
                        // = 0.74 + bilah kayu stopkontak 0.10 di depannya
    tinggiBilah: 0.10,
    tebalDaun: 0.04,
    jumlahKursi: 3,     // kursi per modul standar
    perBaris: 2,        // meja per baris (kiri & kanan lorong)
    tinggiPanel: 0.6,   // panel putih di depan (diukur)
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
    panjang: 1.7,           // perkiraan dari foto depan (dibanding papan tulis 4.13 m)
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
    tinggiDudukan: 0.45,   // diukur
    lebar: 0.40,           // diukur
    kedalaman: 0.40,       // diukur
    tinggiSandaran: 0.41,  // dari dudukan ke atas: puncak sandaran 0.86 dari lantai (diukur) − 0.45
    jarak: 0.60,           // tengah ke tengah = 1 tempat duduk di modul meja (1.8 m ÷ 3)
    diameterPipa: 0.025,
  },

  // ---------- Embun ----------
  tv: {
    lebar: 2.23,            // layar (diukur 9 Des)
    tinggi: 1.26,           // layar (diukur 9 Des)
    tebal: 0.06,
    tinggiTengahLayar: 1.59, // bawah TV 0.96 (diukur) + setengah tinggi layar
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