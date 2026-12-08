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
// Interaksi: klik TV untuk menampilkan slide presentasi.
//   klik 1x  → TV menyala, slide 1
//   klik lagi → slide berikutnya
//   setelah slide terakhir → TV mati
// Slide diambil dari public/slides/ (ekspor PPT ke PNG, lihat SLIDE_TV di bawah).
//
// TODO:
//   [x] Ukuran asli → shared/ukuran.js (tv & standTV)
//   [x] Stand sesuai foto: 2 tiang, rak, kaki rak miring, roda
//   [x] TV menampilkan slide presentasi
// ============================================================

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial, WARNA } from '../shared/materials.js';
import { box } from '../shared/helpers.js';

// ------------------------------------------------------------
// Daftar slide yang ditampilkan di TV, urut.
// Cara membuat: ekspor slide jadi gambar (PowerPoint → File → Export → JPEG),
// lalu ganti nama jadi slide1.jpg, slide2.jpg, ... dan taruh di public/slides/.
// Sekarang berisi slide 1–5 dari pengumuman Final Project (CG_FP_Announcement).
// Path ditulis TANPA "/" di depan supaya jalan juga di GitHub Pages.
// ------------------------------------------------------------
const JUMLAH_SLIDE = 5;
export const SLIDE_TV = Array.from(
  { length: JUMLAH_SLIDE },
  (_, i) => `slides/slide${i + 1}.jpg`
);

// Tekstur slide dimuat sekali saja lalu dipakai bersama oleh kedua TV.
const loaderSlide = new THREE.TextureLoader();
const cacheSlide = new Map();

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

  // ---- Interaksi: klik untuk menampilkan slide ----
  // slideAktif = -1 artinya TV mati.
  // Slide dipasang sebagai emissiveMap: layar "memancarkan" gambar slide,
  // jadi tetap terang walaupun lampu kelas dimatikan.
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
    layarMat.needsUpdate = true;   // wajib setelah mengganti map
  }

  tv.userData.onClick = () => {
    const berikut = slideAktif + 1;
    tampilkanSlide(berikut < SLIDE_TV.length ? berikut : -1);
  };
  tv.userData.tampilkanSlide = tampilkanSlide;

  return tv;
}
