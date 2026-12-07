// ============================================================
// 🎥 KAMERA.JS — PEMILIK: DELLA
// ------------------------------------------------------------
// Mode ORBIT : drag mouse dan scroll.
// Mode JALAN : PointerLockControls dan WASD.
//
// F   : ganti mode kamera
// Esc : kembali ke orbit
//
// Kamera dibatasi oleh dinding, plafon, dan lantai berundak.
// ============================================================

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { UKURAN } from '../shared/ukuran.js';

const JARAK_AMAN = 0.25;
const TINGGI_MATA = 1.65;
const KECEPATAN_JALAN = 1.8;
const KECEPATAN_CEPAT = 3.0;

// collision detection
const RADIUS_PENGGUNA = 0.20;
const LANGKAH_MAKSIMUM = 0.04;
const KEHALUSAN_UNDAKAN = 12;

// ============================================================
// 1. PERHITUNGAN TINGGI LANTAI
// ============================================================

function tinggiLantai(z) {
  const awalUndakan = UKURAN.areaDepan.kedalaman;

  const {
    jumlah,
    tinggi,
    kedalaman,
  } = UKURAN.undakan;

  if (z < awalUndakan) {
    return 0;
  }

  const indeks = Math.floor(
    (z - awalUndakan) / kedalaman
  );

  const tingkat = THREE.MathUtils.clamp(
    indeks + 1,
    0,
    jumlah
  );

  return tingkat * tinggi;
}

// ============================================================
// 2. BATAS POSISI KAMERA ORBIT
// ============================================================

function batasiPosisiKamera(camera) {
  const {
    lebar,
    panjang,
    tinggiPlafon,
  } = UKURAN.ruangan;

  const posisi = camera.position;
  const posisiAwal = posisi.clone();

  posisi.x = THREE.MathUtils.clamp(
    posisi.x,
    JARAK_AMAN,
    lebar - JARAK_AMAN
  );

  posisi.z = THREE.MathUtils.clamp(
    posisi.z,
    JARAK_AMAN,
    panjang - JARAK_AMAN
  );

  posisi.y = THREE.MathUtils.clamp(
    posisi.y,
    tinggiLantai(posisi.z + JARAK_AMAN) + JARAK_AMAN,
    tinggiPlafon - JARAK_AMAN
  );

  return !posisi.equals(posisiAwal);
}

// mengambil bounding box setiap furnitur
function ambilBoundingBox(kelas) {
  const daftar = [];

  if (!kelas) {
    return daftar;
  }

  kelas.updateWorldMatrix(true, true);

  for (const objek of kelas.children) {
    if (!objek.visible) {
      continue;
    }

    const batas = new THREE.Box3().setFromObject(objek);

    if (!batas.isEmpty()) {
      daftar.push(batas);
    }
  }

  return daftar;
}

// memeriksa apakah posisi pengguna bertabrakan
function terjadiCollision(x, z, daftarCollider) {
  const lantai = tinggiLantai(z);
  const bawah = lantai + 0.02;
  const atas = lantai + TINGGI_MATA;

  for (const batas of daftarCollider) {

    // objek di atas atau di bawah tubuh pengguna
    if (
      batas.max.y <= bawah ||
      batas.min.y >= atas
    ) {
      continue;
    }

    // titik terdekat pada bounding box
    const dekatX = THREE.MathUtils.clamp(
      x,
      batas.min.x,
      batas.max.x
    );

    const dekatZ = THREE.MathUtils.clamp(
      z,
      batas.min.z,
      batas.max.z
    );

    const dx = x - dekatX;
    const dz = z - dekatZ;

    const jarakKuadrat =
      dx * dx + dz * dz;

    if (
      jarakKuadrat <
      RADIUS_PENGGUNA * RADIUS_PENGGUNA
    ) {
      return true;
    }
  }

  return false;
}

// ============================================================
// 3. PEMBUATAN KAMERA
// ============================================================

export function buatKamera(renderer, kelas = null) {
  const {
    lebar,
    panjang,
    tinggiPlafon,
  } = UKURAN.ruangan;

  const kanvas = renderer.domElement;

  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.05,
    100
  );

  camera.name = 'Kamera Utama IF-105';

  camera.position.set(
    lebar / 2,
    2.9,
    panjang - 1.6
  );

  // ==========================================================
  // 4. ORBIT CONTROLS
  // ==========================================================

  const controls = new OrbitControls(
    camera,
    kanvas
  );

  controls.target.set(
    lebar / 2,
    1.35,
    3.0
  );

  controls.enableDamping = true;
  controls.dampingFactor = 0.08;

  controls.enableRotate = true;
  controls.enableZoom = true;
  controls.enablePan = false;

  controls.rotateSpeed = 0.7;
  controls.zoomSpeed = 0.8;

  controls.minDistance = 0.65;
  controls.maxDistance = 12;

  controls.minPolarAngle = 0.6;
  controls.maxPolarAngle = 1.8;

  controls.minAzimuthAngle = -Infinity;
  controls.maxAzimuthAngle = Infinity;

  const updateOrbit = controls.update.bind(controls);

  // ==========================================================
  // 5. FIRST-PERSON CONTROLS
  // ==========================================================

  const firstPerson = new PointerLockControls(
    camera,
    kanvas
  );

  firstPerson.pointerSpeed = 0.85;

  // membatasi pandangan agar tidak terbalik
  firstPerson.minPolarAngle = 0.15;
  firstPerson.maxPolarAngle = Math.PI - 0.15;

  let mode = 'orbit';
  let menungguLock = false;

  // menyimpan posisi orbit sebelum masuk mode jalan
  const posisiOrbit = new THREE.Vector3();
  const targetOrbit = new THREE.Vector3();

  const tombol = new Set();

  const tombolGerak = [
    'KeyW',
    'KeyA',
    'KeyS',
    'KeyD',
    'ShiftLeft',
    'ShiftRight',
  ];

  const arahDepan = new THREE.Vector3();
  const arahKanan = new THREE.Vector3();
  const arahGerak = new THREE.Vector3();
  const sumbuY = new THREE.Vector3(0, 1, 0);

  let waktuSebelumnya = performance.now();

  // ==========================================================
  // 6. POSISI AWAL MODE JALAN
  // ==========================================================

  function posisiAwalJalan() {
    const x =
    kelas?.userData.spawnJalan?.x ??
    lebar / 2;

  const z =
    kelas?.userData.spawnJalan?.z ??
    panjang - 1.6;

    const y = Math.min(
      tinggiLantai(z) + TINGGI_MATA,
      tinggiPlafon - JARAK_AMAN
    );

    camera.position.set(x, y, z);

    // menghadap ke papan tulis
    camera.lookAt(x, y, z - 1);
  }

  // ==========================================================
  // 7. PERGANTIAN MODE KAMERA
  // ==========================================================

  function gagalPointerLock() {
    if (!menungguLock) {
      return;
    }

    menungguLock = false;
    tombol.clear();

    console.warn('Pointer lock gagal diaktifkan.');
  }

  function setMode(modeBaru) {
    if (modeBaru === 'jalan') {
      if (mode === 'jalan' || menungguLock) {
        return;
      }

      if (typeof kanvas.requestPointerLock !== 'function') {
        console.warn('Browser tidak mendukung Pointer Lock.');
        return;
      }

      menungguLock = true;

      try {
        const permintaan = kanvas.requestPointerLock();

        if (
          permintaan &&
          typeof permintaan.catch === 'function'
        ) {
          permintaan.catch(gagalPointerLock);
        }
      } catch {
        gagalPointerLock();
      }

      return;
    }

    if (
      modeBaru === 'orbit' &&
      mode === 'jalan'
    ) {
      firstPerson.unlock();
    }
  }

  // pointer lock berhasil diaktifkan
  firstPerson.addEventListener('lock', () => {
    posisiOrbit.copy(camera.position);
    targetOrbit.copy(controls.target);

    controls.enabled = false;

    mode = 'jalan';
    menungguLock = false;

    tombol.clear();

    posisiAwalJalan();

    waktuSebelumnya = performance.now();
  });

  // pointer lock dihentikan
  firstPerson.addEventListener('unlock', () => {
    mode = 'orbit';
    menungguLock = false;

    tombol.clear();

    camera.position.copy(posisiOrbit);
    controls.target.copy(targetOrbit);

    controls.enabled = true;

    updateOrbit();

    if (batasiPosisiKamera(camera)) {
      camera.lookAt(controls.target);
    }
  });

  document.addEventListener(
    'pointerlockerror',
    gagalPointerLock
  );

  // ==========================================================
  // 8. INPUT KEYBOARD
  // ==========================================================

  document.addEventListener('keydown', event => {
    if (
      event.target instanceof HTMLElement &&
      event.target.closest(
        'input, textarea, select, [contenteditable]'
      )
    ) {
      return;
    }

    // F untuk mengganti mode
    if (
      event.code === 'KeyF' &&
      !event.repeat &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      event.preventDefault();

      setMode(
        mode === 'orbit'
          ? 'jalan'
          : 'orbit'
      );

      return;
    }

    if (mode !== 'jalan') {
      return;
    }

    if (tombolGerak.includes(event.code)) {
      event.preventDefault();
      tombol.add(event.code);
    }
  });

  document.addEventListener('keyup', event => {
    tombol.delete(event.code);
  });

  // mencegah tombol dianggap terus ditekan
  window.addEventListener('blur', () => {
    tombol.clear();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      tombol.clear();
    }
  });

  // sementara, interaksi klik objek dinonaktifkan
  // saat pointer terkunci dalam mode jalan
  kanvas.addEventListener('click', event => {
    if (
      document.pointerLockElement === kanvas ||
      menungguLock
    ) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);

  // ==========================================================
  // 9. PERGERAKAN FIRST-PERSON
  // ==========================================================

  function updateJalan(delta) {
    if (!firstPerson.isLocked) {
      return false;
    }

    const posisi = camera.position;

    const xAwal = posisi.x;
    const yAwal = posisi.y;
    const zAwal = posisi.z;

    // arah pandangan kamera
    camera.getWorldDirection(arahDepan);

    arahDepan.y = 0;
    arahDepan.normalize();

    arahKanan.crossVectors(
      arahDepan,
      sumbuY
    ).normalize();

    arahGerak.set(0, 0, 0);

    if (tombol.has('KeyW')) {
      arahGerak.add(arahDepan);
    }

    if (tombol.has('KeyS')) {
      arahGerak.sub(arahDepan);
    }

    if (tombol.has('KeyD')) {
      arahGerak.add(arahKanan);
    }

    if (tombol.has('KeyA')) {
      arahGerak.sub(arahKanan);
    }

    // ==========================================================
    // PERGERAKAN DAN COLLISION
    // ==========================================================

    if (arahGerak.lengthSq() > 0 && delta > 0) {

      // kecepatan diagonal tetap konsisten
      arahGerak.normalize();

      const jalanCepat =
        tombol.has('ShiftLeft') ||
        tombol.has('ShiftRight');

      const kecepatan = jalanCepat
        ? KECEPATAN_CEPAT
        : KECEPATAN_JALAN;

      arahGerak.multiplyScalar(
        kecepatan * delta
      );

      // bounding box diperbarui ketika pengguna bergerak
      const daftarCollider = ambilBoundingBox(kelas);

      // membagi gerakan menjadi langkah-langkah kecil
      const jumlahLangkah = Math.max(
        1,
        Math.ceil(
          arahGerak.length() / LANGKAH_MAKSIMUM
        )
      );

      const dx = arahGerak.x / jumlahLangkah;
      const dz = arahGerak.z / jumlahLangkah;

      for (let i = 0; i < jumlahLangkah; i++) {

        // ------------------------------------------------------
        // collision sumbu X
        // ------------------------------------------------------

        const xBaru = THREE.MathUtils.clamp(
          posisi.x + dx,
          JARAK_AMAN,
          lebar - JARAK_AMAN
        );

        if (
          !terjadiCollision(
            xBaru,
            posisi.z,
            daftarCollider
          )
        ) {
          posisi.x = xBaru;
        }

        // ------------------------------------------------------
        // collision sumbu Z
        // ------------------------------------------------------

        const zBaru = THREE.MathUtils.clamp(
          posisi.z + dz,
          JARAK_AMAN,
          panjang - JARAK_AMAN
        );

        if (
          !terjadiCollision(
            posisi.x,
            zBaru,
            daftarCollider
          )
        ) {
          posisi.z = zBaru;
        }
      }
    }

    // ==========================================================
    // TRANSISI KETINGGIAN UNDAKAN
    // ==========================================================

    const targetY = Math.min(
      tinggiLantai(posisi.z) + TINGGI_MATA,
      tinggiPlafon - JARAK_AMAN
    );

    // interpolasi eksponensial
    const alpha =
      1 - Math.exp(-KEHALUSAN_UNDAKAN * delta);

    posisi.y = THREE.MathUtils.lerp(
      posisi.y,
      targetY,
      alpha
    );

    // hentikan interpolasi saat sudah sangat dekat
    if (Math.abs(posisi.y - targetY) < 0.001) {
      posisi.y = targetY;
    }

    return (
      posisi.x !== xAwal ||
      posisi.y !== yAwal ||
      posisi.z !== zAwal
    );
  }

  // ==========================================================
  // 10. UPDATE KAMERA SETIAP FRAME
  // ==========================================================

  controls.update = function(deltaTime) {
    const sekarang = performance.now();

    const delta = Math.min(
      Math.max(
        (sekarang - waktuSebelumnya) / 1000,
        0
      ),
      0.05
    );

    waktuSebelumnya = sekarang;

    if (mode === 'jalan') {
      return updateJalan(delta);
    }

    const berubah = updateOrbit(deltaTime);
    const dikoreksi = batasiPosisiKamera(camera);

    if (dikoreksi) {
      camera.lookAt(controls.target);
    }

    return berubah || dikoreksi;
  };

  controls.update();

  // ==========================================================
  // 11. RESPONSIVE CAMERA
  // ==========================================================

  window.addEventListener('resize', () => {
    camera.aspect =
      window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();
  });

  return {
    camera,
    controls,
    firstPerson,
    setMode,
    getMode: () => mode,
  };
}