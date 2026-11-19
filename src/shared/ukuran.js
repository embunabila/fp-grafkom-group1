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
    lebar: 10,          // kiri → kanan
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
    lebar: 0.9,
    tinggi: 2.1,
  },
  jendela: {
    lebar: 1.6,
    tinggi: 1.4,
    tinggiDariLantai: 1.0,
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
  },
  mejaCokelat: {
    panjang: 1.8,
    kedalaman: 0.6,
    tinggi: 0.75,
    tebalDaun: 0.04,
  },
  mejaDosen: {
    panjang: 2.0,
    kedalaman: 0.7,
    tinggi: 0.78,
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
    lebar: 1.45,
    tinggi: 0.85,
    tebal: 0.06,
    tinggiTengahLayar: 1.6, // tinggi tengah layar dari lantai
  },
  papanTulis: {
    lebar: 2.4,
    tinggi: 1.2,
    tinggiDariLantai: 0.9,
  },
};
