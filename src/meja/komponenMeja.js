// ============================================================
// 🪑 KOMPONENMEJA.JS — PEMILIK: NUHA
// ------------------------------------------------------------
// Bagian yang dipakai BERSAMA oleh semua file meja (putih, cokelat, dosen):
//   • bahanKayu()     → material kayu ber-tekstur
//   • bahanPutih()    → material putih mengkilap ber-tekstur
//   • buatRangkaMeja()→ rangka besi kotak (2 kaki-U di ujung + palang)
//   • buatStopkontak()→ modul stopkontak (dipakai meja cokelat)
//
// Tekstur ada di public/textures/meja/ (kayu.jpg, kayu-gelap.jpg, putih.jpg).
// Sekarang isinya tekstur buatan (procedural). Kalau sudah punya FOTO ASLI,
// tinggal TIMPA file-nya (nama sama, 1024×1024) — kode tidak perlu diubah.
// ============================================================

import * as THREE from 'three';
import { buatMaterial, muatTekstur, WARNA } from '../shared/materials.js';
import { box } from '../shared/helpers.js';

/**
 * Material kayu ber-tekstur.
 *   panjang, kedalaman = ukuran daun meja (m) → dipakai supaya serat tidak melar
 *   gelap              = true → pakai kayu-gelap.jpg (meja cokelat)
 */
export function bahanKayu(panjang = 1, kedalaman = 1, gelap = false) {
  const mat = buatMaterial({ warna: 0xffffff, roughness: 0.55 });
  // Semua kayu meja pakai foto meja asli IF-105 (sama dgn meja mahasiswa).
  // Gambar 2:1 mewakili ±1.2 m × 0.6 m kayu, serat memanjang.
  // (parameter "gelap" dibiarkan supaya kode lama tidak error)
  mat.map = muatTekstur(
    'textures/ruangan/meja-foto.jpg',
    Math.max(1, panjang / 1.2),
    Math.max(1, kedalaman / 0.6),
  );
  mat.map.anisotropy = 8;   // tetap tajam saat dilihat miring
  return mat;
}

/** Material putih mengkilap (panel meja). */
export function bahanPutih(roughness = 0.35) {
  const mat = buatMaterial({ warna: 0xffffff, roughness });
  mat.map = muatTekstur('textures/meja/putih.jpg', 1, 1);
  mat.map.anisotropy = 8;
  return mat;
}

/** Material besi untuk rangka meja. */
export function bahanBesi(warna = WARNA.besi) {
  return buatMaterial({ warna, metalness: 0.6, roughness: 0.4 });
}

/**
 * Rangka besi kotak untuk meja panjang.
 * Terdiri dari:
 *   - 2 "kaki-U" di kedua ujung (tiang depan + tiang belakang + palang lantai + palang atas)
 *   - 1 palang panjang di belakang yang menyambung kedua ujung
 *
 * Titik pusat: tengah bawah meja (lantai), sama seperti meja.
 * Mengembalikan Group (taruh langsung ke meja).
 */
export function buatRangkaMeja({ panjang, kedalaman, tinggi, tebalDaun, tebal = 0.04, material }) {
  const rangka = new THREE.Group();
  const tinggiKaki = tinggi - tebalDaun;
  const inset = 0.07;                              // jarak kaki dari tepi daun
  const xKaki = panjang / 2 - inset;
  const zDepan = -kedalaman / 2 + inset;
  const zBelakang = kedalaman / 2 - inset;
  const dalamU = zBelakang - zDepan + tebal;       // panjang palang antar tiang depan–belakang

  for (const sx of [-1, 1]) {
    const x = sx * xKaki;
    rangka.add(box(tebal, tinggiKaki, tebal, material, x, tinggiKaki / 2, zDepan));     // tiang depan
    rangka.add(box(tebal, tinggiKaki, tebal, material, x, tinggiKaki / 2, zBelakang));  // tiang belakang
    rangka.add(box(tebal, 0.03, dalamU, material, x, 0.015, 0));                        // palang lantai (kaki)
    rangka.add(box(tebal, 0.03, dalamU, material, x, tinggiKaki - 0.015, 0));           // palang atas (bawah daun)
  }

  // palang panjang yang menyambung kedua ujung (menahan meja supaya kokoh)
  rangka.add(box(xKaki * 2, 0.03, 0.03, material, 0, tinggiKaki - 0.05, zBelakang));
  return rangka;
}

/**
 * Satu modul stopkontak (rumah putih + 2 lubang soket, masing-masing 2 lubang pin).
 * Menghadap ATAS (+Y). Titik pusat: dasar modul.
 */
export function buatStopkontak() {
  const modul = new THREE.Group();
  const putih = buatMaterial({ warna: WARNA.putih, roughness: 0.5 });
  const gelap = buatMaterial({ warna: 0x111111, roughness: 0.8 });

  modul.add(box(0.2, 0.03, 0.09, putih, 0, 0.015, 0));
  for (const sx of [-1, 1]) {
    const x = sx * 0.055;
    modul.add(box(0.06, 0.004, 0.05, gelap, x, 0.031, 0));              // lubang soket
    for (const px of [-0.012, 0.012]) {
      const pin = box(0.006, 0.006, 0.014, putih, x + px, 0.033, 0);    // pin kecil di dalam soket
      pin.castShadow = false;
      modul.add(pin);
    }
  }
  return modul;
}