// ============================================================
// 💺 KURSIORANYE.JS — PEMILIK: DELLA
// ------------------------------------------------------------
// Model kursi dosen berdasarkan foto ruang kelas IF-105.
//
// Titik pusat: tengah bawah kursi, di lantai.
// Arah: menghadap -Z, sandaran di sisi +Z.
// ============================================================

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { UKURAN } from '../shared/ukuran.js';
import {
  buatMaterial,
  muatTekstur,
  WARNA,
} from '../shared/materials.js';

function buatMesh(geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material);

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  return mesh;
}

// Membuat jalur dengan belokan membulat
function jalurLengkung(titik, radius, tertutup = false) {
  const points = titik.map(p => new THREE.Vector3(...p));
  const path = new THREE.CurvePath();
  const n = points.length;

  const masuk = [];
  const keluar = [];

  for (let i = 0; i < n; i++) {
    const p = points[i];

    if (!tertutup && (i === 0 || i === n - 1)) {
      masuk.push(p.clone());
      keluar.push(p.clone());
      continue;
    }

    const prev = points[(i - 1 + n) % n];
    const next = points[(i + 1) % n];

    const jarak = Math.min(
      radius,
      p.distanceTo(prev) * 0.45,
      p.distanceTo(next) * 0.45
    );

    masuk.push(
      p.clone().add(
        prev.clone().sub(p).normalize().multiplyScalar(jarak)
      )
    );

    keluar.push(
      p.clone().add(
        next.clone().sub(p).normalize().multiplyScalar(jarak)
      )
    );
  }

  const batas = tertutup ? n : n - 1;

  for (let i = 0; i < batas; i++) {
    const j = (i + 1) % n;

    path.add(
      new THREE.LineCurve3(keluar[i], masuk[j])
    );

    if (masuk[j].distanceTo(keluar[j]) > 0.00001) {
      path.add(
        new THREE.QuadraticBezierCurve3(
          masuk[j],
          points[j],
          keluar[j]
        )
      );
    }
  }

  return path;
}

function buatPipaLengkung(
  titik,
  radius,
  radiusBelokan,
  material,
  tertutup = false
) {
  const path = jalurLengkung(
    titik,
    radiusBelokan,
    tertutup
  );

  const geometry = new THREE.TubeGeometry(
    path,
    80,
    radius,
    12,
    tertutup
  );

  return buatMesh(geometry, material);
}

// tekstur serat kain sintetis
function buatTeksturKain() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;

  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#d8d8d8';
  ctx.fillRect(0, 0, 64, 64);

  // serat horizontal
  for (let y = 0; y < 64; y += 8) {
    ctx.fillStyle = '#b0b0b0';
    ctx.fillRect(0, y, 64, 3);

    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(0, y + 3, 64, 2);
  }

  // serat vertikal
  for (let x = 0; x < 64; x += 8) {
    ctx.fillStyle = 'rgba(80, 80, 80, 0.15)';
    ctx.fillRect(x, 0, 2, 64);
  }

  const tekstur = new THREE.CanvasTexture(canvas);

  tekstur.colorSpace = THREE.SRGBColorSpace;
  tekstur.wrapS = THREE.RepeatWrapping;
  tekstur.wrapT = THREE.RepeatWrapping;
  tekstur.repeat.set(12, 12);
  tekstur.anisotropy = 4;

  return tekstur;
}

// ============================================================
// MODEL KURSI ORANYE
// ============================================================

export function buatKursiOranye() {
  const kursi = new THREE.Group();
  kursi.name = 'Kursi Oranye Dosen';

  const { tinggiDudukan } = UKURAN.kursi;

  const lebar = 0.55;
  const kedalaman = 0.50;
  const tebalDudukan = 0.075;
  const tinggiSandaran = 0.49;

  const r = 0.014;
  const bawahDudukan = tinggiDudukan - tebalDudukan / 2;

  // ==========================================================
  // 1. MATERIAL
  // ==========================================================

  const oranye = buatMaterial({
    warna: WARNA.oranye,
    roughness: 0.65,
    metalness: 0,
  });

  oranye.map = buatTeksturKain();

  const jokHitam = buatMaterial({
    warna: 0x202024,
    roughness: 0.72,
    metalness: 0,
  });

  const plastik = buatMaterial({
    warna: 0x252527,
    roughness: 0.42,
    metalness: 0,
  });

  const besi = buatMaterial({
    warna: 0xd6d9de,
    metalness: 0.95,
    roughness: 0.24,
  });

  // menggunakan kembali tekstur chrome dari kursi besi
  const roughnessBesi = muatTekstur(
    'textures/kursi/besi.jpg'
  );

  roughnessBesi.colorSpace = THREE.NoColorSpace;
  besi.roughnessMap = roughnessBesi;

  const refleksi = muatTekstur(
    'textures/kursi/refleksi.jpg'
  );

  refleksi.mapping = THREE.EquirectangularReflectionMapping;
  refleksi.wrapS = THREE.ClampToEdgeWrapping;
  refleksi.wrapT = THREE.ClampToEdgeWrapping;
  refleksi.needsUpdate = true;

  besi.envMap = refleksi;
  besi.envMapIntensity = 1.2;

  // ==========================================================
  // 2. DUDUKAN HITAM
  // ==========================================================

  const geoDudukan = new RoundedBoxGeometry(
    lebar - 0.055,
    tebalDudukan,
    kedalaman - 0.035,
    4,
    0.035
  );

  kursi.add(
    buatMesh(
      geoDudukan,
      jokHitam,
      0,
      tinggiDudukan,
      0
    )
  );

  // alas penyangga dudukan
  const geoAlas = new RoundedBoxGeometry(
    lebar - 0.09,
    0.035,
    kedalaman - 0.09,
    2,
    0.012
  );

  kursi.add(
    buatMesh(
      geoAlas,
      plastik,
      0,
      bawahDudukan - 0.01,
      0
    )
  );

  // ==========================================================
  // 3. RANGKA CANTILEVER CHROME
  // ==========================================================

  const xRangka = lebar / 2 - 0.045;
  const zDepan = -kedalaman / 2 + 0.035;
  const zBelakang = kedalaman / 2 + 0.035;
  const yLantai = r + 0.003;

  // satu rangka besi berbentuk U
  const titikRangka = [
    [-xRangka, bawahDudukan, zDepan],
    [-xRangka, yLantai, zDepan - 0.025],
    [-xRangka, yLantai, zBelakang],
    [xRangka, yLantai, zBelakang],
    [xRangka, yLantai, zDepan - 0.025],
    [xRangka, bawahDudukan, zDepan],
  ];

  kursi.add(
    buatPipaLengkung(
      titikRangka,
      r,
      0.055,
      besi
    )
  );

  // rangka horizontal di bawah jok
  for (const sisi of [-1, 1]) {
    const x = sisi * xRangka;

    kursi.add(
      buatPipaLengkung(
        [
          [x, bawahDudukan, zDepan],
          [x, bawahDudukan, zBelakang - 0.07],
        ],
        r,
        0.03,
        besi
      )
    );
  }

  // pelindung rangka yang bersentuhan dengan lantai
  for (const x of [-xRangka, xRangka]) {
    for (const z of [-0.13, 0.21]) {
      kursi.add(
        buatMesh(
          new RoundedBoxGeometry(
            0.035,
            0.022,
            0.055,
            2,
            0.007
          ),
          plastik,
          x,
          0.011,
          z
        )
      );
    }
  }

  // ==========================================================
  // 4. SANDARAN ORANYE MELENGKUNG
  // ==========================================================

  const sandaran = new THREE.Group();

  sandaran.position.set(
    0,
    tinggiDudukan - 0.005,
    kedalaman / 2 - 0.045
  );

  sandaran.rotation.x = THREE.MathUtils.degToRad(15);

  const t = tinggiSandaran;
  const w = 0.23;

  // profil dua dimensi sandaran
  const profil = new THREE.Shape();

  profil.moveTo(-0.14, 0);

  profil.quadraticCurveTo(
    -0.19, 0,
    -0.19, 0.065
  );

  profil.lineTo(-w, t - 0.045);

  profil.quadraticCurveTo(
    -w - 0.004, t,
    -w + 0.035, t
  );

  profil.lineTo(w - 0.035, t);

  profil.quadraticCurveTo(
    w + 0.004, t,
    w, t - 0.045
  );

  profil.lineTo(0.19, 0.065);

  profil.quadraticCurveTo(
    0.19, 0,
    0.14, 0
  );

  profil.closePath();

  // lengkungan sandaran mengikuti bentuk punggung
  function lengkungPunggung(y) {
    const u = THREE.MathUtils.clamp(y / t, 0, 1);

    return -0.045 * Math.sin(Math.PI * u);
  }

  const geoSandaran = new THREE.ExtrudeGeometry(
    profil,
    {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 3,
      curveSegments: 12,
      steps: 1,
    }
  );

  geoSandaran.translate(0, 0, -0.009);

  // deformasi vertex untuk memberi lengkungan
  const posisi = geoSandaran.attributes.position;

  for (let i = 0; i < posisi.count; i++) {
    const y = posisi.getY(i);

    posisi.setZ(
      i,
      posisi.getZ(i) + lengkungPunggung(y)
    );
  }

  posisi.needsUpdate = true;

  geoSandaran.computeVertexNormals();
  geoSandaran.computeBoundingBox();
  geoSandaran.computeBoundingSphere();

  sandaran.add(
    buatMesh(geoSandaran, oranye)
  );

  // rangka plastik mengelilingi sandaran
  const titikProfil = profil.getPoints(8);

  // menghindari titik awal dan akhir yang sama
  if (
    titikProfil[0].distanceTo(
      titikProfil[titikProfil.length - 1]
    ) < 0.00001
  ) {
    titikProfil.pop();
  }

  const titik3D = titikProfil.map(p =>
    new THREE.Vector3(
      p.x,
      p.y,
      lengkungPunggung(p.y)
    )
  );

  const jalurSandaran = new THREE.CatmullRomCurve3(
    titik3D,
    true,
    'centripetal'
  );

  const geoRangkaSandaran = new THREE.TubeGeometry(
    jalurSandaran,
    96,
    0.012,
    10,
    true
  );

  sandaran.add(
    buatMesh(
      geoRangkaSandaran,
      plastik
    )
  );

  kursi.add(sandaran);

  // ==========================================================
  // 5. DUA SANDARAN TANGAN / ARMREST
  // ==========================================================

  for (const sisi of [-1, 1]) {
    const x = sisi * (lebar / 2 - 0.025);

    const titikArmrest = [
      [x, tinggiDudukan, -0.02],
      [x, tinggiDudukan + 0.11, -0.17],
      [x, tinggiDudukan + 0.20, -0.12],
      [x, tinggiDudukan + 0.21, 0.08],
      [x, tinggiDudukan + 0.14, 0.20],
      [x, tinggiDudukan + 0.015, 0.21],
      [x, tinggiDudukan - 0.015, 0.12],
    ];

    kursi.add(
      buatPipaLengkung(
        titikArmrest,
        0.018,
        0.055,
        plastik,
        true
      )
    );

    // sambungan armrest ke alas jok
    kursi.add(
      buatMesh(
        new RoundedBoxGeometry(
          0.05,
          0.045,
          0.12,
          2,
          0.01
        ),
        plastik,
        sisi * (lebar / 2 - 0.055),
        bawahDudukan,
        0.07
      )
    );
  }

  // penyangga antara sandaran dan alas dudukan
  kursi.add(
    buatMesh(
      new RoundedBoxGeometry(
        0.30,
        0.08,
        0.035,
        2,
        0.01
      ),
      plastik,
      0,
      tinggiDudukan - 0.025,
      kedalaman / 2 - 0.055
    )
  );

  return kursi;
}