// Places every object in the classroom: desks and chairs on each tier,
// front wall items, doors, back windows, ACs, clock, speakers and ceiling lamps.

import * as THREE from 'three';

import { UKURAN } from '../shared/ukuran.js';
import { box } from '../shared/helpers.js';
import { buatMaterial } from '../shared/materials.js';

import {
  posisiBaris,
  posisiJendelaBelakang,
  buatTiangBelakang,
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
  tinggiTingkat,
  tinggiPlafonDi,
  zBatasPlafon,
} from '../shared/layoutAuditorium.js';

// Build the whole furniture group
export function susunKelas() {
  const kelas = new THREE.Group();

  const {
    lebar,
    panjang,
    tinggiPlafon,
  } = UKURAN.ruangan;

  const tengahKelas = lebar / 2;

// One chair and one desk per group are built once, then cloned
const contohKursi = buatKursiBesi();

const {
  kelompok,
  spawnX,
} = layoutAuditorium();

const jarakKursi = AUDITORIUM.jarakKursi;

const contohMeja = kelompok.map(k =>
  buatMejaPutih(
    k.lebar,
    k.jumlah,
    jarakKursi
  )
);

// Desk sits 10 cm behind the tier edge; chair is placed right behind the desk
const posisiMejaLokal = 0.10 + UKURAN.mejaPutih.kedalaman / 2;

const jarakKursiDariMeja =
  UKURAN.mejaPutih.kedalaman / 2 +
  UKURAN.kursi.kedalaman / 2 +
  0.03;

// Rows: -1 = front row on the bottom floor, 0..3 = the four tiers
for (
  let baris = -1;
  baris < UKURAN.undakan.jumlah;
  baris++
) {
  kelompok.forEach((k, i) => {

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

// Start position for walk mode
kelas.userData.spawnJalan = {
  x: spawnX,
  z: panjang - 1.2,
};

  // Front wall: whiteboard, two TVs, lecturer desk with monitor and chair
  const papan = buatPapanTulis();

  papan.position.set(
    tengahKelas,
    0,
    0.045
  );

  kelas.add(papan);

  for (const x of [
    tengahKelas - 3.28,
    tengahKelas + 3.28,
  ]) {
    const tv = buatTV();

    tv.position.set(x, 0, 0.6);

    kelas.add(tv);
  }

  const xDosen = tengahKelas - 1.85;
  const zMejaDosen = 1.3;

  const mejaDosen = buatMejaDosen();

  mejaDosen.position.set(
    xDosen,
    0,
    zMejaDosen
  );

  kelas.add(mejaDosen);

  const monitor = buatMonitor();

  monitor.position.set(
    xDosen,
    UKURAN.mejaDosen.tinggi,
    zMejaDosen - 0.05
  );

  kelas.add(monitor);

  const kursiDosen = buatKursiOranye();

  kursiDosen.position.set(
    xDosen,
    0,
    zMejaDosen - 0.7
  );

  kursiDosen.rotation.y = Math.PI;

  kelas.add(kursiDosen);

  // Doors: placed so the wall between them is 8.20 m (measured)
  const jarakPintu =
    (lebar - (UKURAN.pintu.jarakAntarPintu ?? lebar - 1 - 2 * UKURAN.pintu.lebar)) / 2 -
    UKURAN.pintu.lebar;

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

// Back wall: windows, ACs above them, white pillars and the digital clock
const posisiJendela = posisiJendelaBelakang();

for (const x of posisiJendela) {
  const jendela = buatJendela(
    UKURAN.jendela.lebar
  );

  jendela.position.set(
    x,
    tinggiTingkat(UKURAN.undakan.jumlah) + UKURAN.jendela.tinggiDariLantaiBelakang,
    panjang - 0.04
  );

  jendela.rotation.y = Math.PI;

  kelas.add(jendela);
}

for (const x of posisiJendela) {
  const ac = buatAC();

  const atasJendela =
    tinggiTingkat(UKURAN.undakan.jumlah) +
    UKURAN.jendela.tinggiDariLantaiBelakang +
    UKURAN.jendela.tinggi;

  ac.position.set(
    x,
    Math.min(atasJendela + 0.03, tinggiPlafon - 0.32),
    panjang - 0.15
  );

  ac.rotation.y = Math.PI;

  kelas.add(ac);
}

  const putihTiang = buatMaterial({ warna: 0xf3f0e9, roughness: 0.85 });
  for (const tiang of buatTiangBelakang(putihTiang)) {
    kelas.add(tiang);
  }

  // Digital clock: canvas texture redrawn every second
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
    panjang - (UKURAN.dindingBelakang?.dalamTiangTengah ?? 0.6) - 0.03
  );

  jam.rotation.y = Math.PI;

  kelas.add(jam);

  const grille = buatMaterial({
    warna: 0x242424,
    roughness: 0.95,
  });

  // Wall speakers near the side walls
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
        tinggiPlafonDi(x, z) - 0.40,
        z
      );

      speaker.rotation.y =
        z > panjang / 2 ? Math.PI : 0;

      kelas.add(speaker);
    }
  }

  // Round ceiling lamps in rows, centered on each ceiling level and following its curve
  kelas.userData.lampu = [];

  const P = UKURAN.plafon;
  const nTingkat = P.tingkat.length;
  const zDepanTingkat = (i, x) => (i === 0 ? 0 : zBatasPlafon(i - 1, x));
  const zBelakangTingkat = (i, x) => (i === nTingkat - 1 ? panjang : zBatasPlafon(i, x));
  const zDi = (i, f) => (x) => zDepanTingkat(i, x) + f * (zBelakangTingkat(i, x) - zDepanTingkat(i, x));

  const barisLampu = [
    [6, zDi(0, 0.5), true],
    [7, zDi(1, 0.5), true],
    [7, zDi(2, 0.3), true],
    [6, zDi(2, 0.72), false],
  ];

  for (const [jumlah, zLampu, denganCahaya] of barisLampu) {
    for (let k = 0; k < jumlah; k++) {
      const xL = lebar * (k + 0.5) / jumlah;
      const zL = zLampu(xL);
      const lampu = buatLampuPlafon(denganCahaya);

      lampu.position.set(xL, tinggiPlafonDi(xL, zL), zL);

      kelas.add(lampu);
      kelas.userData.lampu.push(lampu);
    }
  }

  return kelas;
}