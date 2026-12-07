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
    lebar: 17,          // kiri → kanan
    panjang: 13,        // depan (papan tulis) → belakang
    tinggiPlafon: 3.4,
    tebalDinding: 0.1,
  },
  areaDepan: {
    kedalaman: 3.5,     // lantai datar di depan sebelum undakan pertama
  },
  undakan: {
    jumlah: 6,          // jumlah baris undakan
    tinggi: 0.18,       // tinggi satu undakan
    kedalaman: 1.3,     // dalam satu undakan (depan → belakang)
  },
  lorong: {
    lebar: 1.2,         // lorong tengah di antara 2 meja
  },
  pintu: {
    lebar: 2.15,
    tinggi: 2.55,
  },

  jendela: {
    lebar: 4.2,
    tinggi: 0.82,
    tinggiDariLantai: 1.93,
    jumlah: 3,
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
    panjang: 2.0,
    kedalaman: 0.7,
    tinggi: 0.78,
    tebalDaun: 0.04,
    radiusSudut: 0.3,   // kelengkungan sudut depan (sisi mahasiswa)
    jarakLantai: 0.06,  // celah panel dengan lantai
    tebalPanel: 0.03,
  },


  // ---------- Della ----------
  kursi: {
    tinggiDudukan: 0.45,
    lebar: 0.45,
    kedalaman: 0.45,
    tinggiSandaran: 0.45,  // dari dudukan ke atas
    jarak: 0.85,           // jarak antarkursi di satu meja
    diameterPipa: 0.025,
  },

  // ---------- Embun ----------
  tv: {
    lebar: 1.92,            // perkiraan TV ±86 inci
    tinggi: 1.1,
    tebal: 0.06,
    tinggiTengahLayar: 1.5, // tinggi tengah layar dari lantai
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
    lebar: 5.4,             // lebar total (2 lembar kaca) — perkiraan dari foto IMG_3847
    tinggi: 1.0,
    tinggiDariLantai: 0.95, // tepi bawah kaca dari lantai (sejajar bawah TV)
    jumlahPanel: 2,         // kaca terdiri dari 2 lembar, ada sambungan di tengah
    tebalKaca: 0.008,
    jarakDinding: 0.015,    // celah antara kaca & dinding (baut penyangga)
    kedalamanTatakan: 0.06, // tatakan spidol di bawah kaca
  },
};