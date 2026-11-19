// ============================================================
// 💺 CAHAYADASAR.JS — PEMILIK: DELLA
// ------------------------------------------------------------
// Cahaya dasar ruangan (supaya bagian yang tidak kena lampu tidak hitam pekat)
// + mode SIANG / MALAM.
//
// TODO:
//   🔴 [ ] Atur intensity bareng tim di scene gabungan
//   🟡 [ ] Mode malam: matikan juga cahaya jendela (Nuha) & nyalakan lampu plafon (Nayla)
// ============================================================

import * as THREE from 'three';

export function buatCahayaDasar() {
  const grup = new THREE.Group();

  // langit (atas) agak putih, pantulan lantai (bawah) agak hangat
  const hemi = new THREE.HemisphereLight(0xffffff, 0xb59a7a, 1.2);
  const ambient = new THREE.AmbientLight(0xffffff, 0.6);
  grup.add(hemi, ambient);

  // dipanggil oleh tombol di ui.js (Embun)
  grup.userData.setMalam = (malam) => {
    hemi.intensity = malam ? 0.25 : 1.2;
    ambient.intensity = malam ? 0.15 : 0.6;
  };

  return grup;
}
