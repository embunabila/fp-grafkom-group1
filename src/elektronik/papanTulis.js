// Glass whiteboard (two panels) with a marker tray and markers.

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

  const kaca = buatMaterial({ warna: 0xeef4f0, roughness: 0.08 });
  const aluminium = buatMaterial({ warna: 0xc9ccd1, roughness: 0.35, metalness: 0.8 });

  const yTengah = y0 + tinggi / 2;
  const zKaca = jarakDinding + tebalKaca / 2;

  const celah = 0.004;
  const lebarPanel = (lebar - celah * (jumlahPanel - 1)) / jumlahPanel;
  for (let i = 0; i < jumlahPanel; i++) {
    const x = -lebar / 2 + lebarPanel / 2 + i * (lebarPanel + celah);
    const panel = box(lebarPanel, tinggi, tebalKaca, kaca, x, yTengah, zKaca);
    panel.castShadow = false;
    papan.add(panel);
  }

  const yTatakan = y0 - 0.03;
  papan.add(box(lebar * 0.98, 0.012, kedalamanTatakan, aluminium,
    0, yTatakan, kedalamanTatakan / 2));
  papan.add(box(lebar * 0.98, 0.025, 0.006, aluminium,
    0, yTatakan + 0.01, kedalamanTatakan - 0.003));

  const warnaSpidol = [0x1d1d1f, 0x1f4fbf, 0xc62828];
  const geoSpidol = new THREE.CylinderGeometry(0.008, 0.008, 0.13, 12);
  warnaSpidol.forEach((warna, i) => {
    const spidol = new THREE.Mesh(geoSpidol, buatMaterial({ warna: WARNA.putih, roughness: 0.5 }));
    const tutup = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.035, 12),
      buatMaterial({ warna, roughness: 0.5 }));
    tutup.position.y = 0.13 / 2 - 0.0175;
    spidol.add(tutup);

    spidol.rotation.z = Math.PI / 2;
    spidol.position.set(-0.35 + i * 0.16, yTatakan + 0.006 + 0.008, kedalamanTatakan / 2);
    spidol.castShadow = true;
    papan.add(spidol);
  });

  return papan;
}