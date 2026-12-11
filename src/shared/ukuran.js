export const UKURAN = {
  ruangan: {
    lebar: 14.44,
    panjang: 9.85,
    tinggiPlafon: 3.05,
    tebalDinding: 0.1,
  },

  plafon: {
    tingkat: [
      { sampaiZ: 3.85, tinggi: 2.80 },
      { sampaiZ: 6.23, tinggi: 2.92 },
      { sampaiZ: 9.85, tinggi: 3.05 },
    ],
    lengkung: 0.6,
    warnaLED: 0xffbd73,
  },

  jendela: {
    lebar: 2.6,
    tinggi: 0.55,
    jarakKelompok: 0.77,
    tinggiDariLantaiBelakang: 1.0,
    jumlah: 4,
  },

  dindingBelakang: {
    lebarTiang: 0.6,
    dalamTiangTengah: 0.6,
    dalamTiangKiri: 0.38,
    dalamTiangKanan: 0.20,
  },

  areaDepan: {
    kedalaman: 3.85,
    tepiBarisDepan: 2.60,
  },
  undakan: {
    jumlah: 4,
    tinggi: [0.17, 0.17, 0.29, 0.40],
    kedalaman: [1.18, 1.20, 1.21, 1.23],
  },
  anakTangga: {
    tinggi: 0.15,
    kedalaman: 0.27,
    lebarCekungan: 0.96,
  },
  lorong: {
    lebar: 1.2,
  },
  pintu: {
    lebar: 2.78,
    lebarBukaan: 2.0,
    tinggi: 2.56,
    jarakAntarPintu: 8.20,
  },

  dindingDepan: {
    tinggiKayu: 2.57,
    lebarPilarKiri: 0.80,
    lebarPilarKanan: 0.76,
    panelKayu: [0.98, 1.02, 1.14, 1.14, 1.18, 1.18],
  },

  mejaPutih: {
    modul: { 3: 1.8, 2: 1.2 },
    panjang: 1.8,
    kedalaman: 0.46,
    tinggi: 0.74,
    tinggiBilah: 0.10,
    tebalDaun: 0.04,
    jumlahKursi: 3,
    perBaris: 2,
    tinggiPanel: 0.6,
    tebalPanel: 0.03,
    tebalRangka: 0.04,
  },
  mejaCokelat: {
    panjang: 1.8,
    kedalaman: 0.6,
    tinggi: 0.75,
    tebalDaun: 0.04,
    tebalRangka: 0.04,
  },
  mejaDosen: {
    panjang: 1.7,
    kedalaman: 0.7,
    tinggi: 0.78,
    tebalDaun: 0.06,
    radiusLengkung: 0.25,
    kakiMelebar: 0.10,
    panjangTelapak: 0.42,
    lebarLemari: 0.45,
    tambahan: { lebar: 0.5, kedalaman: 0.85, tinggi: 0.68, panjangRak: 0.45 },
  },

  kursi: {
    tinggiDudukan: 0.45,
    lebar: 0.40,
    kedalaman: 0.40,
    tinggiSandaran: 0.41,
    jarak: 0.60,
    diameterPipa: 0.025,
  },

  tv: {
    lebar: 2.23,
    tinggi: 1.26,
    tebal: 0.06,
    tinggiTengahLayar: 1.59,
  },
  standTV: {
    lebarAlas: 0.95,
    kedalamanAlas: 0.6,
    tebalAlas: 0.04,
    tinggiRoda: 0.07,
    jarakTiang: 0.6,
    tebalTiang: 0.05,
    tinggiRak: 0.55,
    lebarRak: 0.7,
    kedalamanRak: 0.35,
  },
  papanTulis: {
    lebar: 4.13,
    tinggi: 1.1,
    tinggiDariLantai: 0.88,
    jumlahPanel: 2,
    tebalKaca: 0.008,
    jarakDinding: 0.015,
    kedalamanTatakan: 0.06,
  },
};
