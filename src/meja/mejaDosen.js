// ============================================================
// MEJADOSEN.JS — PEMILIK: NUHA
// ------------------------------------------------------------
// Membuat SATU meja dosen, sesuai foto:
//
//   dilihat dari depan (dari kursi mahasiswa):
//
//    ┌────────┬────────────────────────────╮
//    │ lemari │    panel depan cokelat      ╲    ← ujung kanan: daun meja
//    │ putih  │                              ╲     melengkung turun, sisinya
//    │        │                               │    makin keluar ke bawah,
//    └────────┴──────────────══════════════──╯    lalu melengkung balik jadi
//                              telapak di lantai    telapak di bawah meja
//
//   + meja tambahan putih di belakang kiri (bentuk L, ke arah dinding papan):
//     rak terbuka (berisi amplifier) lalu lemari laci, menghadap ke dalam L.
//
// Titik pusat: tengah bawah meja, di lantai.
// Arah: panel depan menghadap +Z (ke mahasiswa), dosen duduk di sisi -Z.
//
// Cara membuat bagian lengkung:
//   1. Gambar profil daun + sisi lengkung + telapak sebagai bentuk 2D
//      (THREE.Shape) di bidang X–Y, seperti dilihat dari depan.
//      Pakai lineTo dan quadraticCurveTo untuk bagian lengkungnya.
//   2. Tarik bentuk itu ke belakang sedalam meja (ExtrudeGeometry, sumbu Z).
//
// Ukuran → shared/ukuran.js (mejaDosen)
// ============================================================

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial } from '../shared/materials.js';
import { bahanPutih, bahanKayu } from './komponenMeja.js';
import { box } from '../shared/helpers.js';

/**
 * Profil daun meja + sisi lengkung + telapak (dilihat dari depan).
 * Bentuknya pita setebal t: sisi luar digambar dulu, lalu sisi dalam
 * digambar balik supaya jadi satu bentuk tertutup.
 *
 *   r  = radius lengkung atas (daun → sisi)
 *   o  = seberapa jauh sisi keluar saat sampai di lantai
 *   L  = panjang telapak di lantai (masuk ke bawah meja)
 */
function profilDaunLengkung(W, H, t, r, o, L) {
  const kiri = -W / 2;
  const kanan = W / 2;
  const rb = 0.12;                 // radius lengkung bawah (sisi → telapak)
  const xBawah = kanan + o;        // sisi luar di dekat lantai
  const xUjungTelapak = xBawah - L;

  const s = new THREE.Shape();
  // ---- sisi luar: daun → lengkung atas → sisi miring keluar → lengkung bawah → telapak
  s.moveTo(kiri, H);
  s.lineTo(kanan - r, H);
  s.quadraticCurveTo(kanan, H, kanan + o * (r / H), H - r);
  s.lineTo(xBawah, rb);
  s.quadraticCurveTo(xBawah, 0, xBawah - rb, 0);
  s.lineTo(xUjungTelapak, 0);
  // ---- ujung telapak, lalu sisi dalam (jalan balik, setebal t)
  s.lineTo(xUjungTelapak, t);
  s.lineTo(xBawah - rb, t);
  s.quadraticCurveTo(xBawah - t, t, xBawah - t, rb);
  s.lineTo(kanan + o * (r / H) - t, H - r);
  s.quadraticCurveTo(kanan - t, H - t, kanan - r, H - t);
  s.lineTo(kiri, H - t);
  s.closePath();
  return s;
}

/**
 * Meja tambahan bentuk L di belakang lemari.
 * Dua bagian berjajar ke arah -Z:
 *   1. rak terbuka (dekat meja utama) berisi amplifier
 *   2. lemari 3 laci
 * Sisi terbuka / muka laci menghadap +X (ke dalam huruf L, ke kursi dosen).
 */
function buatMejaTambahan({ lebar, kedalaman, tinggi, panjangRak }, putih, mukaLaci) {
  const g = new THREE.Group();
  const tebal = 0.025;               // tebal papan lemari
  const alas = 0.05;                 // papan bawah sedikit naik dari lantai
  const panjangLaci = kedalaman - panjangRak;

  // ---- daun atas (satu papan untuk dua bagian) ----
  g.add(box(lebar, tebal, kedalaman, putih, 0, tinggi - tebal / 2, -kedalaman / 2));

  // ---- 1. rak terbuka ----
  const zRak = -panjangRak / 2;
  const tinggiDalam = tinggi - tebal;
  g.add(box(tebal, tinggiDalam, panjangRak, putih,             // dinding luar (-X)
    -lebar / 2 + tebal / 2, tinggiDalam / 2, zRak));
  g.add(box(lebar, alas, panjangRak, putih, 0, alas / 2, zRak)); // alas
  g.add(box(lebar, tebal, panjangRak, putih,                    // rak tengah
    0, tinggiDalam * 0.55, zRak));

  // amplifier di rak bawah
  const besiAmp = buatMaterial({ warna: 0x9a9da3, metalness: 0.7, roughness: 0.35 });
  g.add(box(lebar * 0.8, 0.09, panjangRak * 0.8, besiAmp,
    0, alas + 0.045, zRak));

  // ---- 2. lemari laci ----
  const zLaci = -panjangRak - panjangLaci / 2;
  g.add(box(lebar, tinggiDalam, panjangLaci, putih, 0, tinggiDalam / 2, zLaci));

  // pemisah rak & lemari
  g.add(box(lebar, tinggiDalam, tebal, putih,
    0, tinggiDalam / 2, -panjangRak));

  // tiga muka laci di sisi +X, dengan celah tipis
  const celah = 0.008;
  const tinggiLaci = (tinggiDalam - alas - celah * 4) / 3;
  for (let i = 0; i < 3; i++) {
    const y = alas + celah + tinggiLaci / 2 + i * (tinggiLaci + celah);
    g.add(box(0.012, tinggiLaci, panjangLaci - celah * 2, mukaLaci,
      lebar / 2 + 0.006, y, zLaci));
  }

  return g;
}

export function buatMejaDosen() {
  const meja = new THREE.Group();
  const {
    panjang: W, kedalaman: D, tinggi: H,
    tebalDaun: t = 0.05, radiusLengkung: r = 0.25,
    kakiMelebar: o = 0.10, panjangTelapak: L = 0.42,
    lebarLemari = 0.45,
    tambahan = { lebar: 0.5, kedalaman: 0.85, tinggi: 0.68, panjangRak: 0.45 },
  } = UKURAN.mejaDosen;

  const putih = bahanPutih(0.3);              // putih mengkilap
  const mukaLaci = bahanPutih(0.45);          // muka laci sedikit lebih doff
  mukaLaci.color.set(0xe9e9e6);
  const kayu = bahanKayu(W, H, true);         // panel depan cokelat

  // ---- 1. Daun meja + sisi lengkung + telapak (satu bentuk) ----
  const geo = new THREE.ExtrudeGeometry(profilDaunLengkung(W, H, t, r, o, L), {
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

  // ---- 3. Panel depan cokelat (antara lemari dan sisi lengkung) ----
  // Sudut kanan atasnya ikut melengkung, mengikuti sisi dalam daun.
  const xPanelKiri = -W / 2 + lebarLemari;
  const xSisiDalam = W / 2 + o * (r / H) - t - 0.005;
  const yPanelBawah = 0.16;
  const yPanelAtas = H - t;
  const bentukPanel = new THREE.Shape();
  bentukPanel.moveTo(xPanelKiri, yPanelBawah);
  bentukPanel.lineTo(xSisiDalam, yPanelBawah);
  bentukPanel.lineTo(xSisiDalam, H - r);
  bentukPanel.quadraticCurveTo(W / 2 - t - 0.005, yPanelAtas, W / 2 - r, yPanelAtas);
  bentukPanel.lineTo(xPanelKiri, yPanelAtas);
  bentukPanel.closePath();
  const geoPanel = new THREE.ExtrudeGeometry(bentukPanel, {
    depth: 0.02, bevelEnabled: false, curveSegments: 16,
  });
  geoPanel.translate(0, 0, D / 2 - 0.07);     // sedikit masuk dari tepi depan daun
  const panel = new THREE.Mesh(geoPanel, kayu);
  panel.castShadow = true;
  panel.receiveShadow = true;
  meja.add(panel);

  // ---- 4. Meja tambahan di belakang kiri (bentuk L) ----
  const tambahanL = buatMejaTambahan(tambahan, putih, mukaLaci);
  tambahanL.position.set(-W / 2 + tambahan.lebar / 2, 0, -D / 2);
  meja.add(tambahanL);

  meja.userData.bisaDisorot = true;
  return meja;
}