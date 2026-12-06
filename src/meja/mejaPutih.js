// ============================================================
// 🪑 MEJAPUTIH.JS — PEMILIK: NUHA
// ------------------------------------------------------------
// Membuat SATU meja panjang putih (meja mahasiswa di area undakan).
// Diperbanyak per baris di tataLetak/susunKelas.js (Nayla).
//
// Titik pusat: tengah bawah meja, di lantai.
// Arah: panel putih ada di sisi DEPAN (-Z, menghadap papan tulis),
//       mahasiswa duduk di sisi +Z.
//
// Isi:
//   • daun meja kayu (tekstur kayu.jpg)
//   • panel putih di depan, menggantung (ada CELAH di bawahnya)
//   • rangka besi kotak: 2 kaki-U + palang penyambung (komponenMeja.js)
//
// Ukuran → shared/ukuran.js (mejaPutih).
//
// TODO:
//   🔴 [x] Ukuran dari ukuran.js
//   🔴 [x] Tekstur kayu daun meja + panel putih
//   🟠 [x] Rangka besi + celah di bawah panel putih
//   🟠 [ ] Cocokkan bentuk rangka dengan foto asli (kalau beda, ubah buatRangkaMeja)
// ============================================================

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { box } from '../shared/helpers.js';
import { bahanKayu, bahanPutih, bahanBesi, buatRangkaMeja } from './komponenMeja.js';

export function buatMejaPutih() {
  const meja = new THREE.Group();
  const {
    panjang, kedalaman, tinggi, tebalDaun,
    tinggiPanel = 0.5, tebalPanel = 0.03, tebalRangka = 0.04,
  } = UKURAN.mejaPutih;

  const kayu = bahanKayu(panjang, kedalaman);
  const putih = bahanPutih();
  const besi = bahanBesi();

  // daun meja
  meja.add(box(panjang, tebalDaun, kedalaman, kayu, 0, tinggi - tebalDaun / 2, 0));

  // panel putih di depan (-Z): menggantung dari bawah daun → ada celah ke lantai
  meja.add(box(panjang - 0.1, tinggiPanel, tebalPanel, putih,
    0, tinggi - tebalDaun - tinggiPanel / 2, -kedalaman / 2 + tebalPanel / 2 + 0.01));

  // rangka besi
  meja.add(buatRangkaMeja({ panjang, kedalaman, tinggi, tebalDaun, tebal: tebalRangka, material: besi }));

  // supaya klik.js menyorot meja ini saat mouse di atasnya (flag boolean → ikut ter-copy saat clone)
  meja.userData.bisaDisorot = true;
  return meja;
}
