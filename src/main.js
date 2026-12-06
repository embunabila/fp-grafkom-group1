// ============================================================
// 🚀 MAIN.JS — PEMILIK: NAYLA
// ------------------------------------------------------------
// File ini HANYA memasang semua bagian. Tidak ada barang yang dibuat di sini.
//
//   ruangan      → Nayla      (ruangan/)
//   tata letak   → Nayla      (tataLetak/)
//   meja, klik   → Nuha       (meja/, interaksi/)
//   kursi, kamera→ Della      (kursi/)
//   elektronik,UI→ Embun      (elektronik/)
// ============================================================

import * as THREE from 'three';

import { buatRuangan } from './ruangan/ruangan.js';
import { susunKelas } from './tataLetak/susunKelas.js';
import { buatCahayaJendela } from './meja/cahayaJendela.js';
import { buatCahayaDasar } from './kursi/cahayaDasar.js';
import { buatKamera } from './kursi/kamera.js';
import { setupKlik } from './interaksi/klik.js';
import { buatUI } from './elektronik/ui.js';

// ---------- 1. Renderer & scene ----------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x202024);

// ---------- 2. Ruangan & semua barang ----------
scene.add(buatRuangan());
const kelas = susunKelas();
scene.add(kelas);

// ---------- 3. Cahaya ----------
const cahayaDasar = buatCahayaDasar();
scene.add(cahayaDasar);
const cahayaJendela = buatCahayaJendela();
scene.add(cahayaJendela);

// ---------- 4. Kamera & interaksi ----------
const { camera, controls } = buatKamera(renderer, kelas);
setupKlik(camera, scene, renderer.domElement);

buatUI({
  onLampu: (nyala) => kelas.userData.lampu.forEach((l) => l.userData.setNyala(nyala)),
  onMalam: (malam) => {
    cahayaDasar.userData.setMalam(malam);
    cahayaJendela.userData.setMalam(malam);
  },
});

// ---------- 5. Loop render ----------
window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();
