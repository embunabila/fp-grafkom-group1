// Shared parts for all desks: materials, metal frame and power socket.

import * as THREE from 'three';
import { buatMaterial, muatTekstur, WARNA } from '../shared/materials.js';
import { box } from '../shared/helpers.js';

// Wood material using the real desk photo texture
export function bahanKayu(panjang = 1, kedalaman = 1, gelap = false) {
  const mat = buatMaterial({ warna: 0xffffff, roughness: 0.55 });
  mat.map = muatTekstur(
    'textures/ruangan/meja-foto.jpg',
    Math.max(1, panjang / 1.2),
    Math.max(1, kedalaman / 0.6),
  );
  mat.map.anisotropy = 8;
  return mat;
}

// Glossy white material
export function bahanPutih(roughness = 0.35) {
  const mat = buatMaterial({ warna: 0xffffff, roughness });
  mat.map = muatTekstur('textures/meja/putih.jpg', 1, 1);
  mat.map.anisotropy = 8;
  return mat;
}

// Metal material
export function bahanBesi(warna = WARNA.besi) {
  return buatMaterial({ warna, metalness: 0.6, roughness: 0.4 });
}

// Square tube frame (legs + top frame) under a desk top
export function buatRangkaMeja({ panjang, kedalaman, tinggi, tebalDaun, tebal = 0.04, material }) {
  const rangka = new THREE.Group();
  const tinggiKaki = tinggi - tebalDaun;
  const inset = 0.07;
  const xKaki = panjang / 2 - inset;
  const zDepan = -kedalaman / 2 + inset;
  const zBelakang = kedalaman / 2 - inset;
  const dalamU = zBelakang - zDepan + tebal;

  for (const sx of [-1, 1]) {
    const x = sx * xKaki;
    rangka.add(box(tebal, tinggiKaki, tebal, material, x, tinggiKaki / 2, zDepan));
    rangka.add(box(tebal, tinggiKaki, tebal, material, x, tinggiKaki / 2, zBelakang));
    rangka.add(box(tebal, 0.03, dalamU, material, x, 0.015, 0));
    rangka.add(box(tebal, 0.03, dalamU, material, x, tinggiKaki - 0.015, 0));
  }

  rangka.add(box(xKaki * 2, 0.03, 0.03, material, 0, tinggiKaki - 0.05, zBelakang));
  return rangka;
}

// Power socket module (two outlets)
export function buatStopkontak() {
  const modul = new THREE.Group();
  const putih = buatMaterial({ warna: WARNA.putih, roughness: 0.5 });
  const gelap = buatMaterial({ warna: 0x111111, roughness: 0.8 });

  modul.add(box(0.2, 0.03, 0.09, putih, 0, 0.015, 0));
  for (const sx of [-1, 1]) {
    const x = sx * 0.055;
    modul.add(box(0.06, 0.004, 0.05, gelap, x, 0.031, 0));
    for (const px of [-0.012, 0.012]) {
      const pin = box(0.006, 0.006, 0.014, putih, x + px, 0.033, 0);
      pin.castShadow = false;
      modul.add(pin);
    }
  }
  return modul;
}