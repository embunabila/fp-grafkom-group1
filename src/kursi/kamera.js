// ============================================================
// 🎥 KAMERA.JS — PEMILIK: DELLA
// ------------------------------------------------------------
// Kamera + cara pengguna menjelajahi kelas.
// Sekarang: mode ORBIT (drag mouse = putar, scroll = zoom), dibatasi supaya
// kamera tidak keluar dari ruangan.
//
// TODO:
//   🔴 [ ] Atur posisi awal kamera supaya kelas terlihat bagus saat dibuka
//   🟠 [ ] Mode JALAN (first-person): PointerLockControls + tombol W A S D
//   🟠 [ ] Tombol ganti mode orbit ↔ jalan (bareng Embun di ui.js)
//   🟠 [ ] Tidak tembus tembok & meja (collision) + bisa naik undakan
// ============================================================

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { UKURAN } from '../shared/ukuran.js';

export function buatKamera(renderer) {
  const { lebar, panjang } = UKURAN.ruangan;

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.05, 100);
  // posisi awal: dari belakang kelas, melihat ke papan tulis
  camera.position.set(lebar / 2, 2.9, panjang - 1.6);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(lebar / 2, 1.1, 3.0);     // titik yang dilihat: area depan
  controls.enableDamping = true;
  controls.enablePan = false;

  // batas supaya kamera tetap di dalam ruangan
  controls.minDistance = 2;
  controls.maxDistance = 9;
  controls.minPolarAngle = 1.3;                 // tidak terlalu tinggi (tembus plafon)
  controls.maxPolarAngle = Math.PI / 2 - 0.02;  // tidak masuk ke bawah lantai
  controls.minAzimuthAngle = -0.55;             // putar kiri-kanan dibatasi
  controls.maxAzimuthAngle = 0.55;
  controls.update();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  });

  return { camera, controls };
}
