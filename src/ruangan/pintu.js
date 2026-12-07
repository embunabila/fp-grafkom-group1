
import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial } from '../shared/materials.js';
import { box } from '../shared/helpers.js';

export function buatPintu() {
  const pintu = new THREE.Group();

  const { lebar, tinggi } = UKURAN.pintu;

  // Material aluminium silver
  const aluminium = buatMaterial({
    warna: 0xd0d5d5,
    roughness: 0.4,
    metalness: 0.45,
  });

  const aluminiumGelap = buatMaterial({
    warna: 0x858b8c,
    roughness: 0.4,
    metalness: 0.5,
  });

  // Material kaca transparan
  const kaca = new THREE.MeshStandardMaterial({
    color: 0xc5dce5,
    roughness: 0.15,
    metalness: 0.1,
    transparent: true,
    opacity: 0.32,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const tebalFrame = 0.035;
  const lebarDaun = lebar / 2;
  const tinggiDaun = tinggi - tebalFrame * 2;

  // ==========================================================
  // FRAME LUAR
  // ==========================================================

  // Sisi kiri
  pintu.add(box(
    tebalFrame, tinggi, 0.055,
    aluminium,
    tebalFrame / 2, tinggi / 2, 0
  ));

  // Sisi kanan
  pintu.add(box(
    tebalFrame, tinggi, 0.055,
    aluminium,
    lebar - tebalFrame / 2, tinggi / 2, 0
  ));

  // Bagian atas
  pintu.add(box(
    lebar, tebalFrame, 0.055,
    aluminium,
    lebar / 2, tinggi - tebalFrame / 2, 0
  ));

  // Bagian bawah
  pintu.add(box(
    lebar, tebalFrame, 0.055,
    aluminium,
    lebar / 2, tebalFrame / 2, 0
  ));

  // ==========================================================
  // DAUN PINTU KACA
  // ==========================================================

  function buatDaun(lebarPanel) {
    const daun = new THREE.Group();

    // Kaca utama
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(
        lebarPanel - 0.05,
        tinggiDaun - 0.05,
        0.012
      ),
      kaca
    );

    panel.position.set(
      0,
      tinggiDaun / 2,
      0
    );

    daun.add(panel);

    // Frame vertikal
    for (const x of [
      -lebarPanel / 2,
      lebarPanel / 2,
    ]) {
      daun.add(box(
        0.025,
        tinggiDaun,
        0.045,
        aluminium,
        x,
        tinggiDaun / 2,
        0
      ));
    }

    // Frame horizontal
    for (const y of [0, tinggiDaun]) {
      daun.add(box(
        lebarPanel,
        0.025,
        0.045,
        aluminium,
        0,
        y,
        0
      ));
    }

    // Handle vertikal
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(
        0.012,
        0.012,
        0.28,
        16
      ),
      aluminiumGelap
    );

    handle.position.set(
      0,
      tinggiDaun * 0.52,
      0.045
    );

    daun.add(handle);

    return daun;
  }

  // ==========================================================
  // ENGSEL DAN PIVOT
  // ==========================================================

  const pivotKiri = new THREE.Group();
  const pivotKanan = new THREE.Group();

  pivotKiri.position.set(
    tebalFrame,
    tebalFrame,
    0
  );

  pivotKanan.position.set(
    lebar - tebalFrame,
    tebalFrame,
    0
  );

  pintu.add(pivotKiri, pivotKanan);

  const daunKiri = buatDaun(lebarDaun);
  daunKiri.position.x = lebarDaun / 2 - tebalFrame;

  const daunKanan = buatDaun(lebarDaun);
  daunKanan.position.x = -lebarDaun / 2 + tebalFrame;

  pivotKiri.add(daunKiri);
  pivotKanan.add(daunKanan);

  // ==========================================================
  // ANIMASI BUKA DAN TUTUP
  // ==========================================================

  let terbuka = false;
  let animasi = null;

  pintu.userData.onClick = () => {
    terbuka = !terbuka;

    if (animasi !== null) {
      cancelAnimationFrame(animasi);
    }

    const awalKiri = pivotKiri.rotation.y;
    const awalKanan = pivotKanan.rotation.y;

    const targetKiri = terbuka ? -Math.PI / 2 : 0;
    const targetKanan = terbuka ? Math.PI / 2 : 0;

    const waktuMulai = performance.now();
    const durasi = 650;

    function gerakkan(waktu) {
      const progress = Math.min(
        (waktu - waktuMulai) / durasi,
        1
      );

      const easing =
        progress < 0.5
          ? 2 * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 2) / 2;

      pivotKiri.rotation.y =
        awalKiri + (targetKiri - awalKiri) * easing;

      pivotKanan.rotation.y =
        awalKanan + (targetKanan - awalKanan) * easing;

      if (progress < 1) {
        animasi = requestAnimationFrame(gerakkan);
      } else {
        animasi = null;
      }
    }

    animasi = requestAnimationFrame(gerakkan);
  };

  return pintu;
}
