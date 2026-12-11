// TV on a rolling stand. Click to show the presentation slides one by one;
// after the last slide the TV turns off.

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial, WARNA } from '../shared/materials.js';
import { box } from '../shared/helpers.js';

// Slide images in public/slides/
const JUMLAH_SLIDE = 5;
export const SLIDE_TV = Array.from(
  { length: JUMLAH_SLIDE },
  (_, i) => `slides/slide${i + 1}.jpg`
);

const loaderSlide = new THREE.TextureLoader();
const cacheSlide = new Map();

// Load a slide texture
function teksturSlide(path) {
  if (!cacheSlide.has(path)) {
    const tex = loaderSlide.load(
      path,
      undefined,
      undefined,
      () => console.warn(`[tv] slide tidak ditemukan: ${path}`)
    );
    tex.colorSpace = THREE.SRGBColorSpace;
    cacheSlide.set(path, tex);
  }
  return cacheSlide.get(path);
}

// The slide is used as an emissive map so the screen stays bright in the dark
export function buatTV() {
  const tv = new THREE.Group();
  const { lebar, tinggi, tebal, tinggiTengahLayar: yLayar } = UKURAN.tv;
  const S = UKURAN.standTV;

  const besiHitam = buatMaterial({ warna: WARNA.hitam, roughness: 0.55, metalness: 0.4 });
  const bingkaiMat = buatMaterial({ warna: 0x111113, roughness: 0.4, metalness: 0.3 });
  const rodaMat = buatMaterial({ warna: 0x0a0a0a, roughness: 0.9 });
  const layarMat = buatMaterial({ warna: 0x050507, roughness: 0.08, metalness: 0.2 });
  layarMat.emissive = new THREE.Color(0x000000);

  const yAtasAlas = S.tinggiRoda + S.tebalAlas;
  const zTiang = -S.kedalamanAlas / 2 + S.tebalTiang / 2 + 0.05;
  const zDepanAlas = S.kedalamanAlas / 2 - 0.05;
  const yAtasTiang = yLayar + tinggi / 2 - 0.15;
  const zTV = zTiang + S.tebalTiang / 2 + 0.03 + tebal / 2;

  tv.add(box(S.lebarAlas, S.tebalAlas, S.kedalamanAlas, besiHitam,
    0, S.tinggiRoda + S.tebalAlas / 2, 0));

  const rRoda = S.tinggiRoda / 2;
  const geoRoda = new THREE.CylinderGeometry(rRoda, rRoda, 0.025, 16);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const roda = new THREE.Mesh(geoRoda, rodaMat);
      roda.rotation.z = Math.PI / 2;
      roda.position.set(
        sx * (S.lebarAlas / 2 - 0.06),
        rRoda,
        sz * (S.kedalamanAlas / 2 - 0.06),
      );
      roda.castShadow = true;
      tv.add(roda);
    }
  }

  const tinggiTiang = yAtasTiang - yAtasAlas;
  for (const sx of [-1, 1]) {
    tv.add(box(S.tebalTiang, tinggiTiang, S.tebalTiang, besiHitam,
      sx * S.jarakTiang / 2, yAtasAlas + tinggiTiang / 2, zTiang));
  }

  const zDepanRak = zTiang + S.kedalamanRak;
  const xKaki = S.lebarRak / 2 - 0.03;

  tv.add(box(S.lebarRak, 0.02, S.kedalamanRak, besiHitam,
    0, S.tinggiRak, zTiang + S.kedalamanRak / 2));
  tv.add(box(S.lebarRak, 0.04, 0.015, besiHitam,
    0, S.tinggiRak + 0.02, zDepanRak));

  for (const sx of [-1, 1]) {
    const x = sx * xKaki;

    tv.add(box(0.02, 0.05, S.kedalamanRak, besiHitam,
      x, S.tinggiRak - 0.035, zTiang + S.kedalamanRak / 2));

    const zAtas = zDepanRak - 0.04;
    const yAtas = S.tinggiRak - 0.01;
    const dz = zDepanAlas - zAtas;
    const dy = yAtas - yAtasAlas;
    const panjang = Math.hypot(dz, dy);
    const kaki = box(0.02, panjang, 0.05, besiHitam,
      x, yAtasAlas + dy / 2, zAtas + dz / 2);
    kaki.rotation.x = -Math.atan2(dz, dy);
    tv.add(kaki);
  }

  tv.add(box(lebar, tinggi, tebal, bingkaiMat, 0, yLayar, zTV));
  const bingkai = 0.012;
  const layar = box(lebar - 2 * bingkai, tinggi - 2 * bingkai, 0.004, layarMat,
    0, yLayar, zTV + tebal / 2 + 0.002);
  layar.name = 'layarTV';
  tv.add(layar);

  tv.userData.layar = layar;

  let slideAktif = -1;

  function tampilkanSlide(i) {
    slideAktif = i;
    if (i < 0) {
      layarMat.emissiveMap = null;
      layarMat.emissive.set(0x000000);
    } else {
      layarMat.emissiveMap = teksturSlide(SLIDE_TV[i]);
      layarMat.emissive.set(0xffffff);
    }
    layarMat.needsUpdate = true;
  }

  tv.userData.onClick = () => {
    const berikut = slideAktif + 1;
    tampilkanSlide(berikut < SLIDE_TV.length ? berikut : -1);
  };
  tv.userData.tampilkanSlide = tampilkanSlide;

  return tv;
}