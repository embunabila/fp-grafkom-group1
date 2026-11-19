// ============================================================
// 💺 KURSIBESI.JS — PEMILIK: DELLA
// ------------------------------------------------------------
// Membuat SATU kursi mahasiswa (jok cokelat tua, rangka besi).
// Diperbanyak di tataLetak/susunKelas.js (Nayla).
//
// Titik pusat: tengah bawah kursi, di lantai.
// Arah: kursi menghadap -Z (ke papan tulis), sandaran di sisi +Z.
//
// TODO:
//   🔴 [ ] Ukuran asli → shared/ukuran.js (kursi)
//   🔴 [ ] Tekstur jok → public/textures/kursi/jok.jpg
//   🟠 [ ] Sandaran agak miring ke belakang (rotation.x)
//   🟠 [ ] Rangka besi melengkung seperti foto
//   🟡 [ ] Kursi bisa digeser saat diklik (lihat aktifkanGeserKursi di bawah)
// ============================================================

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial, WARNA } from '../shared/materials.js';
import { box, pipa } from '../shared/helpers.js';

export function buatKursiBesi() {
  const kursi = new THREE.Group();
  const { tinggiDudukan, lebar, kedalaman, tinggiSandaran, diameterPipa } = UKURAN.kursi;

  const jok = buatMaterial({ warna: WARNA.jok, roughness: 0.7 });
  const besi = buatMaterial({ warna: WARNA.besi, metalness: 0.6, roughness: 0.4 });
  const r = diameterPipa / 2;

  // dudukan
  kursi.add(box(lebar, 0.05, kedalaman, jok, 0, tinggiDudukan, 0));

  // sandaran (di sisi +Z)
  kursi.add(box(lebar, tinggiSandaran, 0.04, jok, 0, tinggiDudukan + tinggiSandaran / 2 + 0.03, kedalaman / 2));

  // 4 kaki
  const tKaki = tinggiDudukan - 0.025;
  for (const x of [-lebar / 2 + 0.04, lebar / 2 - 0.04]) {
    for (const z of [-kedalaman / 2 + 0.04, kedalaman / 2 - 0.04]) {
      kursi.add(pipa(r, tKaki, besi, x, tKaki / 2, z));
    }
  }

  return kursi;
}

/**
 * Pasang interaksi geser ke SATU kursi.
 * Dipanggil oleh tataLetak SETELAH clone (karena onClick hilang saat clone).
 *
 * Sekarang: klik → kursi mundur sedikit, klik lagi → kembali.
 */
export function aktifkanGeserKursi(kursi) {
  const zAwal = kursi.position.z;
  let digeser = false;
  kursi.userData.onClick = () => {
    digeser = !digeser;
    kursi.position.z = digeser ? zAwal + 0.25 : zAwal;
  };
}
