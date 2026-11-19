// ============================================================
// 🟫 PINTU.JS — PEMILIK: NAYLA
// ------------------------------------------------------------
// Membuat SATU pintu oranye yang bisa dibuka/ditutup dengan klik.
//
// Titik pusat: ENGSEL pintu (pojok bawah sisi kiri), di lantai.
// Arah: muka pintu menghadap +Z (diputar di tataLetak).
//
// TODO:
//   🟠 [ ] Gagang pintu, kaca kecil di pintu (kalau ada di foto)
//   🟡 [ ] Animasi buka pelan-pelan (sekarang langsung terbuka)
// ============================================================

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial, WARNA } from '../shared/materials.js';
import { box } from '../shared/helpers.js';

export function buatPintu() {
  const pintu = new THREE.Group();      // ← grup luar: diposisikan & diputar oleh tataLetak
  const daun = new THREE.Group();       // ← grup dalam: yang berputar saat dibuka (engsel)
  pintu.add(daun);
  const { lebar, tinggi } = UKURAN.pintu;
  const oranye = buatMaterial({ warna: WARNA.oranye, roughness: 0.5 });
  const besi = buatMaterial({ warna: WARNA.besi, metalness: 0.6, roughness: 0.4 });

  // daun pintu digeser setengah lebar supaya berputar di engselnya
  daun.add(box(lebar, tinggi, 0.04, oranye, lebar / 2, tinggi / 2, 0));
  daun.add(box(0.12, 0.03, 0.05, besi, lebar - 0.12, 1.0, 0.04)); // gagang

  // ---- Interaksi: klik untuk buka / tutup ----
  // (dipanggil oleh interaksi/klik.js milik Nuha)
  let terbuka = false;
  pintu.userData.onClick = () => {
    terbuka = !terbuka;
    daun.rotation.y = terbuka ? -Math.PI / 2.2 : 0;
  };

  return pintu;
}
