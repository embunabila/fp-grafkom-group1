// ============================================================
// 💺 KURSIBESI.JS — PEMILIK: DELLA
// ------------------------------------------------------------
// Membuat SATU kursi mahasiswa berdasarkan foto kelas IF-105.
// Diperbanyak di tataLetak/susunKelas.js (Nayla).
//
// Titik pusat: tengah bawah kursi, di lantai.
// Arah: kursi menghadap -Z, sandaran di sisi +Z.
//
// TODO:
//   [ ] Sesuaikan ukuran dengan hasil pengukuran asli
//   [ ] Tambahkan tekstur jok
//   [x] Sandaran miring ke belakang
//   [x] Rangka besi melengkung
//   [x] Interaksi geser kursi
// ============================================================

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial, WARNA } from '../shared/materials.js';
import { pipa } from '../shared/helpers.js';

// membuat mesh dengan pengaturan bayangan
function buatMesh(geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material);

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  return mesh;
}

// membuat pipa yang menghubungkan dua titik
function pipaAntarTitik(awal, akhir, radius, material) {
  const a = new THREE.Vector3(...awal);
  const b = new THREE.Vector3(...akhir);

  const arah = new THREE.Vector3().subVectors(b, a);
  const panjang = arah.length();
  const tengah = a.clone().add(b).multiplyScalar(0.5);

  const mesh = pipa(
    radius,
    panjang,
    material,
    tengah.x,
    tengah.y,
    tengah.z
  );

  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    arah.normalize()
  );

  return mesh;
}

// profil sandaran dengan sudut membulat
function profilSandaran(lebar, tinggi, cekungan = false) {
  const shape = new THREE.Shape();

  const x = lebar / 2;
  const bawah = x - 0.018;
  const r = 0.035;

  shape.moveTo(0, 0);

  // bagian bawah kanan
  shape.lineTo(bawah - r, 0);
  shape.quadraticCurveTo(bawah, 0, bawah, r);

  // sisi kanan
  shape.lineTo(x, tinggi - r);
  shape.quadraticCurveTo(x, tinggi, x - r, tinggi);

  // bagian atas sandaran
  if (cekungan) {
    shape.lineTo(0.075, tinggi);

    shape.quadraticCurveTo(
      0,
      tinggi - 0.044,
      -0.075,
      tinggi
    );
  }

  shape.lineTo(-x + r, tinggi);

  // sisi kiri
  shape.quadraticCurveTo(-x, tinggi, -x, tinggi - r);
  shape.lineTo(-bawah, r);
  shape.quadraticCurveTo(-bawah, 0, -bawah + r, 0);

  shape.lineTo(0, 0);
  shape.closePath();

  return shape;
}

// mengubah profil 2D menjadi jalur pipa 3D
function buatRangkaSandaran(shape, radius, material) {
  const jalur = new THREE.CurvePath();

  function titik3D(titik) {
    return new THREE.Vector3(titik.x, titik.y, 0);
  }

  for (const kurva of shape.curves) {
    if (kurva instanceof THREE.LineCurve) {
      jalur.add(
        new THREE.LineCurve3(
          titik3D(kurva.v1),
          titik3D(kurva.v2)
        )
      );
    } else if (kurva instanceof THREE.QuadraticBezierCurve) {
      jalur.add(
        new THREE.QuadraticBezierCurve3(
          titik3D(kurva.v0),
          titik3D(kurva.v1),
          titik3D(kurva.v2)
        )
      );
    }
  }

  const geometry = new THREE.TubeGeometry(
    jalur,
    64,
    radius,
    8,
    true
  );

  return buatMesh(geometry, material);
}

export function buatKursiBesi() {
  const kursi = new THREE.Group();
  kursi.name = 'Kursi Besi Mahasiswa';

  const {
    tinggiDudukan,
    lebar,
    kedalaman,
    tinggiSandaran,
    diameterPipa,
  } = UKURAN.kursi;

  const r = diameterPipa / 2;

  // material
  const jok = buatMaterial({
    warna: WARNA.jok,
    roughness: 0.48,
  });

  const dudukan = buatMaterial({
    warna: 0x29201e,
    roughness: 0.45,
  });

  const besi = buatMaterial({
    warna: 0xc2c6cb,
    metalness: 0.6,
    roughness: 0.25,
  });

  const karet = buatMaterial({
    warna: WARNA.hitam,
    roughness: 0.9,
  });

  // ==========================================================
  // 1. DUDUKAN KURSI
  // ==========================================================

  const tebalDudukan = 0.05;
  const bawahDudukan = tinggiDudukan - tebalDudukan / 2;

  const geoDudukan = new RoundedBoxGeometry(
    lebar,
    tebalDudukan,
    kedalaman,
    2,
    0.018
  );

  kursi.add(
    buatMesh(
      geoDudukan,
      dudukan,
      0,
      tinggiDudukan,
      0
    )
  );

  // ==========================================================
  // 2. EMPAT KAKI BESI
  // ==========================================================

  const tinggiKaret = 0.024;

  for (const sisi of [-1, 1]) {
    for (const depanBelakang of [-1, 1]) {

      // posisi ujung atas kaki
      const xAtas = sisi * (lebar / 2 - 0.045);
      const zAtas = depanBelakang * (kedalaman / 2 - 0.04);

      // posisi bawah dibuat lebih lebar
      const xBawah = sisi * (lebar / 2 - 0.012);

      const zBawah =
        depanBelakang === -1
          ? -kedalaman / 2
          : kedalaman / 2 + 0.025;

      const titikBawah = [
        xBawah,
        0.019,
        zBawah,
      ];

      const titikAtas = [
        xAtas,
        bawahDudukan,
        zAtas,
      ];

      kursi.add(
        pipaAntarTitik(
          titikBawah,
          titikAtas,
          r,
          besi
        )
      );

      // penutup karet pada kaki
      kursi.add(
        pipa(
          r + 0.002,
          tinggiKaret,
          karet,
          xBawah,
          tinggiKaret / 2,
          zBawah
        )
      );
    }
  }

  // ==========================================================
  // 3. RANGKA PENYANGGA DI BAWAH DUDUKAN
  // ==========================================================

  for (const sisi of [-1, 1]) {
    const x = sisi * (lebar / 2 - 0.045);

    kursi.add(
      pipaAntarTitik(
        [x, bawahDudukan, -kedalaman / 2 + 0.04],
        [x, bawahDudukan, kedalaman / 2 - 0.04],
        r,
        besi
      )
    );
  }

  // ==========================================================
  // 4. SANDARAN KURSI
  // ==========================================================

  const sandaran = new THREE.Group();
  sandaran.name = 'Sandaran Kursi';

  sandaran.position.set(
    0,
    tinggiDudukan - 0.01,
    kedalaman / 2 - 0.04
  );

  // rotasi positif X membuat bagian atas miring ke +Z
  sandaran.rotation.x = THREE.MathUtils.degToRad(12);

  const lebarRangka = lebar - 2 * r;
  const tinggiRangka = tinggiSandaran;

  // rangka chrome mengelilingi sandaran
  const profilRangka = profilSandaran(
    lebarRangka,
    tinggiRangka
  );

  sandaran.add(
    buatRangkaSandaran(
      profilRangka,
      r,
      besi
    )
  );

  // bantalan sandaran sedikit lebih kecil dari rangka
  const lebarJok = lebarRangka - 0.014;
  const tinggiJok = tinggiRangka - 0.014;

  const profilJok = profilSandaran(
    lebarJok,
    tinggiJok,
    true
  );

  const geoSandaran = new THREE.ExtrudeGeometry(
    profilJok,
    {
      depth: 0.02,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
      curveSegments: 8,
      steps: 1,
    }
  );

  // pusatkan ketebalan jok terhadap rangka
  geoSandaran.translate(0, 0.007, -0.01);

  sandaran.add(
    buatMesh(geoSandaran, jok)
  );

  // ==========================================================
  // 5. BAUT PADA BAGIAN BELAKANG
  // ==========================================================

  const geoBaut = new THREE.SphereGeometry(
    0.004,
    8,
    6
  );

  for (const x of [
    -lebarJok / 2 + 0.04,
    lebarJok / 2 - 0.04,
  ]) {
    for (const y of [
      0.045,
      tinggiJok - 0.04,
    ]) {
      sandaran.add(
        buatMesh(
          geoBaut,
          besi,
          x,
          y,
          0.016
        )
      );
    }
  }

  // label kecil pada bagian belakang sandaran
  const geoLabel = new RoundedBoxGeometry(
    0.055,
    0.012,
    0.003,
    1,
    0.001
  );

  sandaran.add(
    buatMesh(
      geoLabel,
      besi,
      0,
      tinggiJok - 0.075,
      0.016
    )
  );

  kursi.add(sandaran);

  return kursi;
}

/**
 * Pasang interaksi geser ke SATU kursi.
 * Dipanggil oleh tataLetak SETELAH clone.
 *
 * Klik → kursi mundur sedikit.
 * Klik lagi → kembali ke posisi awal.
 */
export function aktifkanGeserKursi(kursi) {
  const zAwal = kursi.position.z;
  let digeser = false;

  kursi.userData.onClick = () => {
    digeser = !digeser;
    kursi.position.z = digeser ? zAwal + 0.25 : zAwal;
  };
}