// ============================================================
// 📺 TV.JS — PEMILIK: EMBUN
// ------------------------------------------------------------
// Membuat SATU TV di atas stand beroda. Bisa dinyalakan dengan klik.
//
// Titik pusat: tengah bawah stand, di lantai.
// Arah: layar menghadap +Z (ke mahasiswa).
//
// TODO:
//   🔴 [ ] Ukuran asli → shared/ukuran.js (tv)
//   🟠 [ ] Stand sesuai foto: rak, roda, tiang ganda?
//   🟡 [ ] Saat menyala, putar video: public/video/tv.mp4 (contoh di bawah)
// ============================================================

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial, WARNA } from '../shared/materials.js';
import { box, pipa } from '../shared/helpers.js';

export function buatTV() {
  const tv = new THREE.Group();
  const { lebar, tinggi, tebal, tinggiTengahLayar: yLayar } = UKURAN.tv;

  const hitam = buatMaterial({ warna: WARNA.hitam, roughness: 0.5 });
  const besi = buatMaterial({ warna: WARNA.besi, metalness: 0.6, roughness: 0.4 });
  const layarMat = buatMaterial({ warna: 0x0b0b0d, roughness: 0.25 });
  layarMat.emissive = new THREE.Color(0x000000);

  // stand
  tv.add(box(0.7, 0.05, 0.55, hitam, 0, 0.07, 0));                 // alas
  for (const x of [-0.3, 0.3]) for (const z of [-0.22, 0.22]) {
    tv.add(pipa(0.035, 0.05, hitam, x, 0.025, z));                 // roda (sementara tabung)
  }
  tv.add(pipa(0.04, yLayar, besi, 0, yLayar / 2 + 0.05, -0.05));   // tiang

  // TV
  tv.add(box(lebar, tinggi, tebal, hitam, 0, yLayar, 0));                          // bingkai
  const layar = box(lebar - 0.04, tinggi - 0.04, 0.005, layarMat, 0, yLayar, tebal / 2 + 0.003);
  tv.add(layar);

  // ---- Interaksi: klik untuk menyalakan / mematikan ----
  let nyala = false;
  tv.userData.onClick = () => {
    nyala = !nyala;
    layarMat.emissive.set(nyala ? 0x3a6ea5 : 0x000000);
  };

  return tv;
}

/* ------------------------------------------------------------
   CONTOH memutar video saat TV menyala:

   const video = document.createElement('video');
   video.src = '/video/tv.mp4';
   video.loop = true;
   video.muted = true;
   const teksturVideo = new THREE.VideoTexture(video);

   // di dalam onClick:
   if (nyala) { video.play(); layarMat.emissiveMap = teksturVideo; layarMat.emissive.set(0xffffff); }
   else       { video.pause(); layarMat.emissive.set(0x000000); }
   layarMat.needsUpdate = true;
------------------------------------------------------------ */
