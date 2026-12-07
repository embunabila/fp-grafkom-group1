
import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { box } from '../shared/helpers.js';
import { buatMaterial } from '../shared/materials.js';

export function buatPanelDinding() {
  const panel = new THREE.Group();

  const { lebar: L, panjang: P } = UKURAN.ruangan;

  const cokelat = buatMaterial({
    warna: 0x563b30,
    roughness: 0.85,
  });

  const krem = buatMaterial({
    warna: 0xe8e3d9,
    roughness: 0.9,
  });

  const lis = buatMaterial({
    warna: 0x77736d,
    roughness: 0.8,
  });

  const tinggiPanel = 1.95;
  const dasar = 0.85;
  const tebalPanel = 0.025;

  // ======================================================
  // 1. PANEL BAWAH DINDING SAMPING DAN BELAKANG
  // ======================================================

  // Dinding kiri
  panel.add(
    box(
      0.04, 0.85, P,
      cokelat,
      0.025, 0.425, P / 2
    )
  );

  // Dinding kanan
  panel.add(
    box(
      0.04, 0.85, P,
      cokelat,
      L - 0.025, 0.425, P / 2
    )
  );

  // Dinding belakang
  panel.add(
    box(
      L, 0.85, 0.04,
      cokelat,
      L / 2, 0.425, P - 0.025
    )
  );

  // ======================================================
  // 2. PANEL DEKORATIF DINDING SAMPING
  // ======================================================

  function tambahBidang(x, z, panjangBidang, material, arah) {
    panel.add(
      box(
        tebalPanel,
        tinggiPanel,
        panjangBidang,
        material,
        x,
        dasar + tinggiPanel / 2,
        z
      )
    );

    if (material === krem) {
      // Garis dekoratif vertikal
      for (const offset of [-0.12, 0, 0.12]) {
        panel.add(
          box(
            0.012,
            tinggiPanel,
            0.018,
            lis,
            x + arah * 0.02,
            dasar + tinggiPanel / 2,
            z + offset
          )
        );
      }
    }
  }

  // Posisi panel menempel pada sisi dalam dinding
  const posisiDinding = [
    { x: 0.0125, arah: 1 },
    { x: L - 0.0125, arah: -1 },
  ];

  for (const dinding of posisiDinding) {
    // Berhenti sebelum panel terakhir melewati ujung ruangan
    for (let z = 0.65; z < P - 2.2; z += 2.35) {

      // Bidang cokelat
      tambahBidang(
        dinding.x,
        z + 0.35,
        0.7,
        cokelat,
        dinding.arah
      );

      // Bidang krem bergaris
      tambahBidang(
        dinding.x,
        z + 1.55,
        1.1,
        krem,
        dinding.arah
      );
    }
  }

  return panel;
}
