// ============================================================
// 🪑 CAHAYAJENDELA.JS — PEMILIK: NUHA
// ------------------------------------------------------------
// Cahaya matahari yang masuk dari jendela (sisi KANAN kelas, x = lebar).
// Ini LAMPU UTAMA yang membuat BAYANGAN.
//
// Yang diatur di sini:
//   • arah    : dari luar dinding kanan, agak tinggi (sekitar 35° dari lantai)
//   • warna   : kuning hangat (matahari pagi/siang)
//   • bayangan: area bayangan DIHITUNG OTOMATIS dari ukuran ruangan,
//               jadi pas menutupi seluruh kelas (tidak terlalu luas → bayangan tajam)
//
// Dipakai di main.js:
//   const cahayaJendela = buatCahayaJendela();
//   scene.add(cahayaJendela);
//   cahayaJendela.userData.setMalam(true/false);   // dari tombol UI (Aturan 10)
//
// TODO:
//   🔴 [x] Arahkan dari sisi jendela yang benar (kanan, sama dengan jendela di susunKelas)
//   🟠 [x] Intensity & warna hangat
//   🟠 [x] Area bayangan (shadow.camera) otomatis pas dengan ruangan
// ============================================================

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';

const INTENSITAS_SIANG = 2.0;   // kalau kelas terlalu terang saat digabung → kecilkan di sini (Aturan 8)

export function buatCahayaJendela() {
  const grup = new THREE.Group();
  const { lebar, panjang, tinggiPlafon } = UKURAN.ruangan;

  const matahari = new THREE.DirectionalLight(0xfff1d6, INTENSITAS_SIANG);
  matahari.position.set(lebar + 7, 6.5, panjang * 0.4);        // di luar jendela kanan, agak tinggi
  matahari.target.position.set(lebar * 0.3, 0, panjang * 0.6); // mengarah ke tengah-kiri kelas

  matahari.castShadow = true;
  matahari.shadow.mapSize.set(2048, 2048);
  matahari.shadow.bias = -0.0004;
  matahari.shadow.normalBias = 0.03;

  grup.add(matahari);
  grup.add(matahari.target);   // target wajib ikut masuk scene

  // ---- Area bayangan otomatis ----
  // Kotak bayangan (shadow.camera) harus menutupi seluruh ruangan, tapi jangan kebesaran,
  // karena makin luas makin buram. Kita hitung: ke-8 pojok ruangan dilihat dari arah cahaya.
  matahari.updateMatrixWorld(true);
  matahari.target.updateMatrixWorld(true);
  const lihat = new THREE.Matrix4().lookAt(matahari.position, matahari.target.position, new THREE.Vector3(0, 1, 0));
  const sumbuX = new THREE.Vector3().setFromMatrixColumn(lihat, 0);   // kanan (dari sudut pandang cahaya)
  const sumbuY = new THREE.Vector3().setFromMatrixColumn(lihat, 1);   // atas
  const sumbuZ = new THREE.Vector3().setFromMatrixColumn(lihat, 2);   // belakang (cahaya melihat ke -Z)

  const batas = { kiri: Infinity, kanan: -Infinity, bawah: Infinity, atas: -Infinity, dekat: Infinity, jauh: -Infinity };
  for (const x of [0, lebar]) for (const y of [0, tinggiPlafon]) for (const z of [0, panjang]) {
    const v = new THREE.Vector3(x, y, z).sub(matahari.position);
    const px = v.dot(sumbuX), py = v.dot(sumbuY), pz = -v.dot(sumbuZ);
    batas.kiri = Math.min(batas.kiri, px);   batas.kanan = Math.max(batas.kanan, px);
    batas.bawah = Math.min(batas.bawah, py); batas.atas = Math.max(batas.atas, py);
    batas.dekat = Math.min(batas.dekat, pz); batas.jauh = Math.max(batas.jauh, pz);
  }
  const m = 0.5;   // margin
  const cam = matahari.shadow.camera;
  cam.left = batas.kiri - m;   cam.right = batas.kanan + m;
  cam.bottom = batas.bawah - m; cam.top = batas.atas + m;
  cam.near = Math.max(0.1, batas.dekat - m);
  cam.far = batas.jauh + m;
  cam.updateProjectionMatrix();

  // ---- dipanggil saat mode malam (tombol di ui.js) ----
  grup.userData.matahari = matahari;
  grup.userData.setMalam = (malam) => {
    matahari.intensity = malam ? 0 : INTENSITAS_SIANG;
  };
  return grup;
}
