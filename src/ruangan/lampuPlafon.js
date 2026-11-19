// ============================================================
// 🟫 LAMPUPLAFON.JS — PEMILIK: NAYLA
// ------------------------------------------------------------
// Membuat SATU downlight plafon (bentuk lampu + cahayanya).
// Diperbanyak & ditaruh di tataLetak/susunKelas.js
//
// ⚠️ PENGECUALIAN titik pusat: lampu menempel di plafon,
//    jadi titik pusatnya di PERMUKAAN PLAFON (bukan di lantai).
//
// TODO:
//   🟠 [ ] Atur jumlah & jarak lampu sesuai hasil ukur
//   🟠 [ ] Atur intensity bareng tim di scene gabungan (jangan terlalu terang)
//   🟡 [ ] Bisa dinyalakan/dimatikan dari tombol UI (sudah disiapkan: setNyala)
// ============================================================

import * as THREE from 'three';
import { buatMaterial } from '../shared/materials.js';

export function buatLampuPlafon() {
  const lampu = new THREE.Group();

  // bentuk lampu: piringan putih yang "menyala"
  const kap = buatMaterial({ warna: 0xffffff, roughness: 0.3 });
  kap.emissive = new THREE.Color(0xfff6e0);
  kap.emissiveIntensity = 1;
  const piringan = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 24), kap);
  piringan.position.y = -0.01;
  lampu.add(piringan);

  // cahaya: PointLight sedikit di bawah plafon
  const cahaya = new THREE.PointLight(0xfff1d6, 1.5, 6, 2);
  cahaya.position.y = -0.1;
  lampu.add(cahaya);

  // dipanggil oleh tombol lampu di ui.js (Embun)
  lampu.userData.setNyala = (nyala) => {
    cahaya.visible = nyala;
    kap.emissiveIntensity = nyala ? 1 : 0;
  };

  return lampu;
}
