// ============================================================
// 🎨 MATERIALS.JS — FUNGSI BANTU MATERIAL & TEKSTUR
// ------------------------------------------------------------
// File BERSAMA. Ubah hanya setelah bilang di grup.
// Semua orang WAJIB pakai fungsi ini supaya tampilan seragam.
// ============================================================

import * as THREE from 'three';

/**
 * Bikin material polos (warna saja).
 * Dipakai di awal, sebelum tekstur siap.
 *
 * contoh: const kayu = buatMaterial({ warna: 0x8b5a3c });
 */
export function buatMaterial({ warna = 0xffffff, roughness = 0.8, metalness = 0 } = {}) {
  return new THREE.MeshStandardMaterial({ color: warna, roughness, metalness });
}

const loader = new THREE.TextureLoader();

/**
 * Muat gambar tekstur dari folder public/textures/...
 *
 * path   : contoh '/textures/meja/kayu.jpg'
 * ulangX : berapa kali gambar diulang ke samping (untuk lantai/dinding yang luas)
 * ulangY : berapa kali gambar diulang ke atas
 *
 * contoh:
 *   const kayu = buatMaterial({ warna: 0xffffff });
 *   kayu.map = muatTekstur('/textures/meja/kayu.jpg');
 */
export function muatTekstur(path, ulangX = 1, ulangY = 1) {
  const tex = loader.load(path);
  tex.colorSpace = THREE.SRGBColorSpace;   // supaya warna foto tidak pucat
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(ulangX, ulangY);
  return tex;
}

// Warna-warna dasar yang dipakai bareng (dari foto kelas)
export const WARNA = {
  putih: 0xf2f2ef,
  kayu: 0x8b5a3c,
  besi: 0x9a9da3,
  hitam: 0x1e1e20,
  jok: 0x3b2a26,
  oranye: 0xd9762b,
  lantai: 0xa88563,
  dinding: 0xe9e4dc,
  plafon: 0xf4f4f2,
};
