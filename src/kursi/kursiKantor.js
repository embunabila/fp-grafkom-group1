// ============================================================
// 💺 KURSIKANTOR.JS — PEMILIK: DELLA
// ------------------------------------------------------------
// Model kursi kantor hitam beroda berdasarkan foto IF-105.
//
// Titik pusat: tengah bawah kursi, di lantai.
// Arah: menghadap -Z, sandaran di sisi +Z.
// ============================================================

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buatMaterial, WARNA } from '../shared/materials.js';
import { pipa } from '../shared/helpers.js';

function buatMesh(geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material);

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  return mesh;
}

// membuat pipa mengikuti jalur lengkung
function pipaLengkung(
  titik,
  radius,
  material,
  tertutup = false,
  segmen = 32
) {
  const points = titik.map(
    p => new THREE.Vector3(...p)
  );

  const curve = new THREE.CatmullRomCurve3(
    points,
    tertutup,
    'centripetal'
  );

  const geometry = new THREE.TubeGeometry(
    curve,
    segmen,
    radius,
    10,
    tertutup
  );

  return buatMesh(geometry, material);
}

export function buatKursiKantor() {
  const kursi = new THREE.Group();
  kursi.name = 'Kursi Kantor Hitam';

  const lebar = 0.50;
  const kedalaman = 0.48;
  const tinggiDudukan = 0.48;
  const tebalDudukan = 0.075;
  const tinggiSandaran = 0.52;

  // ==========================================================
  // 1. MATERIAL
  // ==========================================================

  const plastik = buatMaterial({
    warna: WARNA.hitam,
    roughness: 0.45,
    metalness: 0,
  });

  const jok = buatMaterial({
    warna: 0x19191b,
    roughness: 0.78,
    metalness: 0,
  });

  const karet = buatMaterial({
    warna: 0x111112,
    roughness: 0.95,
    metalness: 0,
  });

  const besi = buatMaterial({
    warna: 0x777b80,
    roughness: 0.35,
    metalness: 0.65,
  });

  // ==========================================================
  // 2. DUDUKAN KURSI
  // ==========================================================

  kursi.add(
    buatMesh(
      new RoundedBoxGeometry(
        lebar,
        tebalDudukan,
        kedalaman,
        4,
        0.035
      ),
      jok,
      0,
      tinggiDudukan,
      0
    )
  );

  // alas plastik di bawah bantalan
  kursi.add(
    buatMesh(
      new RoundedBoxGeometry(
        0.43,
        0.045,
        0.40,
        3,
        0.018
      ),
      plastik,
      0,
      0.425,
      0
    )
  );

  // mekanisme di bawah dudukan
  kursi.add(
    buatMesh(
      new RoundedBoxGeometry(
        0.20,
        0.05,
        0.24,
        2,
        0.01
      ),
      plastik,
      0,
      0.39,
      0
    )
  );

  // ==========================================================
  // 3. TIANG PENYANGGA TENGAH / GAS LIFT
  // ==========================================================

  // tabung bagian luar
  kursi.add(
    pipa(
      0.037,
      0.23,
      plastik,
      0,
      0.205,
      0
    )
  );

  // silinder bagian dalam
  kursi.add(
    pipa(
      0.022,
      0.17,
      besi,
      0,
      0.325,
      0
    )
  );

  // pelindung bagian atas gas lift
  kursi.add(
    pipa(
      0.032,
      0.055,
      plastik,
      0,
      0.365,
      0
    )
  );

  // ==========================================================
  // 4. KAKI BINTANG LIMA CABANG
  // ==========================================================

  kursi.add(
    pipa(
      0.058,
      0.065,
      plastik,
      0,
      0.105,
      0
    )
  );

  const jumlahKaki = 5;
  const radiusKaki = 0.29;

  const geoRoda = new THREE.CylinderGeometry(
    0.027,
    0.027,
    0.018,
    16
  );

  const geoPoros = new THREE.CylinderGeometry(
    0.012,
    0.012,
    0.065,
    12
  );

  for (let i = 0; i < jumlahKaki; i++) {
    const kaki = new THREE.Group();

    // setiap cabang berjarak 72 derajat
    kaki.rotation.y =
      i * Math.PI * 2 / jumlahKaki;

    // cabang kaki sedikit menurun ke arah roda
    kaki.add(
      pipaLengkung(
        [
          [0, 0.115, 0.025],
          [0, 0.112, 0.10],
          [0, 0.088, 0.20],
          [0, 0.075, radiusKaki],
        ],
        0.023,
        plastik,
        false,
        24
      )
    );

    // penghubung antara kaki dan roda
    kaki.add(
      pipa(
        0.022,
        0.045,
        plastik,
        0,
        0.062,
        radiusKaki
      )
    );

    // poros roda
    const poros = buatMesh(
      geoPoros,
      besi,
      0,
      0.027,
      radiusKaki
    );

    poros.rotation.z = Math.PI / 2;
    kaki.add(poros);

    // roda caster ganda
    for (const sisi of [-1, 1]) {
      const roda = buatMesh(
        geoRoda,
        karet,
        sisi * 0.023,
        0.027,
        radiusKaki
      );

      roda.rotation.z = Math.PI / 2;

      kaki.add(roda);
    }

    kursi.add(kaki);
  }

  // ==========================================================
  // 5. SANDARAN KURSI
  // ==========================================================

  const sandaran = new THREE.Group();

  sandaran.position.set(
    0,
    tinggiDudukan - 0.01,
    0.19
  );

  sandaran.rotation.x =
    THREE.MathUtils.degToRad(15);

  const t = tinggiSandaran;

  // profil lebar sandaran dari bawah ke atas
  function lebarSandaran(y) {
    const u = y / t;

    return 0.18 + 0.035 * Math.sin(
      Math.PI * u * 0.7
    );
  }

  // lengkungan mengikuti punggung
  function lengkungSandaran(y) {
    return -0.035 * Math.sin(
      Math.PI * y / t
    );
  }

  // rangka kiri dan kanan
  for (const sisi of [-1, 1]) {
    const titik = [];

    for (let i = 0; i <= 8; i++) {
      const y = t * i / 8;

      titik.push([
        sisi * lebarSandaran(y),
        y,
        lengkungSandaran(y),
      ]);
    }

    sandaran.add(
      pipaLengkung(
        titik,
        0.019,
        plastik
      )
    );
  }

  // rangka horizontal atas dan bawah
  for (const y of [0, t]) {
    const w = lebarSandaran(y);

    sandaran.add(
      pipaLengkung(
        [
          [-w, y, lengkungSandaran(y)],
          [-w / 2, y, -0.012],
          [0, y, -0.018],
          [w / 2, y, -0.012],
          [w, y, lengkungSandaran(y)],
        ],
        0.019,
        plastik
      )
    );
  }

  // menutup sambungan rangka pada keempat sudut sandaran
const geoSambungan = new THREE.SphereGeometry(
  0.020,
  16,
  12
);

for (const y of [0, t]) {
  const w = lebarSandaran(y);
  const z = lengkungSandaran(y);

  for (const sisi of [-1, 1]) {
    sandaran.add(
      buatMesh(
        geoSambungan,
        plastik,
        sisi * w,
        y,
        z
      )
    );
  }
}
  // ==========================================================
  // 6. CELAH HORIZONTAL PADA SANDARAN
  // ==========================================================

  const jumlahBilah = 11;

  for (let i = 0; i < jumlahBilah; i++) {
    const y = 0.045 + i * 0.041;

    const w = lebarSandaran(y);
    const z = lengkungSandaran(y);

    sandaran.add(
      pipaLengkung(
        [
          [-w, y, z],
          [-w / 2, y, z - 0.012],
          [0, y, z - 0.018],
          [w / 2, y, z - 0.012],
          [w, y, z],
        ],
        0.011,
        plastik,
        false,
        20
      )
    );
  }

  kursi.add(sandaran);

  // sambungan sandaran dengan alas dudukan
  kursi.add(
    buatMesh(
      new RoundedBoxGeometry(
        0.32,
        0.10,
        0.045,
        2,
        0.012
      ),
      plastik,
      0,
      0.445,
      0.19
    )
  );

  // ==========================================================
  // 7. ARMREST KIRI DAN KANAN
  // ==========================================================

  for (const sisi of [-1, 1]) {
    const x = sisi * 0.245;

    const titikArmrest = [
      [x, 0.47, 0.08],
      [x, 0.55, -0.13],
      [x, 0.64, -0.15],
      [x, 0.67, -0.06],
      [x, 0.67, 0.09],
      [x, 0.60, 0.19],
      [x, 0.48, 0.17],
    ];

    kursi.add(
      pipaLengkung(
        titikArmrest,
        0.019,
        plastik,
        true,
        48
      )
    );

    // sambungan armrest ke alas
    kursi.add(
      buatMesh(
        new RoundedBoxGeometry(
          0.065,
          0.065,
          0.15,
          2,
          0.012
        ),
        plastik,
        sisi * 0.215,
        0.465,
        0.095
      )
    );
  }

  // ==========================================================
  // 8. TUAS PENGATUR TINGGI
  // ==========================================================

  kursi.add(
    pipaLengkung(
      [
        [0.08, 0.395, 0.02],
        [0.19, 0.385, 0.02],
        [0.245, 0.40, 0.02],
      ],
      0.006,
      besi,
      false,
      12
    )
  );

  kursi.add(
    buatMesh(
      new RoundedBoxGeometry(
        0.065,
        0.025,
        0.035,
        2,
        0.009
      ),
      plastik,
      0.25,
      0.40,
      0.02
    )
  );

  return kursi;
}