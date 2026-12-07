import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buatMaterial } from '../shared/materials.js';
import { box } from '../shared/helpers.js';

export function buatMonitor() {
  const grup = new THREE.Group();

  const hitam = buatMaterial({
    warna: 0x191b1c,
    roughness: 0.62,
  });

  const abu = buatMaterial({
    warna: 0x404344,
    roughness: 0.55,
  });

  const layar = buatMaterial({
    warna: 0x121a21,
    roughness: 0.16,
    metalness: 0.15,
  });

  const tombol = buatMaterial({
    warna: 0x292b2c,
    roughness: 0.7,
  });

  const putih = buatMaterial({
    warna: 0xe4e4dc,
    roughness: 0.6,
  });

  function tambah(w, h, d, mat, x, y, z) {
    const mesh = box(w, h, d, mat, x, y, z);

    grup.add(mesh);

    return mesh;
  }

  // Kaki monitor dan stand.

  tambah(
    0.22, 0.018, 0.16,
    hitam,
    0, 0.009, 0
  );

  tambah(
    0.065, 0.19, 0.045,
    abu,
    0, 0.105, 0.035
  );

  // Body monitor.

  const body = new THREE.Mesh(
    new RoundedBoxGeometry(
      0.55, 0.33, 0.038,
      3, 0.008
    ),
    hitam
  );

  body.position.set(0, 0.30, 0);
  body.castShadow = true;

  grup.add(body);

  // Layar menghadap ke dosen (-Z).

  tambah(
    0.525, 0.302, 0.004,
    layar,
    0, 0.30, -0.020
  );

  // Detail ventilasi belakang.

  for (let i = 0; i < 18; i++) {
    tambah(
      0.014, 0.006, 0.002,
      abu,
      -0.18 + i * 0.021,
      0.42,
      0.020
    );
  }

  // Keyboard.

  tambah(
    0.34, 0.015, 0.115,
    hitam,
    -0.015, 0.008, -0.18
  );

  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 14; col++) {
      tambah(
        0.018, 0.005, 0.014,
        tombol,
        -0.158 + col * 0.022,
        0.018,
        -0.225 + row * 0.020
      );
    }
  }

  // Mouse.

  const mouse = new THREE.Mesh(
    new RoundedBoxGeometry(
      0.062, 0.027, 0.095,
      4, 0.013
    ),
    hitam
  );

  mouse.position.set(
    0.255, 0.014, -0.16
  );

  grup.add(mouse);

  tambah(
    0.007, 0.005, 0.018,
    abu,
    0.255, 0.029, -0.17
  );

  // Mikrofon dan docking station.

  tambah(
    0.17, 0.035, 0.12,
    abu,
    -0.48, 0.018, 0.07
  );

  const mic = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.012, 0.016, 0.23, 20
    ),
    hitam
  );

  mic.position.set(
    -0.48, 0.15, 0.07
  );

  grup.add(mic);

  const kepalaMic = new THREE.Mesh(
    new THREE.SphereGeometry(
      0.025, 20, 16
    ),
    hitam
  );

  kepalaMic.scale.y = 1.3;
  kepalaMic.position.set(-0.48, 0.277, 0.07);

  grup.add(kepalaMic);

  // Remote TV dan AC.

  for (let i = 0; i < 2; i++) {
    const x = 0.46 + i * 0.095;

    tambah(
      0.052, 0.015, 0.15,
      i === 0 ? hitam : putih,
      x, 0.008, 0.10
    );

    for (let j = 0; j < 6; j++) {
      tambah(
        0.024, 0.004, 0.012,
        abu,
        x,
        0.018,
        0.045 + j * 0.019
      );
    }
  }

  // Kabel komputer yang melengkung.

  function kabel(titik) {
    const path = new THREE.CatmullRomCurve3(
      titik.map(p => new THREE.Vector3(...p))
    );

    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(
        path, 32, 0.0035, 8, false
      ),
      hitam
    );

    grup.add(mesh);
  }

  kabel([
    [0.03, 0.16, 0.025],
    [0.12, 0.045, 0.12],
    [-0.15, 0.012, 0.19],
    [-0.34, 0.015, 0.13],
    [-0.40, 0.025, 0.07],
  ]);

  kabel([
    [0.25, 0.01, -0.11],
    [0.36, 0.01, -0.04],
    [0.31, 0.01, 0.10],
    [0.05, 0.02, 0.08],
  ]);

  return grup;
}