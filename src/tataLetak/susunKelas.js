
import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { posisiBaris } from '../ruangan/ruangan.js';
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

export function susunKelas() {
  const kelas = new THREE.Group();

  const { lebar, panjang, tinggiPlafon } = UKURAN.ruangan;
  const tengahKelas = lebar / 2;

  // ==========================================================
  // 1. MEJA DAN KURSI MAHASISWA (5 - 10 - 5)
  // ==========================================================

  const contohMeja = buatMejaPutih();
  const contohKursi = buatKursiBesi();

  const kelompok = [
    { jumlah: 5 },
    { jumlah: 10 },
    { jumlah: 5 },
  ];

  const jarakKursi = 0.68;
  const jarakLorong = 1.08;
  const marginUjungMeja = 0.32;

  // Rentang kursi dalam satu kelompok
  const rentangKursi = kelompok.map(k =>
    (k.jumlah - 1) * jarakKursi +
    UKURAN.kursi.lebar
  );

  // Meja dibuat lebih panjang daripada rentang kursi
  const lebarKelompok = rentangKursi.map(lebar =>
    lebar + marginUjungMeja * 2
  );

  const totalLebar =
    lebarKelompok.reduce((a, b) => a + b, 0) +
    jarakLorong * 2;

  // Memusatkan seluruh kelompok di ruangan
  let posisiX = (lebar - totalLebar) / 2;

  const posisiKelompok = kelompok.map((k, i) => {
    const tengah = posisiX + lebarKelompok[i] / 2;

    posisiX += lebarKelompok[i] + jarakLorong;

    return tengah;
  });

  // Jarak pusat meja ke pusat kursi
  const jarakKursiDariMeja =
    UKURAN.mejaPutih.kedalaman / 2 +
    UKURAN.kursi.kedalaman / 2 +
    0.10;

  for (let baris = 0; baris < UKURAN.undakan.jumlah; baris++) {
    const { y, zAwal } = posisiBaris(baris);

    const zMeja = zAwal + 0.35;
    const zKursi = zMeja + jarakKursiDariMeja;

    kelompok.forEach((k, i) => {
      const meja = contohMeja.clone();

      // Panjang meja menyesuaikan kelompok,
      // dengan margin di kedua ujung.
      meja.scale.x =
        lebarKelompok[i] / UKURAN.mejaPutih.panjang;

      meja.position.set(
        posisiKelompok[i],
        y,
        zMeja
      );

      kelas.add(meja);

      // Penempatan kursi
      for (let j = 0; j < k.jumlah; j++) {
        const kursi = contohKursi.clone();

        const offsetX =
          (j - (k.jumlah - 1) / 2) * jarakKursi;

        kursi.position.set(
          posisiKelompok[i] + offsetX,
          y,
          zKursi
        );

        aktifkanGeserKursi(kursi);
        kelas.add(kursi);
      }
    });
  }

  // ==========================================================
  // 2. AREA DEPAN KELAS
  // ==========================================================

  const papan = buatPapanTulis();
  papan.position.set(tengahKelas, 0, 0.03);
  kelas.add(papan);

  const posisiTV = [
    tengahKelas - 3.4,
    tengahKelas + 3.4,
  ];

  for (const x of posisiTV) {
    const tv = buatTV();
    tv.position.set(x, 0, 0.6);
    kelas.add(tv);
  }

  const mejaDosen = buatMejaDosen();
  mejaDosen.position.set(tengahKelas, 0, 2.0);
  kelas.add(mejaDosen);

  const monitor = buatMonitor();
  monitor.position.set(
    tengahKelas,
    UKURAN.mejaDosen.tinggi,
    1.95
  );
  kelas.add(monitor);

  const kursiDosen = buatKursiOranye();
  kursiDosen.position.set(tengahKelas, 0, 1.3);
  kursiDosen.rotation.y = Math.PI;
  kelas.add(kursiDosen);

  // ==========================================================
  // 3. DUA PINTU KACA DI DEPAN KELAS
  // ==========================================================

  const jarakPintu = 0.5;

  const pintuKiri = buatPintu();
  pintuKiri.position.set(jarakPintu, 0, 0.04);
  kelas.add(pintuKiri);

  const pintuKanan = buatPintu();
  pintuKanan.position.set(
    lebar - jarakPintu,
    0,
    0.04
  );
  pintuKanan.rotation.y = Math.PI;
  kelas.add(pintuKanan);

  // ==========================================================
  // 4. JENDELA BELAKANG
  // ==========================================================

  const lebarKelompokJendela = 4.2;
  const contohJendela = buatJendela(lebarKelompokJendela);

  const posisiJendela = [
    lebar * 0.15,
    lebar * 0.5,
    lebar * 0.85,
  ];

  for (const x of posisiJendela) {
    const jendela = contohJendela.clone();

    jendela.position.set(
      x,
      UKURAN.jendela.tinggiDariLantai,
      panjang - 0.04
    );

    jendela.rotation.y = Math.PI;
    kelas.add(jendela);
  }

  // ==========================================================
  // 5. AC BELAKANG
  // ==========================================================

  const posisiAC = [
    lebar * 0.15,
    lebar * 0.5,
    lebar * 0.85,
  ];

  for (const x of posisiAC) {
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
  // 6. LAMPU PLAFON
  // ==========================================================

  kelas.userData.lampu = [];

  for (let ix = 1; ix <= 3; ix++) {
    for (let iz = 1; iz <= 4; iz++) {
      const lampu = buatLampuPlafon();

      lampu.position.set(
        (lebar / 4) * ix,
        tinggiPlafon,
        (panjang / 5) * iz
      );

      kelas.add(lampu);
      kelas.userData.lampu.push(lampu);
    }
  }

  return kelas;
}
