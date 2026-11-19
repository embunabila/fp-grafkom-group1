// ============================================================
// 🗺️ SUSUNKELAS.JS — PEMILIK: NAYLA
// ------------------------------------------------------------
// MENATA semua barang di dalam kelas.
// Barang dibuat SATU oleh pemiliknya, di sini diperbanyak (clone) & ditaruh.
//
// Ingat arah (shared/ukuran.js):
//   (0,0,0) = pojok kiri depan, X = kanan, Y = atas, Z = ke belakang kelas
//
// TODO:
//   🔴 [ ] Sesuaikan posisi semua barang dengan denah hasil ukur
//   🟠 [ ] Tambah jendela, pintu, lampu sesuai jumlah asli
//   ⚪ [ ] Kalau berat: ganti clone() dengan InstancedMesh (bareng Nuha)
// ============================================================

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { posisiBaris } from '../ruangan/ruangan.js';
import { buatJendela } from '../ruangan/jendela.js';
import { buatPintu } from '../ruangan/pintu.js';
import { buatLampuPlafon } from '../ruangan/lampuPlafon.js';
import { buatMejaPutih } from '../meja/mejaPutih.js';
import { buatMejaCokelat } from '../meja/mejaCokelat.js';
import { buatMejaDosen } from '../meja/mejaDosen.js';
import { buatKursiBesi, aktifkanGeserKursi } from '../kursi/kursiBesi.js';
import { buatKursiOranye } from '../kursi/kursiOranye.js';
import { buatKursiKantor } from '../kursi/kursiKantor.js';
import { buatTV } from '../elektronik/tv.js';
import { buatPapanTulis } from '../elektronik/papanTulis.js';
import { buatMonitor } from '../elektronik/monitor.js';
import { buatAC } from '../elektronik/ac.js';

export function susunKelas() {
  const kelas = new THREE.Group();
  const { lebar, panjang, tinggiPlafon } = UKURAN.ruangan;

  // ================= 1. Meja & kursi mahasiswa di undakan =================
  const contohMeja = buatMejaPutih();
  const contohKursi = buatKursiBesi();
  const { panjang: pMeja, jumlahKursi } = UKURAN.mejaPutih;
  // posisi X tengah meja kiri & kanan lorong
  const xMeja = [
    lebar / 2 - UKURAN.lorong.lebar / 2 - pMeja / 2,
    lebar / 2 + UKURAN.lorong.lebar / 2 + pMeja / 2,
  ];

  for (let baris = 0; baris < UKURAN.undakan.jumlah; baris++) {
    const { y, zAwal } = posisiBaris(baris);
    const zMeja = zAwal + 0.35;
    const zKursi = zMeja + 0.65;

    for (const x of xMeja) {
      const meja = contohMeja.clone();          // "fotokopi" meja
      meja.position.set(x, y, zMeja);
      kelas.add(meja);

      for (let k = 0; k < jumlahKursi; k++) {
        const kursi = contohKursi.clone();      // "fotokopi" kursi
        kursi.position.set(x + (k - (jumlahKursi - 1) / 2) * UKURAN.kursi.jarak, y, zKursi);
        aktifkanGeserKursi(kursi);              // onClick dipasang SETELAH clone
        kelas.add(kursi);
      }
    }
  }

  // ================= 2. Area depan =================
  const papan = buatPapanTulis();
  papan.position.set(lebar / 2, 0, 0.03);
  kelas.add(papan);

  for (const x of [2.0, lebar - 2.0]) {
    const tv = buatTV();                        // TV dibuat 2x (bukan clone) supaya onClick tetap ada
    tv.position.set(x, 0, 0.6);
    kelas.add(tv);
  }

  const mejaDosen = buatMejaDosen();
  mejaDosen.position.set(lebar - 3.2, 0, 2.0);
  kelas.add(mejaDosen);

  const monitor = buatMonitor();
  monitor.position.set(lebar - 3.0, UKURAN.mejaDosen.tinggi, 1.95);
  kelas.add(monitor);

  const kursiDosen = buatKursiOranye();
  kursiDosen.position.set(lebar - 3.2, 0, 1.3);
  kursiDosen.rotation.y = Math.PI;              // menghadap mahasiswa (+Z)
  kelas.add(kursiDosen);

  const mejaCokelat = buatMejaCokelat();
  mejaCokelat.position.set(3.0, 0, 2.4);
  kelas.add(mejaCokelat);

  const kursiKantor = buatKursiKantor();
  kursiKantor.position.set(3.0, 0, 3.0);
  kelas.add(kursiKantor);

  // ================= 3. Pintu, jendela, AC =================
  const pintu = buatPintu();
  pintu.position.set(0.02, 0, 1.4 + UKURAN.pintu.lebar);   // dinding kiri, dekat depan
  pintu.rotation.y = Math.PI / 2;                          // muka pintu ke dalam (+X)
  kelas.add(pintu);

  const contohJendela = buatJendela();
  for (let i = 0; i < UKURAN.jendela.jumlah; i++) {
    const j = contohJendela.clone();
    const z = 4.5 + i * ((panjang - 6) / Math.max(1, UKURAN.jendela.jumlah - 1));
    j.position.set(lebar - 0.02, UKURAN.jendela.tinggiDariLantai + 0.6, z);
    j.rotation.y = -Math.PI / 2;                           // dinding kanan, menghadap ke dalam
    kelas.add(j);
  }

  const ac = buatAC();
  ac.position.set(lebar - 1.0, tinggiPlafon - 0.6, 0);
  kelas.add(ac);

  // ================= 4. Lampu plafon (grid) =================
  // Lampu TIDAK di-clone, karena setNyala harus tetap ada di tiap lampu.
  kelas.userData.lampu = [];
  for (let ix = 1; ix <= 3; ix++) {
    for (let iz = 1; iz <= 4; iz++) {
      const lampu = buatLampuPlafon();
      lampu.position.set((lebar / 4) * ix, tinggiPlafon, (panjang / 5) * iz);
      kelas.add(lampu);
      kelas.userData.lampu.push(lampu);
    }
  }

  return kelas;
}
