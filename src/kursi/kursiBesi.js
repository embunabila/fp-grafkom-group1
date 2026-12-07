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
import {
  buatMaterial,
  muatTekstur,
  WARNA,
} from '../shared/materials.js';
import { pipa } from '../shared/helpers.js';
import {
  tinggiLantaiAuditorium,
  buatColliderAuditorium,
  colliderBertabrakan,
} from '../shared/layoutAuditorium.js';

let teksturKursi = null;

function ambilTeksturKursi() {
  if (teksturKursi) {
    return teksturKursi;
  }

  const jokSandaran = muatTekstur(
    'textures/kursi/jok-grain.jpg',
    2.5,
    2.5
  );

  const jokDudukan = muatTekstur(
    'textures/kursi/jok-grain.jpg',
    2,
    2
  );

  const bumpSandaran = muatTekstur(
    'textures/kursi/jok-grain-bump.png',
    2.5,
    2.5
  );

  bumpSandaran.colorSpace = THREE.NoColorSpace;

  const bumpDudukan = muatTekstur(
    'textures/kursi/jok-grain-bump.png',
    2,
    2
  );

  bumpDudukan.colorSpace = THREE.NoColorSpace;

  const roughnessBesi = muatTekstur(
    'textures/kursi/besi.jpg'
  );

  roughnessBesi.colorSpace = THREE.NoColorSpace;

  const refleksiBesi = muatTekstur(
    'textures/kursi/refleksi.jpg'
  );

  refleksiBesi.mapping =
    THREE.EquirectangularReflectionMapping;

  refleksiBesi.wrapS = THREE.ClampToEdgeWrapping;
  refleksiBesi.wrapT = THREE.ClampToEdgeWrapping;
  refleksiBesi.needsUpdate = true;

  teksturKursi = {
    jokSandaran,
    jokDudukan,
    bumpSandaran,
    bumpDudukan,
    roughnessBesi,
    refleksiBesi,
  };

  return teksturKursi;
}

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

  // ==========================================================
// MATERIAL DAN TEKSTUR KURSI
// ==========================================================

const tekstur = ambilTeksturKursi();

// jok sandaran cokelat tua
const jok = buatMaterial({
  warna: 0xffffff,
  roughness: 0.38,
  metalness: 0,
});

jok.map = tekstur.jokSandaran;
jok.bumpMap = tekstur.bumpSandaran;
jok.bumpScale = 0.003;

// bantalan dudukan
const dudukan = buatMaterial({
  warna: 0xe0e0e0,
  roughness: 0.42,
  metalness: 0,
});

dudukan.map = tekstur.jokDudukan;
dudukan.bumpMap = tekstur.bumpDudukan;
dudukan.bumpScale = 0.004;

// rangka besi chrome
const besi = buatMaterial({
  warna: 0xd6d9de,
  metalness: 0.95,
  roughness: 0.24,
});

besi.roughnessMap = tekstur.roughnessBesi;
besi.envMap = tekstur.refleksiBesi;
besi.envMapIntensity = 1.2;

// penutup kaki kursi
const karet = buatMaterial({
  warna: WARNA.hitam,
  roughness: 0.95,
  metalness: 0,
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
/**
 * Pasang interaksi geser ke SATU kursi.
 * Dipanggil oleh tataLetak setelah clone.
 *
 * Klik pertama  : kursi bergeser.
 * Klik berikutnya: kembali ke posisi awal.
 */
export function aktifkanGeserKursi(kursi) {
  const posisiAwal = kursi.position.clone();

  const durasi = 350;
  const jarakGeser = 0.15;
  const margin = 0.015;

  let digeser = false;
  let animasi = null;
  let offset = null;

  function cariOffset() {
    const {
      lebar,
      panjang,
    } = UKURAN.ruangan;

    const batasKursi =
      buatColliderAuditorium(kursi);

    if (!batasKursi) {
      return null;
    }

    const theta = kursi.rotation.y;

    // Arah belakang mengikuti rotasi kursi.

    const belakang = new THREE.Vector3(
      Math.sin(theta),
      0,
      Math.cos(theta)
    );

    // Arah samping mengikuti rotasi kursi.

    const samping = new THREE.Vector3(
      Math.cos(theta),
      0,
      -Math.sin(theta)
    );

    const daftarCollider = [];

    if (kursi.parent) {
      for (const objek of kursi.parent.children) {
        if (
          objek === kursi ||
          !objek.visible
        ) {
          continue;
        }

        const collider =
          buatColliderAuditorium(objek);

        if (collider) {
          daftarCollider.push(collider);
        }
      }
    }

    // Memastikan kursi tetap berada
    // pada undakan yang sama.

    function masihDiUndakan(batas) {
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const x =
            batas.x +
            sx * batas.hx * batas.ux +
            sz * batas.hz * batas.vx;

          const z =
            batas.z +
            sx * batas.hx * batas.uz +
            sz * batas.hz * batas.vz;

          // Batas ruangan dan panel samping.

          if (
            x < 0.24 ||
            x > lebar - 0.24 ||
            z < margin ||
            z > panjang - margin
          ) {
            return false;
          }

          for (const dz of [-margin, margin]) {
            const tinggiLantai =
              tinggiLantaiAuditorium(
                x,
                z + dz
              );

            if (
              Math.abs(
                tinggiLantai - posisiAwal.y
              ) > 0.001
            ) {
              return false;
            }
          }
        }
      }

      return true;
    }

    // Memeriksa seluruh lintasan pergeseran.

    function aman(arah, jarak) {
      const jumlahLangkah = Math.max(
        1,
        Math.ceil(jarak / 0.025)
      );

      for (
        let i = 1;
        i <= jumlahLangkah;
        i++
      ) {
        const d =
          jarak * i / jumlahLangkah;

        const tujuan = {
          ...batasKursi,

          x:
            batasKursi.x +
            arah.x * d,

          z:
            batasKursi.z +
            arah.z * d,
        };

        if (!masihDiUndakan(tujuan)) {
          return false;
        }

        for (const collider of daftarCollider) {
          if (
            colliderBertabrakan(
              tujuan,
              collider
            )
          ) {
            return false;
          }
        }
      }

      return true;
    }

    // Prioritas pertama:
    // geser ke belakang relatif terhadap kursi.

    for (const jarak of [0.15, 0.12, 0.09]) {
      if (aman(belakang, jarak)) {
        return belakang.clone()
          .multiplyScalar(jarak);
      }
    }

    // Prioritas kedua:
    // geser ke samping jika belakang sempit.

    for (const arah of [1, -1]) {
      const v = samping.clone()
        .multiplyScalar(arah);

      if (aman(v, jarakGeser)) {
        return v.multiplyScalar(jarakGeser);
      }
    }

    return null;
  }

  // ========================================================
  // ANIMASI SMOOTHSTEP
  // ========================================================

  function animasikan(tujuan) {
    if (animasi !== null) {
      cancelAnimationFrame(animasi);
    }

    const dari = kursi.position.clone();

    const waktuMulai = performance.now();

    function update(waktu) {
      const t = THREE.MathUtils.clamp(
        (waktu - waktuMulai) / durasi,
        0,
        1
      );

      const easing =
        t * t * (3 - 2 * t);

      kursi.position.lerpVectors(
        dari,
        tujuan,
        easing
      );

      if (t < 1) {
        animasi =
          requestAnimationFrame(update);
      } else {
        kursi.position.copy(tujuan);

        animasi = null;

        if (!digeser) {
          offset = null;
        }
      }
    }

    animasi =
      requestAnimationFrame(update);
  }

  kursi.userData.onClick = () => {
    if (!offset) {
      offset = cariOffset();
    }

    if (!offset) {
      return;
    }

    digeser = !digeser;

    const tujuan = posisiAwal.clone();

    if (digeser) {
      tujuan.add(offset);
    }

    animasikan(tujuan);
  };
}