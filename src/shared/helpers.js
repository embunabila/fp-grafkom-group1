// ============================================================
// 🧰 HELPERS.JS — FUNGSI BANTU MEMBUAT BENTUK
// ------------------------------------------------------------
// File BERSAMA. Ubah hanya setelah bilang di grup.
// Boleh menambah fungsi baru, tapi JANGAN ubah cara kerja fungsi lama.
// ============================================================

import * as THREE from 'three';

/**
 * Bikin kotak.
 *   l, t, p     = lebar (X), tinggi (Y), panjang/kedalaman (Z)
 *   material    = material dari buatMaterial()
 *   x, y, z     = posisi TENGAH kotak
 *
 * contoh: kursi.add(box(0.45, 0.04, 0.45, jok, 0, 0.45, 0));
 */
export function box(l, t, p, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(l, t, p), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Bikin pipa / tabung tegak (kaki meja, kaki kursi, tiang TV).
 *   r        = jari-jari
 *   tinggi   = tinggi pipa
 *   x, y, z  = posisi TENGAH pipa
 */
export function pipa(r, tinggi, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, tinggi, 16), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
