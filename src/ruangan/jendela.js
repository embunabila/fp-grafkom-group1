// ============================================================
// 🟫 JENDELA.JS — PEMILIK: NAYLA
// ------------------------------------------------------------
// Membuat SATU jendela. Diperbanyak & ditaruh di tataLetak/susunKelas.js
//
// Titik pusat: tengah bawah jendela (di ambang bawah).
// Arah: bagian dalam jendela menghadap +Z (diputar di tataLetak).
//
// TODO:
//   🟠 [ ] Sesuaikan bentuk bingkai dengan foto (jumlah kaca, tirai/gorden?)
//   🟠 [ ] Kaca agak transparan & sedikit mengkilap
// ============================================================

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial, WARNA } from '../shared/materials.js';
import { box } from '../shared/helpers.js';

export function buatJendela() {
  const jendela = new THREE.Group();
  const { lebar, tinggi } = UKURAN.jendela;
  const bingkai = buatMaterial({ warna: WARNA.putih });
  const kaca = buatMaterial({ warna: 0xbfd8e6, roughness: 0.1 });
  kaca.transparent = true;
  kaca.opacity = 0.35;

  const tb = 0.05; // tebal bingkai
  jendela.add(box(lebar, tinggi, 0.01, kaca, 0, tinggi / 2, 0));
  jendela.add(box(lebar, tb, 0.06, bingkai, 0, 0, 0));          // bawah
  jendela.add(box(lebar, tb, 0.06, bingkai, 0, tinggi, 0));     // atas
  jendela.add(box(tb, tinggi, 0.06, bingkai, -lebar / 2, tinggi / 2, 0));
  jendela.add(box(tb, tinggi, 0.06, bingkai, lebar / 2, tinggi / 2, 0));
  jendela.add(box(tb, tinggi, 0.06, bingkai, 0, tinggi / 2, 0)); // tengah

  for (const m of jendela.children) m.castShadow = false;
  return jendela;
}
