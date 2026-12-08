// ============================================================
// MEJADOSEN.JS — PEMILIK: NUHA
// ------------------------------------------------------------
// Membuat SATU meja dosen, sesuai foto:
//
//   dilihat dari depan (dari kursi mahasiswa):
//
//    ┌────────┬──────────────────────────╮
//    │ lemari │    panel depan cokelat    ╲   ← ujung kanan: daun meja
//    │ putih  │                            │     melengkung turun ke lantai
//    │        │                            │     (bentuk "S")
//    └────────┴───────────────────────────╰─
//
//   + meja tambahan putih di belakang kiri (bentuk L, ke arah dinding papan)
//
// Titik pusat: tengah bawah meja, di lantai.
// Arah: panel depan menghadap +Z (ke mahasiswa), dosen duduk di sisi -Z.
//
// Cara membuat bagian lengkung:
//   1. Gambar profil daun + kaki lengkung sebagai bentuk 2D (THREE.Shape)
//      di bidang X–Y, seperti dilihat dari depan. Pakai lineTo dan
//      quadraticCurveTo untuk bagian lengkungnya.
//   2. Tarik bentuk itu ke belakang sedalam meja (ExtrudeGeometry, sumbu Z).
//
// Ukuran → shared/ukuran.js (mejaDosen)
// ============================================================

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { bahanPutih, bahanKayu } from './komponenMeja.js';
import { box } from '../shared/helpers.js';

/**
 * Profil daun meja + kaki lengkung di ujung kanan (dilihat dari depan).
 * Bentuknya pita setebal t: sisi luar digambar dulu, lalu sisi dalam
 * digambar balik supaya jadi satu bentuk tertutup.
 */
function profilDaunLengkung(W, H, t, r) {
  const kiri = -W / 2;
  const kanan = W / 2;
  const xMulai = kanan - r;          // titik awal lengkungan di daun meja
  const xKaki = kanan - 0.07;        // kaki sedikit masuk ke dalam saat turun
  const xTelapak = kanan + 0.06;     // ujung bawah melebar jadi telapak

  const s = new THREE.Shape();
  // sisi luar (atas → kanan → bawah)
  s.moveTo(kiri, H);
  s.lineTo(xMulai, H);
  s.quadraticCurveTo(kanan, H, kanan, H - r);       // lengkung atas
  s.lineTo(xKaki, 0.14);                             // kaki turun, agak miring ke dalam
  s.quadraticCurveTo(xKaki - 0.01, 0, xTelapak, 0);  // melebar jadi telapak di lantai
  // sisi dalam (jalan balik, setebal t)
  s.lineTo(xKaki - t - 0.02, 0);
  s.quadraticCurveTo(xKaki - t, 0.02, xKaki - t, 0.14);
  s.lineTo(kanan - t, H - r);
  s.quadraticCurveTo(kanan - t, H - t, xMulai, H - t);
  s.lineTo(kiri, H - t);
  s.closePath();
  return s;
}

export function buatMejaDosen() {
  const meja = new THREE.Group();
  const {
    panjang: W, kedalaman: D, tinggi: H,
    tebalDaun: t = 0.05, radiusLengkung: r = 0.28, lebarLemari = 0.45,
    tambahan = { lebar: 0.5, kedalaman: 0.85, tinggi: 0.66 },
  } = UKURAN.mejaDosen;

  const putih = bahanPutih(0.3);              // putih mengkilap
  const kayu = bahanKayu(W, H, true);         // panel depan cokelat

  // ---- 1. Daun meja + kaki lengkung (satu bentuk) ----
  const geo = new THREE.ExtrudeGeometry(profilDaunLengkung(W, H, t, r), {
    depth: D,
    bevelEnabled: false,
    curveSegments: 24,                        // makin besar makin halus lengkungnya
  });
  geo.translate(0, 0, -D / 2);                // tarikan 0..D → dipusatkan di z = 0
  const daun = new THREE.Mesh(geo, putih);
  daun.castShadow = true;
  daun.receiveShadow = true;
  meja.add(daun);

  // ---- 2. Lemari putih di ujung kiri ----
  const tinggiLemari = H - t;
  meja.add(box(lebarLemari, tinggiLemari, D, putih,
    -W / 2 + lebarLemari / 2, tinggiLemari / 2, 0));

  // ---- 3. Panel depan cokelat (antara lemari dan kaki lengkung) ----
  const xPanelKiri = -W / 2 + lebarLemari;
  const xPanelKanan = W / 2 - 0.12;
  const yPanelBawah = 0.16;
  const yPanelAtas = H - t;
  meja.add(box(
    xPanelKanan - xPanelKiri, yPanelAtas - yPanelBawah, 0.02, kayu,
    (xPanelKiri + xPanelKanan) / 2, (yPanelBawah + yPanelAtas) / 2,
    D / 2 - 0.06,                             // sedikit masuk dari tepi depan daun
  ));

  // ---- 4. Meja tambahan di belakang kiri (bentuk L) ----
  meja.add(box(tambahan.lebar, tambahan.tinggi, tambahan.kedalaman, putih,
    -W / 2 + tambahan.lebar / 2, tambahan.tinggi / 2,
    -D / 2 - tambahan.kedalaman / 2));

  meja.userData.bisaDisorot = true;
  return meja;
}
