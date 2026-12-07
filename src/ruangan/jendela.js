
import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial, WARNA } from '../shared/materials.js';
import { box } from '../shared/helpers.js';

export function buatJendela(lebarJendela = UKURAN.jendela.lebar) {
  const jendela = new THREE.Group();

  const tinggi = UKURAN.jendela.tinggi;
  const lebar = lebarJendela;

  // ----------------------------------------------------------
  // MATERIAL
  // ----------------------------------------------------------

  const bingkai = buatMaterial({
    warna: 0xd5d7d6,
    roughness: 0.4,
    metalness: 0.65,
  });

  const bingkaiDalam = buatMaterial({
    warna: 0xf0f0eb,
    roughness: 0.5,
    metalness: 0.25,
  });

  const kaca = new THREE.MeshStandardMaterial({
    color: 0xb9d2dc,
    roughness: 0.12,
    metalness: 0.15,
    transparent: true,
    opacity: 0.32,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const ambang = buatMaterial({
    warna: 0xe4e1d9,
    roughness: 0.7,
  });

  const tb = 0.045;
  const kedalaman = 0.065;

  // ----------------------------------------------------------
  // 1. KACA JENDELA
  // ----------------------------------------------------------

  const jumlahPanel = 2;
  const lebarPanel = (lebar - tb) / jumlahPanel;

  for (let i = 0; i < jumlahPanel; i++) {
    const x = -lebar / 2 + lebarPanel / 2 +
      i * lebarPanel;

    const panelKaca = new THREE.Mesh(
      new THREE.BoxGeometry(
        lebarPanel - 0.025,
        tinggi - 0.09,
        0.008
      ),
      kaca
    );

    panelKaca.position.set(
      x,
      tinggi / 2,
      -0.012
    );

    panelKaca.castShadow = false;
    panelKaca.receiveShadow = false;

    jendela.add(panelKaca);
  }

  // ----------------------------------------------------------
  // 2. BINGKAI LUAR
  // ----------------------------------------------------------

  // Bingkai bawah
  jendela.add(
    box(
      lebar,
      tb,
      kedalaman,
      bingkai,
      0,
      tb / 2,
      0
    )
  );

  // Bingkai atas
  jendela.add(
    box(
      lebar,
      tb,
      kedalaman,
      bingkai,
      0,
      tinggi - tb / 2,
      0
    )
  );

  // Bingkai kiri
  jendela.add(
    box(
      tb,
      tinggi,
      kedalaman,
      bingkai,
      -lebar / 2 + tb / 2,
      tinggi / 2,
      0
    )
  );

  // Bingkai kanan
  jendela.add(
    box(
      tb,
      tinggi,
      kedalaman,
      bingkai,
      lebar / 2 - tb / 2,
      tinggi / 2,
      0
    )
  );

  // ----------------------------------------------------------
  // 3. PEMBATAS TENGAH
  // ----------------------------------------------------------

  jendela.add(
    box(
      tb * 0.8,
      tinggi - tb * 2,
      kedalaman,
      bingkai,
      0,
      tinggi / 2,
      0.005
    )
  );

  // ----------------------------------------------------------
  // 4. PEMBATAS HORIZONTAL
  // ----------------------------------------------------------

  jendela.add(
    box(
      lebar - tb * 2,
      0.025,
      kedalaman,
      bingkaiDalam,
      0,
      tinggi * 0.55,
      0.005
    )
  );

  // ----------------------------------------------------------
  // 5. AMBANG JENDELA
  // ----------------------------------------------------------

  jendela.add(
    box(
      lebar + 0.12,
      0.065,
      0.14,
      ambang,
      0,
      -0.025,
      0.025
    )
  );

  // ----------------------------------------------------------
  // 6. DETAIL BINGKAI BAGIAN DALAM
  // ----------------------------------------------------------

  // Garis bingkai tambahan di sisi kiri dan kanan
  for (const x of [
    -lebar / 2 + tb + 0.025,
    lebar / 2 - tb - 0.025,
  ]) {
    jendela.add(
      box(
        0.012,
        tinggi - tb * 2,
        0.018,
        bingkaiDalam,
        x,
        tinggi / 2,
        0.035
      )
    );
  }

  // ----------------------------------------------------------
  // 7. PENGATURAN BAYANGAN
  // ----------------------------------------------------------

  jendela.traverse((objek) => {
    if (objek.isMesh) {
      objek.castShadow = false;
      objek.receiveShadow = true;
    }
  });

  return jendela;
}
