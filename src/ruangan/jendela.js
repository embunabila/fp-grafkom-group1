import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial, muatTekstur } from '../shared/materials.js';
import { box } from '../shared/helpers.js';

export function buatJendela(
  lebarJendela = UKURAN.jendela.lebar
) {
  const jendela = new THREE.Group();

  const w = lebarJendela;
  const h = UKURAN.jendela.tinggi;

  const tb = 0.045;
  const depth = 0.075;

  const aluminium = buatMaterial({
    warna: 0xd7d9d5,
    metalness: 0.35,
    roughness: 0.38,
  });

  const karet = buatMaterial({
    warna: 0x414543,
    roughness: 0.85,
  });

  const kaca = new THREE.MeshPhysicalMaterial({
    color: 0xf0faff,
    transparent: true,
    opacity: 0.10,
    roughness: 0.08,
    metalness: 0,
    clearcoat: 1,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // FOTO PEMANDANGAN ASLI

  const texture = muatTekstur(
    'textures/ruangan/pohon-foto.jpg'
  );

  texture.anisotropy = 8;

  const pemandangan = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({
      map: texture,
      side: THREE.DoubleSide,
    })
  );

  pemandangan.position.set(
    0,
    h / 2,
    -0.20
  );

  pemandangan.userData.pemandangan = true;

  jendela.add(pemandangan);

  // BINGKAI LUAR

  for (const x of [-w / 2 + tb / 2, w / 2 - tb / 2]) {
    jendela.add(
      box(tb, h, depth, aluminium, x, h / 2, 0)
    );
  }

  for (const y of [tb / 2, h - tb / 2]) {
    jendela.add(
      box(w, tb, depth, aluminium, 0, y, 0)
    );
  }

  // TIGA PANEL KACA

  const jumlahPanel = 3;
  const panelW = (w - tb * 2) / jumlahPanel;

  for (let i = 0; i < jumlahPanel; i++) {
    const x =
      -w / 2 + tb + (i + 0.5) * panelW;

    const panelKaca = new THREE.Mesh(
      new THREE.PlaneGeometry(
        panelW - 0.035,
        h - tb * 2
      ),
      kaca
    );

    panelKaca.position.set(
      x,
      h / 2,
      0.002
    );

    panelKaca.renderOrder = 1;

    jendela.add(panelKaca);

    // Karet di sekeliling kaca.

    for (const sx of [-1, 1]) {
      jendela.add(
        box(
          0.008,
          h - tb * 2,
          0.015,
          karet,
          x + sx * (panelW / 2 - 0.022),
          h / 2,
          0.025
        )
      );
    }

    if (i < jumlahPanel - 1) {
      jendela.add(
        box(
          tb,
          h,
          depth,
          aluminium,
          x + panelW / 2,
          h / 2,
          0
        )
      );
    }
  }

  // Ambang bawah jendela.

  jendela.add(
    box(
      w + 0.05,
      0.035,
      0.13,
      aluminium,
      0,
      -0.012,
      0.025
    )
  );

  jendela.traverse((objek) => {
    if (objek.isMesh) {
      objek.castShadow = false;
      objek.receiveShadow = false;
    }
  });

  return jendela;
}