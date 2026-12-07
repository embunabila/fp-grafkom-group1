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

  const tebal = 0.045;
  const depth = 0.075;

  // MATERIAL KUSEN ALUMINIUM

  const aluminium = buatMaterial({
    warna: 0xe1e3df,
    metalness: 0.35,
    roughness: 0.35,
  });

  const karet = buatMaterial({
    warna: 0x555957,
    roughness: 0.85,
  });

  const kaca = new THREE.MeshPhysicalMaterial({
    color: 0xe8f5fa,
    transparent: true,
    opacity: 0.08,
    roughness: 0.06,
    metalness: 0,
    clearcoat: 1,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // PEMANDANGAN POHON

  const texture = muatTekstur(
    'textures/ruangan/pohon-foto.jpg'
  );

  texture.anisotropy = 8;

  const pemandangan = new THREE.Mesh(
    new THREE.PlaneGeometry(
      w - tebal,
      h - tebal
    ),
    new THREE.MeshBasicMaterial({
      map: texture,
      side: THREE.DoubleSide,
      toneMapped: false,
    })
  );

  // Berada tepat di belakang kaca,
  // bukan jauh di luar dinding.

  pemandangan.position.set(
    0,
    h / 2,
    -0.025
  );

  pemandangan.userData.pemandangan = true;

  jendela.add(pemandangan);

  // KUSEN VERTIKAL

  for (const x of [
    -w / 2 + tebal / 2,
    w / 2 - tebal / 2,
  ]) {
    jendela.add(
      box(
        tebal,
        h,
        depth,
        aluminium,
        x,
        h / 2,
        0
      )
    );
  }

  // KUSEN HORIZONTAL

  for (const y of [
    tebal / 2,
    h - tebal / 2,
  ]) {
    jendela.add(
      box(
        w,
        tebal,
        depth,
        aluminium,
        0,
        y,
        0
      )
    );
  }

  // TIGA PANEL KACA DALAM SATU SECTION

  const jumlahPanel = 3;

  const panelW =
    (w - tebal * 2) / jumlahPanel;

  for (let i = 0; i < jumlahPanel; i++) {
    const x =
      -w / 2 +
      tebal +
      (i + 0.5) * panelW;

    const panelKaca = new THREE.Mesh(
      new THREE.PlaneGeometry(
        panelW - 0.025,
        h - tebal * 2
      ),
      kaca
    );

    panelKaca.position.set(
      x,
      h / 2,
      0.015
    );

    panelKaca.renderOrder = 1;

    jendela.add(panelKaca);

    // Karet tepi kaca.

    for (const sisi of [-1, 1]) {
      jendela.add(
        box(
          0.008,
          h - tebal * 2,
          0.012,
          karet,
          x + sisi * (panelW / 2 - 0.018),
          h / 2,
          0.022
        )
      );
    }

    // Pemisah antar kaca.

    if (i < jumlahPanel - 1) {
      jendela.add(
        box(
          0.045,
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

  // AMBANG BAWAH JENDELA

  jendela.add(
    box(
      w + 0.04,
      0.035,
      0.13,
      aluminium,
      0,
      -0.012,
      0.025
    )
  );

  jendela.traverse(objek => {
    if (objek.isMesh) {
      objek.castShadow = false;
      objek.receiveShadow = false;
    }
  });

  return jendela;
}