// ============================================================
// 📺 TV.JS — PEMILIK: EMBUN
// ------------------------------------------------------------
// Membuat SATU TV di atas stand beroda. Bisa dinyalakan dengan klik.
// Di kelas ada 2 TV yang sama persis → susunKelas.js memanggil buatTV() 2x.
//
// Titik pusat: tengah bawah alas stand, di lantai.
// Arah: layar menghadap +Z (ke mahasiswa).
//
// Bentuk stand (dari foto IMG_3864 & IMG_3874), dilihat dari samping:
//
//        ┃▌ ← TV (di depan tiang)
//        ┃▌
//        ┃▌
//        ┃  ← tiang tegak (2 buah, besi kotak), di sisi belakang alas
//        ┣━━━━━┓ ← rak (+ lengan samping yang dibaut ke tiang)
//        ┃     ╲
//        ┃      ╲ ← kaki rak: dari ujung depan rak, miring sedikit ke depan
//   ═════┻═══════╧═ ← alas hitam
//    o          o ← roda
//
// TODO:
//   🔴 [ ] Ukuran asli → shared/ukuran.js (tv & standTV)
//   🟠 [x] Stand sesuai foto: 2 tiang, rak, kaki rak miring, roda
//   🟡 [ ] Saat menyala, putar video: public/video/tv.mp4 (contoh di bawah)
// ============================================================

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial, WARNA } from '../shared/materials.js';
import { box } from '../shared/helpers.js';

export function buatTV() {
  const tv = new THREE.Group();
  const { lebar, tinggi, tebal, tinggiTengahLayar: yLayar } = UKURAN.tv;
  const S = UKURAN.standTV;

  // ---- Material ----
  const besiHitam = buatMaterial({ warna: WARNA.hitam, roughness: 0.55, metalness: 0.4 });
  const bingkaiMat = buatMaterial({ warna: 0x111113, roughness: 0.4, metalness: 0.3 });
  const rodaMat = buatMaterial({ warna: 0x0a0a0a, roughness: 0.9 });
  // Layar: hitam mengkilap (roughness rendah → lampu plafon memantul seperti di foto).
  // emissive disiapkan dari sekarang supaya nanti tinggal diisi video (P3).
  const layarMat = buatMaterial({ warna: 0x050507, roughness: 0.08, metalness: 0.2 });
  layarMat.emissive = new THREE.Color(0x000000);

  // ---- Posisi-posisi penting (semua dihitung dari ukuran.js) ----
  const yAtasAlas = S.tinggiRoda + S.tebalAlas;                 // permukaan atas alas
  const zTiang = -S.kedalamanAlas / 2 + S.tebalTiang / 2 + 0.05; // tiang di sisi belakang alas
  const zDepanAlas = S.kedalamanAlas / 2 - 0.05;                 // ujung bawah kaki rak
  const yAtasTiang = yLayar + tinggi / 2 - 0.15;                 // tiang berhenti sedikit di bawah atas TV
  const zTV = zTiang + S.tebalTiang / 2 + 0.03 + tebal / 2;     // TV menempel di depan tiang (+3 cm bracket)

  // ================= 1. ALAS + RODA =================
  tv.add(box(S.lebarAlas, S.tebalAlas, S.kedalamanAlas, besiHitam,
    0, S.tinggiRoda + S.tebalAlas / 2, 0));

  const rRoda = S.tinggiRoda / 2;
  const geoRoda = new THREE.CylinderGeometry(rRoda, rRoda, 0.025, 16);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const roda = new THREE.Mesh(geoRoda, rodaMat);
      roda.rotation.z = Math.PI / 2;   // tabung direbahkan → jadi roda
      roda.position.set(
        sx * (S.lebarAlas / 2 - 0.06),
        rRoda,
        sz * (S.kedalamanAlas / 2 - 0.06),
      );
      roda.castShadow = true;
      tv.add(roda);
    }
  }

  // ================= 2. TIANG =================
  const tinggiTiang = yAtasTiang - yAtasAlas;
  for (const sx of [-1, 1]) {
    tv.add(box(S.tebalTiang, tinggiTiang, S.tebalTiang, besiHitam,
      sx * S.jarakTiang / 2, yAtasAlas + tinggiTiang / 2, zTiang));
  }

  // ================= 3. RAK + LENGAN + KAKI RAK =================
  const zDepanRak = zTiang + S.kedalamanRak;
  const xKaki = S.lebarRak / 2 - 0.03;            // kaki di kedua ujung rak

  // papan rak + bibir depan
  tv.add(box(S.lebarRak, 0.02, S.kedalamanRak, besiHitam,
    0, S.tinggiRak, zTiang + S.kedalamanRak / 2));
  tv.add(box(S.lebarRak, 0.04, 0.015, besiHitam,
    0, S.tinggiRak + 0.02, zDepanRak));

  for (const sx of [-1, 1]) {
    const x = sx * xKaki;

    // lengan samping di bawah rak: dibaut ke tiang, memanjang ke depan rak
    tv.add(box(0.02, 0.05, S.kedalamanRak, besiHitam,
      x, S.tinggiRak - 0.035, zTiang + S.kedalamanRak / 2));

    // kaki rak: dari ujung depan rak turun ke alas, sedikit miring ke depan
    const zAtas = zDepanRak - 0.04;
    const yAtas = S.tinggiRak - 0.01;
    const dz = zDepanAlas - zAtas;                // seberapa jauh maju ke depan
    const dy = yAtas - yAtasAlas;                 // seberapa jauh turun
    const panjang = Math.hypot(dz, dy);           // Pythagoras → panjang kaki
    const kaki = box(0.02, panjang, 0.05, besiHitam,   // besi pipih
      x, yAtasAlas + dy / 2, zAtas + dz / 2);     // posisi = titik tengah kaki
    kaki.rotation.x = -Math.atan2(dz, dy);        // ujung atas ke belakang, ujung bawah ke depan
    tv.add(kaki);
  }

  // ================= 4. TV =================
  tv.add(box(lebar, tinggi, tebal, bingkaiMat, 0, yLayar, zTV));   // badan + bingkai tipis
  const bingkai = 0.012;                                           // bingkai TV ±1 cm (tipis)
  const layar = box(lebar - 2 * bingkai, tinggi - 2 * bingkai, 0.004, layarMat,
    0, yLayar, zTV + tebal / 2 + 0.002);
  layar.name = 'layarTV';
  tv.add(layar);

  // simpan referensi supaya fitur lain (video, saklar) bisa mengakses layar
  tv.userData.layar = layar;

  // ---- Interaksi: klik untuk menyalakan / mematikan ----
  let nyala = false;
  tv.userData.onClick = () => {
    nyala = !nyala;
    layarMat.emissive.set(nyala ? 0x3a6ea5 : 0x000000);
  };

  return tv;
}

/* ------------------------------------------------------------
   CONTOH memutar video saat TV menyala (🟡 P3):

   const video = document.createElement('video');
   video.src = '/video/tv.mp4';
   video.loop = true;
   video.muted = true;
   const teksturVideo = new THREE.VideoTexture(video);   // dibuat SEKALI saja

   // di dalam onClick:
   if (nyala) { video.play(); layarMat.emissiveMap = teksturVideo; layarMat.emissive.set(0xffffff); }
   else       { video.pause(); layarMat.emissive.set(0x000000); }
   layarMat.needsUpdate = true;
------------------------------------------------------------ */