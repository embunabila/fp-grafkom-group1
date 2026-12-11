// Round ceiling downlight. Optionally includes a SpotLight; some lamps
// only glow (no light source) to keep the scene fast.

import * as THREE from 'three';
import { buatMaterial } from '../shared/materials.js';

export function buatLampuPlafon(denganCahaya = true) {
  const lampu = new THREE.Group();

  const frame = buatMaterial({
    warna: 0xecece7,
    roughness: 0.45,
  });

  const diffuser = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xf8faff,
    emissiveIntensity: 1.5,
    roughness: 0.4,
  });

  const cincin = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.088, 0.088, 0.018, 40
    ),
    frame
  );

  cincin.position.y = -0.009;

  lampu.add(cincin);

  const disk = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.072, 0.072, 0.008, 40
    ),
    diffuser
  );

  disk.position.y = -0.022;

  lampu.add(disk);

  // Light pointing down
  const cahaya = new THREE.SpotLight(
    0xfffaf2,
    8,
    7,
    Math.PI / 3.2,
    0.65,
    2
  );

  cahaya.position.y = -0.04;
  cahaya.target.position.set(0, -2.5, 0);

  cahaya.castShadow = false;

  if (denganCahaya) lampu.add(cahaya, cahaya.target);

  // Lights button: switch light and glow
  lampu.userData.setNyala = (nyala) => {
    cahaya.visible = nyala && denganCahaya;
    diffuser.emissiveIntensity = nyala ? 1.5 : 0;
  };

  return lampu;
}