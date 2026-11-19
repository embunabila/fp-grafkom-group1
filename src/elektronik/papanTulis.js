// ============================================================
// 📺 PAPANTULIS.JS — PEMILIK: EMBUN
// ------------------------------------------------------------
// Membuat SATU papan tulis kaca.
//
// Titik pusat: tengah bawah papan, di LANTAI, menempel di dinding
//              (papan "melayang" setinggi tinggiDariLantai).
// Arah: permukaan papan menghadap +Z.
//
// Bentuk (dari foto IMG_3864 & IMG_3847), dilihat dari depan:
//
//   ┌───────────┬───────────┐
//   │           │           │  ← 2 lembar kaca putih TANPA bingkai,
//   │           │           │    ada celah tipis (sambungan) di tengah
//   │           │           │
//   └───────────┴───────────┘
//   ▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔  ← tatakan spidol (aluminium) + beberapa spidol
//
// TODO:
//   🔴 [ ] Ukuran asli → shared/ukuran.js (papanTulis)
//   🟠 [x] Kaca tanpa bingkai, 2 lembar, tatakan spidol
//   🟠 [ ] Pantulan kaca lebih nyata (butuh scene.environment di main.js → bahas dgn Nayla)
// ============================================================

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial, WARNA } from '../shared/materials.js';
import { box } from '../shared/helpers.js';

export function buatPapanTulis() {
  const papan = new THREE.Group();
  const {
    lebar, tinggi, tinggiDariLantai: y0,
    jumlahPanel, tebalKaca, jarakDinding, kedalamanTatakan,
  } = UKURAN.papanTulis;

  // ---- Material ----
  // Kaca papan tulis = kaca yang dicat putih di belakangnya:
  // warnanya putih kehijauan, permukaannya halus & mengkilap (roughness rendah).
  const kaca = buatMaterial({ warna: 0xeef4f0, roughness: 0.08 });
  const aluminium = buatMaterial({ warna: 0xc9ccd1, roughness: 0.35, metalness: 0.8 });

  const yTengah = y0 + tinggi / 2;
  const zKaca = jarakDinding + tebalKaca / 2;      // kaca berdiri sedikit di depan dinding

  // ================= 1. LEMBARAN KACA =================
  const celah = 0.004;                              // sambungan antar lembar (±4 mm)
  const lebarPanel = (lebar - celah * (jumlahPanel - 1)) / jumlahPanel;
  for (let i = 0; i < jumlahPanel; i++) {
    // x tengah panel ke-i, dihitung dari ujung kiri papan
    const x = -lebar / 2 + lebarPanel / 2 + i * (lebarPanel + celah);
    const panel = box(lebarPanel, tinggi, tebalKaca, kaca, x, yTengah, zKaca);
    panel.castShadow = false;                       // kaca tipis menempel dinding, tidak perlu bayangan
    papan.add(panel);
  }

  // ================= 2. TATAKAN SPIDOL =================
  const yTatakan = y0 - 0.03;                       // sedikit di bawah tepi bawah kaca
  papan.add(box(lebar * 0.98, 0.012, kedalamanTatakan, aluminium,
    0, yTatakan, kedalamanTatakan / 2));
  papan.add(box(lebar * 0.98, 0.025, 0.006, aluminium,          // bibir depan tatakan
    0, yTatakan + 0.01, kedalamanTatakan - 0.003));

  // ================= 3. SPIDOL =================
  // spidol = tabung yang direbahkan (rotation.z = 90°) di atas tatakan
  const warnaSpidol = [0x1d1d1f, 0x1f4fbf, 0xc62828];         // hitam, biru, merah
  const geoSpidol = new THREE.CylinderGeometry(0.008, 0.008, 0.13, 12);
  warnaSpidol.forEach((warna, i) => {
    const spidol = new THREE.Mesh(geoSpidol, buatMaterial({ warna: WARNA.putih, roughness: 0.5 }));
    const tutup = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.035, 12),
      buatMaterial({ warna, roughness: 0.5 }));
    tutup.position.y = 0.13 / 2 - 0.0175;           // tutup berwarna di salah satu ujung
    spidol.add(tutup);

    spidol.rotation.z = Math.PI / 2;
    spidol.position.set(-0.35 + i * 0.16, yTatakan + 0.006 + 0.008, kedalamanTatakan / 2);
    spidol.castShadow = true;
    papan.add(spidol);
  });

  return papan;
}