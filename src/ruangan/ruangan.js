// ============================================================
// 🟫 RUANGAN.JS — PEMILIK: NAYLA
// ------------------------------------------------------------
// Isi: lantai, area depan, undakan (lantai bertingkat), 4 dinding, plafon.
//
// TODO (urut dari prioritas):
//   🔴 [ ] Ganti angka di shared/ukuran.js dengan hasil ukur asli
//   🔴 [ ] Tekstur lantai vinyl kayu  → public/textures/ruangan/lantai.jpg
//   🔴 [ ] Tekstur dinding bergaris   → public/textures/ruangan/dinding.jpg
//   🟠 [ ] Lubang jendela & pintu di dinding (atau cukup tempel jendela di depan dinding)
//   🟠 [ ] Tepi undakan (list/nosing) seperti di foto
//   ⚪ [ ] Panel kayu bagian bawah dinding, pilar
// ============================================================

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial, WARNA } from '../shared/materials.js';
import { box } from '../shared/helpers.js';

export function buatRuangan() {
  const ruangan = new THREE.Group();
  const { lebar, panjang, tinggiPlafon, tebalDinding: t } = UKURAN.ruangan;
  const { jumlah, tinggi, kedalaman } = UKURAN.undakan;
  const awalUndakan = UKURAN.areaDepan.kedalaman;

  const lantai = buatMaterial({ warna: WARNA.lantai, roughness: 0.6 });
  // CONTOH pakai tekstur (aktifkan kalau gambarnya sudah ada):
  // import { muatTekstur } from '../shared/materials.js';
  // lantai.color.set(0xffffff);
  // lantai.map = muatTekstur('/textures/ruangan/lantai.jpg', 6, 8);

  const dinding = buatMaterial({ warna: WARNA.dinding, roughness: 0.9 });
  const plafon = buatMaterial({ warna: WARNA.plafon, roughness: 1 });

  // ---- Lantai datar seluruh ruangan ----
  ruangan.add(box(lebar, 0.05, panjang, lantai, lebar / 2, -0.025, panjang / 2));

  // ---- Undakan: makin ke belakang makin tinggi ----
  for (let i = 0; i < jumlah; i++) {
    const zAwal = awalUndakan + i * kedalaman;
    // undakan terakhir dipanjangkan sampai dinding belakang
    const dalam = i === jumlah - 1 ? panjang - zAwal : kedalaman;
    const tinggiUndakan = (i + 1) * tinggi;
    ruangan.add(box(lebar, tinggiUndakan, dalam, lantai, lebar / 2, tinggiUndakan / 2, zAwal + dalam / 2));
  }

  // ---- Dinding & plafon ----
  // castShadow = false supaya dinding & plafon tidak menghalangi cahaya dari luar
  const tembok = [
    box(lebar, tinggiPlafon, t, dinding, lebar / 2, tinggiPlafon / 2, -t / 2),            // depan (papan tulis)
    box(lebar, tinggiPlafon, t, dinding, lebar / 2, tinggiPlafon / 2, panjang + t / 2),   // belakang
    box(t, tinggiPlafon, panjang, dinding, -t / 2, tinggiPlafon / 2, panjang / 2),        // kiri
    box(t, tinggiPlafon, panjang, dinding, lebar + t / 2, tinggiPlafon / 2, panjang / 2), // kanan
    box(lebar, t, panjang, plafon, lebar / 2, tinggiPlafon + t / 2, panjang / 2),         // plafon
  ];
  for (const w of tembok) {
    w.castShadow = false;
    ruangan.add(w);
  }

  return ruangan;
}

/**
 * Posisi lantai untuk baris undakan ke-i (dipakai di tataLetak).
 *   y     = tinggi permukaan undakan itu
 *   zAwal = batas depan undakan itu
 */
export function posisiBaris(i) {
  return {
    y: (i + 1) * UKURAN.undakan.tinggi,
    zAwal: UKURAN.areaDepan.kedalaman + i * UKURAN.undakan.kedalaman,
  };
}
