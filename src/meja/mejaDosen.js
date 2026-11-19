// ============================================================
// 🪑 MEJADOSEN.JS — PEMILIK: NUHA
// ------------------------------------------------------------
// Membuat SATU meja dosen.
// Sekarang masih VERSI KOTAK. Target akhirnya bentuk LENGKUNG seperti foto.
//
// Titik pusat: tengah bawah meja, di lantai.
// Arah: panel depan menghadap +Z (ke mahasiswa), dosen duduk di sisi -Z.
//
// TODO:
//   🔴 [ ] Ukuran asli → shared/ukuran.js (mejaDosen)
//   🟠 [ ] Bentuk lengkung pakai THREE.Shape + ExtrudeGeometry (contoh di bawah)
//   🟠 [ ] Tekstur/material putih mengkilap seperti foto
// ============================================================

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial, WARNA } from '../shared/materials.js';
import { box } from '../shared/helpers.js';

export function buatMejaDosen() {
  const meja = new THREE.Group();
  const { panjang, kedalaman, tinggi } = UKURAN.mejaDosen;
  const putih = buatMaterial({ warna: WARNA.putih, roughness: 0.4 });

  meja.add(box(panjang, 0.04, kedalaman, putih, 0, tinggi - 0.02, 0));                     // daun meja
  meja.add(box(panjang, tinggi - 0.04, 0.03, putih, 0, (tinggi - 0.04) / 2, kedalaman / 2 - 0.015)); // panel depan
  meja.add(box(0.03, tinggi - 0.04, kedalaman, putih, -panjang / 2 + 0.015, (tinggi - 0.04) / 2, 0)); // sisi kiri
  meja.add(box(0.03, tinggi - 0.04, kedalaman, putih, panjang / 2 - 0.015, (tinggi - 0.04) / 2, 0));  // sisi kanan

  return meja;
}

/* ------------------------------------------------------------
   CONTOH bentuk lengkung (untuk dicoba nanti):

   const bentuk = new THREE.Shape();
   bentuk.moveTo(0, 0);
   bentuk.lineTo(1.2, 0);
   bentuk.quadraticCurveTo(1.6, 0, 1.6, 0.4);   // ← bagian melengkung
   bentuk.lineTo(1.6, 0.78);
   bentuk.lineTo(0, 0.78);

   const geo = new THREE.ExtrudeGeometry(bentuk, { depth: 0.7, bevelEnabled: false });
   const sisi = new THREE.Mesh(geo, putih);
   meja.add(sisi);
------------------------------------------------------------ */
