// ============================================================
// 🪑 MEJACOKELAT.JS — PEMILIK: NUHA
// ------------------------------------------------------------
// Membuat SATU meja cokelat (meja dengan stopkontak di atasnya).
//
// Titik pusat: tengah bawah meja, di lantai.
// Arah: orang duduk di sisi +Z.
//
// TODO:
//   🟠 [ ] Ukuran asli → shared/ukuran.js (mejaCokelat)
//   🟠 [ ] Kaki besi sesuai bentuk di foto
//   ⚪ [ ] Stopkontak di atas meja (sudah ada contoh kotak kecil, rapikan)
// ============================================================

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial, WARNA } from '../shared/materials.js';
import { box, pipa } from '../shared/helpers.js';

export function buatMejaCokelat() {
  const meja = new THREE.Group();
  const { panjang, kedalaman, tinggi, tebalDaun } = UKURAN.mejaCokelat;

  const kayu = buatMaterial({ warna: 0x6e4630, roughness: 0.6 });
  const besi = buatMaterial({ warna: WARNA.hitam, metalness: 0.5, roughness: 0.5 });
  const plastik = buatMaterial({ warna: WARNA.putih, roughness: 0.5 });

  meja.add(box(panjang, tebalDaun, kedalaman, kayu, 0, tinggi - tebalDaun / 2, 0));

  const tinggiKaki = tinggi - tebalDaun;
  for (const x of [-panjang / 2 + 0.06, panjang / 2 - 0.06]) {
    for (const z of [-kedalaman / 2 + 0.06, kedalaman / 2 - 0.06]) {
      meja.add(pipa(0.02, tinggiKaki, besi, x, tinggiKaki / 2, z));
    }
  }

  // stopkontak (contoh: 2 buah)
  for (const x of [-0.4, 0.4]) {
    meja.add(box(0.15, 0.05, 0.08, plastik, x, tinggi + 0.025, -kedalaman / 2 + 0.08));
  }

  return meja;
}
