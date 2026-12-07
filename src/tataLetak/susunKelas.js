import * as THREE from 'three';

import { UKURAN } from '../shared/ukuran.js';
import { box } from '../shared/helpers.js';
import { buatMaterial } from '../shared/materials.js';

import {
  posisiBaris,
  posisiJendelaBelakang,
} from '../ruangan/ruangan.js';
import { buatJendela } from '../ruangan/jendela.js';
import { buatPintu } from '../ruangan/pintu.js';
import { buatLampuPlafon } from '../ruangan/lampuPlafon.js';

import { buatMejaPutih } from '../meja/mejaPutih.js';
import { buatMejaDosen } from '../meja/mejaDosen.js';

import {
  buatKursiBesi,
  aktifkanGeserKursi,
} from '../kursi/kursiBesi.js';

import { buatKursiOranye } from '../kursi/kursiOranye.js';

import { buatTV } from '../elektronik/tv.js';
import { buatPapanTulis } from '../elektronik/papanTulis.js';
import { buatMonitor } from '../elektronik/monitor.js';
import { buatAC } from '../elektronik/ac.js';

import {
  AUDITORIUM,
  layoutAuditorium,
  posisiFurniturAuditorium,
} from '../shared/layoutAuditorium.js';

export function susunKelas() {
  const kelas = new THREE.Group();

  const {
    lebar,
    panjang,
    tinggiPlafon,
  } = UKURAN.ruangan;

  const tengahKelas = lebar / 2;

  // ==========================================================
// MEJA DAN KURSI MAHASISWA — AUDITORIUM
// ==========================================================

const contohKursi = buatKursiBesi();

const {
  kelompok,
  spawnX,
} = layoutAuditorium();

const jarakKursi = AUDITORIUM.jarakKursi;

// Membuat model meja sesuai lebar kelompok.

const contohMeja = kelompok.map(k =>
  buatMejaPutih(
    k.lebar,
    k.jumlah,
    jarakKursi
  )
);

// Posisi meja terhadap tepi undakan.

const posisiMejaLokal = 0.35;

const jarakKursiDariMeja =
  UKURAN.mejaPutih.kedalaman / 2 +
  UKURAN.kursi.kedalaman / 2 +
  0.10;

// ==========================================================
// MEMASANG 6 BARIS MEJA DAN KURSI
// ==========================================================

for (
  let baris = 0;
  baris < UKURAN.undakan.jumlah;
  baris++
) {
  kelompok.forEach((k, i) => {

    // ------------------------------------------------------
    // MEJA
    // ------------------------------------------------------

    const meja = contohMeja[i].clone();

    const posisiMeja =
      posisiFurniturAuditorium(
        k,
        baris,
        0,
        posisiMejaLokal
      );

    meja.position.set(
      posisiMeja.x,
      posisiMeja.y,
      posisiMeja.z
    );

    meja.rotation.y =
      posisiMeja.rotasiY;

    meja.userData.auditorium = true;

    meja.name =
      `meja-baris-${baris + 1}-kelompok-${i + 1}`;

    kelas.add(meja);

    // ------------------------------------------------------
    // KURSI
    // ------------------------------------------------------

    for (let j = 0; j < k.jumlah; j++) {
      const kursi = contohKursi.clone();

      const offsetX =
        (
          j -
          (k.jumlah - 1) / 2
        ) * jarakKursi;

      const posisiKursi =
        posisiFurniturAuditorium(
          k,
          baris,
          offsetX,
          posisiMejaLokal +
            jarakKursiDariMeja
        );

      kursi.position.set(
        posisiKursi.x,
        posisiKursi.y,
        posisiKursi.z
      );

      kursi.rotation.y =
        posisiKursi.rotasiY;

      kursi.userData.auditorium = true;
      kursi.userData.baris = baris;
      kursi.userData.kelompok = i;

      kursi.name =
        `kursi-${baris + 1}-${i + 1}-${j + 1}`;

      kelas.add(kursi);

      aktifkanGeserKursi(kursi);
    }
  });
}

// ==========================================================
// POSISI AWAL KAMERA FIRST-PERSON
// ==========================================================

kelas.userData.spawnJalan = {
  x: spawnX,
  z: panjang - 1.2,
};

  // ==========================================================
  // AREA DEPAN
  // ==========================================================

  const papan = buatPapanTulis();

  papan.position.set(
    tengahKelas,
    0,
    0.045
  );

  kelas.add(papan);

  // Dua TV di sebelah papan tulis.

  for (const x of [
    tengahKelas - 3.9,
    tengahKelas + 3.9,
  ]) {
    const tv = buatTV();

    tv.position.set(x, 0, 0.6);

    kelas.add(tv);
  }

  // Meja dosen.

  const mejaDosen = buatMejaDosen();

  mejaDosen.position.set(
    tengahKelas,
    0,
    2.0
  );

  kelas.add(mejaDosen);

  // Monitor, keyboard, mouse, mikrofon,
  // remote, dan kabel berada di atas meja.

  const monitor = buatMonitor();

  monitor.position.set(
    tengahKelas,
    UKURAN.mejaDosen.tinggi,
    1.95
  );

  kelas.add(monitor);

  // Kursi oranye dosen.

  const kursiDosen = buatKursiOranye();

  kursiDosen.position.set(
    tengahKelas,
    0,
    1.3
  );

  kursiDosen.rotation.y = Math.PI;

  kelas.add(kursiDosen);

  // ==========================================================
  // PINTU MASUK
  // ==========================================================

  const jarakPintu = 0.5;

  const pintuKiri = buatPintu();

  pintuKiri.position.set(
    jarakPintu,
    0,
    0.025
  );

  kelas.add(pintuKiri);

  const pintuKanan = buatPintu();

  pintuKanan.position.set(
    lebar - jarakPintu - UKURAN.pintu.lebar,
    0,
    0.025
  );

  kelas.add(pintuKanan);

// ==========================================================
// JENDELA BELAKANG
// ==========================================================

const posisiJendela = posisiJendelaBelakang();

for (const x of posisiJendela) {
  const jendela = buatJendela(
    UKURAN.jendela.lebar
  );

  jendela.position.set(
    x,
    UKURAN.jendela.tinggiDariLantai,
    panjang - 0.04
  );

  jendela.rotation.y = Math.PI;

  kelas.add(jendela);
}

// ==========================================================
// AC BELAKANG
// ==========================================================

for (const x of posisiJendela) {
  const ac = buatAC();

  ac.position.set(
    x,
    tinggiPlafon - 0.45,
    panjang - 0.15
  );

  ac.rotation.y = Math.PI;

  kelas.add(ac);
}

  // ==========================================================
  // JAM DIGITAL
  // ==========================================================

  const jam = new THREE.Group();

  const hitam = buatMaterial({
    warna: 0x151515,
    roughness: 0.65,
  });

  jam.add(
    box(
      0.34, 0.18, 0.055,
      hitam,
      0, 0, 0
    )
  );

  const canvasJam = document.createElement('canvas');

  canvasJam.width = 512;
  canvasJam.height = 220;

  const ctx = canvasJam.getContext('2d');

  const textureJam = new THREE.CanvasTexture(canvasJam);

  textureJam.colorSpace = THREE.SRGBColorSpace;

  const layarJam = new THREE.Mesh(
    new THREE.PlaneGeometry(0.31, 0.145),
    new THREE.MeshBasicMaterial({
      map: textureJam,
    })
  );

  layarJam.position.z = 0.029;

  jam.add(layarJam);

  function updateJam() {
    const waktu = new Date();

    const teks = waktu.toLocaleTimeString(
      'en-GB',
      { hour12: false }
    );

    ctx.fillStyle = '#080000';
    ctx.fillRect(0, 0, 512, 220);

    ctx.fillStyle = '#ff2424';
    ctx.font = 'bold 92px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(teks, 256, 145);

    textureJam.needsUpdate = true;
  }

  updateJam();

  setInterval(updateJam, 1000);

  jam.position.set(
    lebar / 2,
    tinggiPlafon - 0.27,
    panjang - 0.11
  );

  jam.rotation.y = Math.PI;

  kelas.add(jam);

  // ==========================================================
  // SPEAKER SUDUT RUANGAN
  // ==========================================================

  const grille = buatMaterial({
    warna: 0x242424,
    roughness: 0.95,
  });

  for (const x of [0.24, lebar - 0.24]) {
    for (const z of [0.38, panjang - 0.38]) {
      const speaker = new THREE.Group();

      speaker.add(
        box(
          0.19, 0.29, 0.16,
          hitam,
          0, 0, 0
        )
      );

      speaker.add(
        box(
          0.165, 0.25, 0.012,
          grille,
          0, 0, 0.083
        )
      );

      speaker.position.set(
        x,
        tinggiPlafon - 0.40,
        z
      );

      speaker.rotation.y =
        z > panjang / 2 ? Math.PI : 0;

      kelas.add(speaker);
    }
  }

  // ==========================================================
  // LAMPU PLAFON
  // ==========================================================

  kelas.userData.lampu = [];

  for (let ix = 1; ix <= 4; ix++) {
    for (let iz = 1; iz <= 5; iz++) {
      const lampu = buatLampuPlafon();

      lampu.position.set(
        (lebar / 5) * ix,
        tinggiPlafon,
        (panjang / 6) * iz
      );

      kelas.add(lampu);

      kelas.userData.lampu.push(lampu);
    }
  }

  return kelas;
}