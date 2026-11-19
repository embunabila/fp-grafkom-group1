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
// TODO:
//   🔴 [ ] Sesuaikan ukuran di shared/ukuran.js (mejaPutih)
//   🔴 [ ] Tekstur kayu daun meja → public/textures/meja/kayu.jpg
//   🟠 [ ] Rangka/kaki besi seperti di foto (sekarang 4 pipa lurus)
//   🟠 [ ] Celah di bawah panel putih
// ============================================================

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial, WARNA } from '../shared/materials.js';
import { box, pipa } from '../shared/helpers.js';

export function buatMejaPutih() {
  const meja = new THREE.Group();
  const { panjang, kedalaman, tinggi, tebalDaun } = UKURAN.mejaPutih;

  const kayu = buatMaterial({ warna: WARNA.kayu, roughness: 0.6 });
  const putih = buatMaterial({ warna: WARNA.putih, roughness: 0.7 });
  const besi = buatMaterial({ warna: WARNA.besi, metalness: 0.6, roughness: 0.4 });

  // daun meja
  meja.add(box(panjang, tebalDaun, kedalaman, kayu, 0, tinggi - tebalDaun / 2, 0));

  // panel putih di depan
  const tinggiPanel = 0.5;
  meja.add(box(panjang - 0.1, tinggiPanel, 0.03, putih,
    0, tinggi - tebalDaun - tinggiPanel / 2, -kedalaman / 2 + 0.03));

  // 4 kaki besi
  const tinggiKaki = tinggi - tebalDaun;
  for (const x of [-panjang / 2 + 0.08, panjang / 2 - 0.08]) {
    for (const z of [-kedalaman / 2 + 0.08, kedalaman / 2 - 0.08]) {
      meja.add(pipa(0.02, tinggiKaki, besi, x, tinggiKaki / 2, z));
    }
  }

  return meja;
}
