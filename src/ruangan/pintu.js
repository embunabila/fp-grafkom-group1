import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial } from '../shared/materials.js';
import { box } from '../shared/helpers.js';

export function buatPintu() {
  const pintu = new THREE.Group();

  const {
    lebar: W,
    tinggi: H,
  } = UKURAN.pintu;

  const aluminium = buatMaterial({
    warna: 0xc9ceca,
    metalness: 0.45,
    roughness: 0.36,
  });

  const orange = buatMaterial({
    warna: 0xd9502e,
    roughness: 0.48,
  });

  const handleMat = buatMaterial({
    warna: 0x555b5c,
    metalness: 0.75,
    roughness: 0.25,
  });

  const kaca = new THREE.MeshPhysicalMaterial({
    color: 0xe3f3f1,
    transparent: true,
    opacity: 0.14,
    roughness: 0.08,
    clearcoat: 1,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const frost = new THREE.MeshStandardMaterial({
    color: 0xe4f0eb,
    transparent: true,
    opacity: 0.78,
    roughness: 0.8,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const transom = 0.30;

  // Kusen oranye lebar & tebal seperti di foto (bukan bilah tipis)
  const lebarOrange = 0.20;     // lebar kusen oranye (kiri, kanan, atas)
  const tebalOrange = 0.15;     // tebal kusen (depan → belakang)
  const tinggiDaun = H - transom - lebarOrange;
  // lebar kaca samping dihitung dari ukuran asli:
  // total (kaca ke kaca) − bukaan (oranye ke oranye) − 2 kusen oranye
  const samping = (W - (UKURAN.pintu.lebarBukaan ?? W - 0.74)) / 2 - lebarOrange;

  const kiri = samping + lebarOrange;
  const kanan = W - samping - lebarOrange;

  const lebarBukaan = kanan - kiri;
  const lebarDaun = lebarBukaan / 2 - 0.007;

  function kacaPlane(parent, w, h, x, y, z, mat) {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      mat
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = false;
    mesh.receiveShadow = false;

    parent.add(mesh);

    return mesh;
  }

  // Bingkai luar aluminium.

  for (const x of [0.018, W - 0.018]) {
    pintu.add(
      box(
        0.036, H, 0.075,
        aluminium,
        x, H / 2, 0
      )
    );
  }

  pintu.add(
    box(
      W, 0.04, 0.075,
      aluminium,
      W / 2, H - 0.02, 0
    )
  );

  // Kaca samping kiri dan kanan.

  for (const x of [
    samping / 2,
    W - samping / 2,
  ]) {
    kacaPlane(
      pintu,
      samping - 0.045,
      H - 0.08,
      x, H / 2, 0,
      kaca
    );
  }

  // Kaca di atas pintu.

  kacaPlane(
    pintu,
    W - samping * 2,
    transom - 0.035,
    W / 2,
    H - transom / 2,
    0,
    kaca
  );

  // Frame oranye berbentuk U, bukan kotak solid.

  for (const x of [
    samping + lebarOrange / 2,
    W - samping - lebarOrange / 2,
  ]) {
    pintu.add(
      box(
        lebarOrange,
        H - transom,
        tebalOrange,
        orange,
        x,
        (H - transom) / 2,
        0.025
      )
    );
  }

  pintu.add(
    box(
      W - samping * 2,
      lebarOrange,
      tebalOrange,
      orange,
      W / 2,
      H - transom - lebarOrange / 2,
      0.025
    )
  );

  // Pembatas horizontal aluminium.

  pintu.add(
    box(
      W,
      0.035,
      0.065,
      aluminium,
      W / 2,
      H - transom + 0.017,
      0
    )
  );

  function buatDaun(arah) {
    const daun = new THREE.Group();

    const center = arah * lebarDaun / 2;

    kacaPlane(
      daun,
      lebarDaun,
      tinggiDaun - 0.035,
      center,
      tinggiDaun / 2,
      0,
      kaca
    );

    // Bagian tengah kaca buram.

    const bidangFrost = kacaPlane(
      daun,
      lebarDaun - 0.015,
      0.96,
      center,
      tinggiDaun * 0.48,
      0.009,
      frost
    );

    bidangFrost.renderOrder = 2;

    // Garis frosting horizontal.

    for (const y of [
      tinggiDaun * 0.48 + 0.51,
      tinggiDaun * 0.48 + 0.56,
      tinggiDaun * 0.48 - 0.52,
    ]) {
      kacaPlane(
        daun,
        lebarDaun - 0.015,
        0.017,
        center,
        y,
        0.01,
        frost
      );
    }

    // Handle dekat sambungan kedua daun.

    const hx = arah * (lebarDaun - 0.09);

    for (const z of [-0.032, 0.032]) {
      daun.add(
        box(
          0.025, 0.52, 0.025,
          handleMat,
          hx,
          tinggiDaun * 0.51,
          z
        )
      );

      for (const dy of [-0.22, 0.22]) {
        daun.add(
          box(
            0.025, 0.025, 0.060,
            handleMat,
            hx,
            tinggiDaun * 0.51 + dy,
            0
          )
        );
      }
    }

    // Engsel kaca.

    for (const y of [0.035, tinggiDaun - 0.035]) {
      daun.add(
        box(
          0.09, 0.065, 0.04,
          aluminium,
          arah * 0.045,
          y,
          0
        )
      );
    }

    return daun;
  }

  const pivotKiri = new THREE.Group();
  const pivotKanan = new THREE.Group();

  pivotKiri.position.set(kiri, 0.018, 0);
  pivotKanan.position.set(kanan, 0.018, 0);

  pivotKiri.add(buatDaun(1));
  pivotKanan.add(buatDaun(-1));

  pintu.add(pivotKiri, pivotKanan);

  // EXIT SIGN DENGAN TEKS

  const canvas = document.createElement('canvas');

  canvas.width = 512;
  canvas.height = 160;

  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#226b45';
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 7;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 94px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('EXIT', 256, 83);

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;

  const exit = new THREE.Mesh(
    new THREE.PlaneGeometry(0.27, 0.085),
    new THREE.MeshBasicMaterial({
      map: texture,
      side: THREE.DoubleSide,
    })
  );

  exit.position.set(
    W / 2,
    H - transom - lebarOrange / 2,
    0.025 + tebalOrange / 2 + 0.003   // tepat di muka kusen atas
  );

  pintu.add(exit);

  // ANIMASI BUKA / TUTUP

  let terbuka = false;
  let animasi = null;

  pintu.userData.onClick = () => {
    terbuka = !terbuka;

    if (animasi !== null) {
      cancelAnimationFrame(animasi);
    }

    const a = pivotKiri.rotation.y;
    const b = pivotKanan.rotation.y;

    const targetA = terbuka ? -Math.PI / 2 : 0;
    const targetB = terbuka ? Math.PI / 2 : 0;

    const mulai = performance.now();

    function update(waktu) {
      const t = THREE.MathUtils.clamp(
        (waktu - mulai) / 650,
        0,
        1
      );

      const e = t * t * (3 - 2 * t);

      pivotKiri.rotation.y =
        THREE.MathUtils.lerp(a, targetA, e);

      pivotKanan.rotation.y =
        THREE.MathUtils.lerp(b, targetB, e);

      if (t < 1) {
        animasi = requestAnimationFrame(update);
      } else {
        animasi = null;
      }
    }

    animasi = requestAnimationFrame(update);
  };

  return pintu;
}