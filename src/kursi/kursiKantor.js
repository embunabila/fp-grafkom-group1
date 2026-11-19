// ============================================================
// 💺 KURSIKANTOR.JS — PEMILIK: DELLA   (⚪ OPSIONAL / KALAU SEMPAT)
// ------------------------------------------------------------
// Membuat SATU kursi kantor hitam beroda.
//
// Titik pusat: tengah bawah kursi, di lantai.
// Arah: menghadap -Z, sandaran di sisi +Z.
//
// TODO:
//   ⚪ [ ] Kaki bintang 5 cabang + roda
//   ⚪ [ ] Sandaran tangan
// ============================================================

import * as THREE from 'three';
import { buatMaterial, WARNA } from '../shared/materials.js';
import { box, pipa } from '../shared/helpers.js';

export function buatKursiKantor() {
  const kursi = new THREE.Group();
  const hitam = buatMaterial({ warna: WARNA.hitam, roughness: 0.6 });
  const besi = buatMaterial({ warna: WARNA.besi, metalness: 0.7, roughness: 0.3 });

  kursi.add(box(0.5, 0.08, 0.5, hitam, 0, 0.48, 0));               // dudukan
  kursi.add(box(0.48, 0.6, 0.06, hitam, 0, 0.85, 0.24));           // sandaran
  kursi.add(pipa(0.03, 0.4, besi, 0, 0.24, 0));                    // tiang tengah
  kursi.add(box(0.6, 0.04, 0.6, hitam, 0, 0.04, 0));               // kaki (sementara kotak)

  return kursi;
}
