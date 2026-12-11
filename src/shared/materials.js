// Material and texture helpers, plus the shared color palette.

import * as THREE from 'three';

// MeshStandardMaterial with color, roughness and metalness
export function buatMaterial({ warna = 0xffffff, roughness = 0.8, metalness = 0 } = {}) {
  return new THREE.MeshStandardMaterial({ color: warna, roughness, metalness });
}

const loader = new THREE.TextureLoader();

// Load a repeating texture (sRGB) from the public folder
export function muatTekstur(path, ulangX = 1, ulangY = 1) {
  const tex = loader.load(path);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(ulangX, ulangY);
  return tex;
}

// Shared colors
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