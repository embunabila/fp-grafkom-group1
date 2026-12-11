// Entry point: sets up the renderer and scene, builds the room,
// furniture, lights, camera and UI, then starts the render loop.

import * as THREE from 'three';

import { buatRuangan } from './ruangan/ruangan.js';
import { susunKelas } from './tataLetak/susunKelas.js';
import { buatCahayaJendela } from './meja/cahayaJendela.js';
import { buatCahayaDasar } from './kursi/cahayaDasar.js';
import { buatKamera } from './kursi/kamera.js';
import { setupKlik } from './interaksi/klik.js';
import { buatUI } from './elektronik/ui.js';

// Renderer with shadows and sRGB output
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

const ruangan = buatRuangan();

scene.add(ruangan);

const kelas = susunKelas();

scene.add(kelas);

const cahayaDasar = buatCahayaDasar();

scene.add(cahayaDasar);

const cahayaJendela = buatCahayaJendela();

scene.add(cahayaJendela);

const { camera, controls } = buatKamera(
  renderer,
  kelas
);

setupKlik(
  camera,
  scene,
  renderer.domElement
);

// UI buttons: lights on/off and day/night mode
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

window.addEventListener('resize', () => {
  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );
});

// Render loop: update camera controls and draw a frame
function animate() {
  requestAnimationFrame(animate);

  controls.update();

  renderer.render(scene, camera);
}

animate();