// ============================================================
// 📺 PAPANTULIS.JS — PEMILIK: EMBUN
// ------------------------------------------------------------
// Membuat SATU papan tulis kaca.
//
// Titik pusat: tengah bawah papan, di LANTAI (papan "melayang" setinggi
//              tinggiDariLantai karena menempel di dinding).
// Arah: permukaan papan menghadap +Z.
//
// TODO:
//   🔴 [ ] Ukuran asli → shared/ukuran.js (papanTulis)
//   🟠 [ ] Kaca agak mengkilap + pantulan
//   ⚪ [ ] Tempat spidol di bawah papan
// ============================================================

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial, WARNA } from '../shared/materials.js';
import { box } from '../shared/helpers.js';

export function buatPapanTulis() {
  const papan = new THREE.Group();
  const { lebar, tinggi, tinggiDariLantai: y0 } = UKURAN.papanTulis;

  const kaca = buatMaterial({ warna: 0xe8f4ef, roughness: 0.15 });
  const bingkai = buatMaterial({ warna: WARNA.besi, metalness: 0.6, roughness: 0.4 });

  const yTengah = y0 + tinggi / 2;
  papan.add(box(lebar, tinggi, 0.02, kaca, 0, yTengah, 0));
  papan.add(box(lebar + 0.06, 0.03, 0.04, bingkai, 0, y0, 0));            // bawah
  papan.add(box(lebar + 0.06, 0.03, 0.04, bingkai, 0, y0 + tinggi, 0));   // atas
  papan.add(box(0.03, tinggi, 0.04, bingkai, -lebar / 2 - 0.015, yTengah, 0));
  papan.add(box(0.03, tinggi, 0.04, bingkai, lebar / 2 + 0.015, yTengah, 0));

  return papan;
}
