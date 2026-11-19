// ============================================================
// 💺 KURSIORANYE.JS — PEMILIK: DELLA
// ------------------------------------------------------------
// Membuat SATU kursi oranye (kursi dosen).
//
// Titik pusat: tengah bawah kursi, di lantai.
// Arah: kursi menghadap -Z, sandaran di sisi +Z (diputar di tataLetak).
//
// TODO:
//   🟠 [ ] Ukuran & bentuk sesuai foto (sandaran tangan, bentuk kaki)
//   🟠 [ ] Material oranye agak mengkilap (plastik/kulit sintetis)
// ============================================================

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial, WARNA } from '../shared/materials.js';
import { box, pipa } from '../shared/helpers.js';

export function buatKursiOranye() {
  const kursi = new THREE.Group();
  const { tinggiDudukan, tinggiSandaran } = UKURAN.kursi;
  const lebar = 0.55, kedalaman = 0.5;

  const oranye = buatMaterial({ warna: WARNA.oranye, roughness: 0.5 });
  const hitam = buatMaterial({ warna: WARNA.hitam, metalness: 0.4, roughness: 0.5 });

  kursi.add(box(lebar, 0.08, kedalaman, oranye, 0, tinggiDudukan, 0));
  kursi.add(box(lebar, tinggiSandaran + 0.1, 0.06, oranye, 0, tinggiDudukan + (tinggiSandaran + 0.1) / 2, kedalaman / 2));

  const tKaki = tinggiDudukan - 0.04;
  for (const x of [-lebar / 2 + 0.05, lebar / 2 - 0.05]) {
    for (const z of [-kedalaman / 2 + 0.05, kedalaman / 2 - 0.05]) {
      kursi.add(pipa(0.015, tKaki, hitam, x, tKaki / 2, z));
    }
  }

  return kursi;
}
