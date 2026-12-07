import * as THREE from 'three';

import { buatRuangan } from './ruangan/ruangan.js';
import { susunKelas } from './tataLetak/susunKelas.js';
import { buatCahayaJendela } from './meja/cahayaJendela.js';
import { buatCahayaDasar } from './kursi/cahayaDasar.js';
import { buatKamera } from './kursi/kamera.js';
import { setupKlik } from './interaksi/klik.js';
import { buatUI } from './elektronik/ui.js';

// RENDERER

const renderer = new THREE.WebGLRenderer({
  antialias: true,
});

renderer.setPixelRatio(
  Math.min(window.devicePixelRatio, 2)
);

renderer.setSize(
  window.innerWidth,
  window.innerHeight
);

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();

scene.background = new THREE.Color(0xc4d4df);

// RUANGAN

const ruangan = buatRuangan();

scene.add(ruangan);

const kelas = susunKelas();

scene.add(kelas);

// CAHAYA

const cahayaDasar = buatCahayaDasar();

scene.add(cahayaDasar);

const cahayaJendela = buatCahayaJendela();

scene.add(cahayaJendela);

// KAMERA DAN INTERAKSI

const { camera, controls } = buatKamera(
  renderer,
  kelas
);

setupKlik(
  camera,
  scene,
  renderer.domElement
);

// UI

buatUI({
  onLampu: (nyala) => {
    kelas.userData.lampu.forEach(lampu => {
      lampu.userData.setNyala(nyala);
    });

    ruangan.userData.setLampuPanel?.(nyala);
  },

  onMalam: (malam) => {
    cahayaDasar.userData.setMalam(malam);
    cahayaJendela.userData.setMalam(malam);

    scene.background.setHex(
      malam ? 0x101824 : 0xc4d4df
    );

    // Pemandangan luar menjadi gelap saat malam.

    scene.traverse(objek => {
      if (
        objek.userData.pemandangan &&
        objek.material?.color
      ) {
        objek.material.color.setHex(
          malam ? 0x303b50 : 0xffffff
        );
      }
    });
  },
});

// RESIZE

window.addEventListener('resize', () => {
  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );
});

// RENDER LOOP

function animate() {
  requestAnimationFrame(animate);

  controls.update();

  renderer.render(scene, camera);
}

animate();