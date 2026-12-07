// ============================================================
// 🪑 MEJADOSEN.JS — PEMILIK: NUHA
// ------------------------------------------------------------
// Membuat SATU meja dosen berbentuk LENGKUNG (putih mengkilap).
//
// Titik pusat: tengah bawah meja, di lantai.
// Arah: sisi lengkung/panel depan menghadap +Z (ke mahasiswa),
//       dosen duduk di sisi -Z (belakang meja terbuka).
//
// Cara kerja bentuk lengkung (dilihat dari ATAS):
//
//        belakang (-Z, terbuka)
//     ┌──────────────────────┐
//     │                      │
//     │                      │
//     ╰──────────────────────╯   ← 2 sudut depan dibulatkan (radiusSudut)
//        depan (+Z, mahasiswa)
//
//   1. Gambar bentuk 2D dengan THREE.Shape (garis lurus + quadraticCurveTo)
//   2. "Tarik ke atas" dengan THREE.ExtrudeGeometry  → jadi benda 3D
//   3. Putar geometri 90° supaya tarikannya naik ke sumbu Y (bukan Z)
//
//   Dua benda yang dibuat dengan cara itu:
//     • daun meja  → bentuk penuh, tipis (tebalDaun)
//     • badan meja → bentuk "U" tipis (panel kiri + panel depan lengkung + panel kanan)
//
// Ukuran & kelengkungan → shared/ukuran.js (mejaDosen: radiusSudut, jarakLantai, ...)
//
// TODO:
//   🔴 [x] Ukuran dari ukuran.js
//   🟠 [x] Bentuk lengkung pakai THREE.Shape + ExtrudeGeometry
//   🟠 [x] Material putih mengkilap
//   🟠 [ ] Cocokkan radiusSudut / jarak lantai dengan foto asli (ubah angka di ukuran.js)
// ============================================================

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { bahanPutih, bahanKayu } from './komponenMeja.js';
import { box } from '../shared/helpers.js';
// Shape bekerja di bidang (x, y), sedangkan kita menggambar denah (x, z).
// Setelah diputar -90° di sumbu X, titik (x, y) jadi (x, z = -y). Jadi y = -z.
const titik = (shape, fn, x, z, cx, cz) =>
  fn === 'm' ? shape.moveTo(x, -z)
  : fn === 'l' ? shape.lineTo(x, -z)
  : shape.quadraticCurveTo(cx, -cz, x, -z);

/** Denah daun meja: persegi panjang dengan 2 sudut depan (+Z) membulat. */
function denahDaun(w, d, r) {
  const xl = -w / 2, xr = w / 2, zb = -d / 2, zf = d / 2;
  const s = new THREE.Shape();
  titik(s, 'm', xl, zb);
  titik(s, 'l', xl, zf - r);
  titik(s, 'q', xl + r, zf, xl, zf);        // sudut kiri depan (lengkung)
  titik(s, 'l', xr - r, zf);
  titik(s, 'q', xr, zf - r, xr, zf);        // sudut kanan depan (lengkung)
  titik(s, 'l', xr, zb);
  s.closePath();
  return s;
}

/** Denah badan meja: pita tipis "U" mengikuti tepi kiri–depan–kanan (belakang terbuka). */
function denahBadan(w, d, r, t) {
  const xl = -w / 2, xr = w / 2, zb = -d / 2, zf = d / 2;
  const r2 = Math.max(r, t + 0.02);          // radius luar
  const r3 = Math.max(r2 - t, 0.02);         // radius dalam
  const s = new THREE.Shape();
  // sisi luar: kiri belakang → kiri depan → depan → kanan depan → kanan belakang
  titik(s, 'm', xl, zb);
  titik(s, 'l', xl, zf - r2);
  titik(s, 'q', xl + r2, zf, xl, zf);
  titik(s, 'l', xr - r2, zf);
  titik(s, 'q', xr, zf - r2, xr, zf);
  titik(s, 'l', xr, zb);
  // sisi dalam (jalan balik): kanan belakang → kanan depan → depan → kiri depan → kiri belakang
  titik(s, 'l', xr - t, zb);
  titik(s, 'l', xr - t, zf - t - r3);
  titik(s, 'q', xr - t - r3, zf - t, xr - t, zf - t);
  titik(s, 'l', xl + t + r3, zf - t);
  titik(s, 'q', xl + t, zf - t - r3, xl + t, zf - t);
  titik(s, 'l', xl + t, zb);
  s.closePath();
  return s;
}

/** Tarik bentuk 2D ke atas setinggi `tinggi`, mulai dari y = 0 (kaki di lantai bentuk). */
function tarikKeAtas(shape, tinggi, material) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: tinggi,
    bevelEnabled: false,
    curveSegments: 20,        // makin besar makin halus lengkungannya
  });
  geo.rotateX(-Math.PI / 2);  // tarikan Z → naik ke Y
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function buatMejaDosen() {
  const meja = new THREE.Group();
  const {
    panjang, kedalaman, tinggi,
    tebalDaun = 0.04, radiusSudut = 0.3, jarakLantai = 0.06, tebalPanel = 0.03,
  } = UKURAN.mejaDosen;

  const putih = bahanPutih(0.3);          // putih mengkilap
  const inset = 0.03;                     // badan sedikit masuk dari tepi daun (daun menjorok)

  // ---- daun meja ----
  const daun = tarikKeAtas(denahDaun(panjang, kedalaman, radiusSudut), tebalDaun, putih);
  daun.position.y = tinggi - tebalDaun;
  meja.add(daun);

  // ---- badan meja (panel kiri, depan lengkung, kanan) ----
  const tinggiBadan = tinggi - tebalDaun - jarakLantai;
  const badan = tarikKeAtas(
    denahBadan(panjang - inset * 2, kedalaman - inset, radiusSudut - inset, tebalPanel),
    tinggiBadan,
    putih,
  );
  badan.position.set(0, jarakLantai, -inset / 2);   // geser supaya sisi belakang tetap rata dengan daun
  meja.add(badan);

  const panelKayu = bahanKayu(
    panjang,
    kedalaman
  );

  meja.add(
    box(
      panjang - radiusSudut * 2 - 0.10,
      tinggi * 0.57,
      0.016,
      panelKayu,
      0,
      tinggi * 0.49,
      kedalaman / 2 - 0.022
    )
  );

  meja.userData.bisaDisorot = true;
  return meja;
}
