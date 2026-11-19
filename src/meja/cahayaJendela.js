// ============================================================
// 🪑 CAHAYAJENDELA.JS — PEMILIK: NUHA
// ------------------------------------------------------------
// Cahaya matahari yang masuk dari jendela (sisi kanan kelas).
// Ini LAMPU UTAMA yang membuat BAYANGAN.
//
// TODO:
//   🔴 [ ] Arahkan dari sisi jendela yang benar (cek foto/denah)
//   🟠 [ ] Atur intensity & warna (matahari pagi/siang agak kekuningan)
//   🟠 [ ] Atur area bayangan (shadow.camera) supaya tajam tapi menutupi kelas
// ============================================================

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';

export function buatCahayaJendela() {
  const grup = new THREE.Group();
  const { lebar, panjang } = UKURAN.ruangan;

  const matahari = new THREE.DirectionalLight(0xfff4e0, 2.0);
  matahari.position.set(lebar + 6, 8, panjang / 2 - 2);       // dari luar jendela kanan, agak tinggi
  matahari.target.position.set(lebar / 2, 0, panjang / 2);    // mengarah ke tengah kelas

  matahari.castShadow = true;
  matahari.shadow.mapSize.set(2048, 2048);
  matahari.shadow.camera.left = -10;
  matahari.shadow.camera.right = 10;
  matahari.shadow.camera.top = 10;
  matahari.shadow.camera.bottom = -10;
  matahari.shadow.camera.near = 0.5;
  matahari.shadow.camera.far = 40;
  matahari.shadow.normalBias = 0.02;

  grup.add(matahari);
  grup.add(matahari.target);   // target wajib ikut masuk scene

  // dipanggil saat mode malam (tombol di ui.js)
  grup.userData.setMalam = (malam) => {
    matahari.intensity = malam ? 0 : 2.0;
  };
  return grup;
}
