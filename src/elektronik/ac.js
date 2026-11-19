// ============================================================
// 📺 AC.JS — PEMILIK: EMBUN   (⚪ OPSIONAL / KALAU SEMPAT)
// ------------------------------------------------------------
// Membuat SATU AC dinding.
//
// ⚠️ PENGECUALIAN titik pusat: AC menempel di dinding,
//    jadi titik pusatnya di BELAKANG-BAWAH AC (yang menempel ke dinding).
// Arah: muka AC menghadap +Z.
// ============================================================

import * as THREE from 'three';
import { buatMaterial, WARNA } from '../shared/materials.js';
import { box } from '../shared/helpers.js';

export function buatAC() {
  const ac = new THREE.Group();
  const putih = buatMaterial({ warna: WARNA.putih, roughness: 0.6 });
  const abu = buatMaterial({ warna: 0xb8b8b8, roughness: 0.6 });

  ac.add(box(0.9, 0.3, 0.22, putih, 0, 0.15, 0.11));
  ac.add(box(0.8, 0.03, 0.02, abu, 0, 0.04, 0.22));   // kisi-kisi angin

  return ac;
}
