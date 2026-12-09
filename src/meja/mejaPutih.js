import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

import { UKURAN } from '../shared/ukuran.js';
import { box } from '../shared/helpers.js';
import { buatMaterial, muatTekstur } from '../shared/materials.js';
import { buatRangkaMeja } from './komponenMeja.js';

function buatSoketDinding() {
  const grup = new THREE.Group();

  const putih = buatMaterial({
    warna: 0xf5f5f0,
    roughness: 0.35,
  });

  const cekungan = buatMaterial({
    warna: 0xc6cac7,
    roughness: 0.55,
  });

  const gelap = buatMaterial({
    warna: 0x303532,
    roughness: 0.85,
  });

  const besi = buatMaterial({
    warna: 0xb7bab6,
    metalness: 0.65,
    roughness: 0.4,
  });

  // Pelat stopkontak dengan sudut membulat.

  const plate = new THREE.Mesh(
    new RoundedBoxGeometry(
      0.085, 0.085, 0.014,
      3, 0.009
    ),
    putih
  );

  grup.add(plate);

  function bulat(r, depth, mat, x, y, z) {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(
        r, r, depth, 24
      ),
      mat
    );

    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(x, y, z);

    grup.add(mesh);

    return mesh;
  }

  // Cekungan bulat tipe stopkontak Eropa.

  bulat(
    0.028, 0.002,
    cekungan,
    0, 0, 0.008
  );

  bulat(
    0.024, 0.002,
    putih,
    0, 0, 0.0095
  );

  // Dua lubang pin.

  for (const x of [-0.012, 0.012]) {
    bulat(
      0.0038, 0.002,
      gelap,
      x, 0, 0.011
    );
  }

  // Kontak grounding.

  for (const y of [-0.021, 0.021]) {
    grup.add(
      box(
        0.011, 0.004, 0.003,
        besi,
        0, y, 0.011
      )
    );
  }

  return grup;
}

/**
 * Pecah jumlah kursi jadi modul meja 3 kursi (1.8 m) & 2 kursi (1.2 m),
 * seperti meja aslinya. Contoh: 5 → [3, 2], 10 → [2, 3, 3, 2].
 */
function pecahModul(jumlahKursi) {
  if (jumlahKursi <= 3) return [jumlahKursi];
  const sisa = jumlahKursi % 3;
  const tiga = Math.floor(jumlahKursi / 3) - (sisa === 1 ? 1 : 0);
  const dua = sisa === 0 ? 0 : sisa === 1 ? 2 : 1;
  const modul = Array(tiga).fill(3);
  if (dua === 2) return [2, ...modul, 2];
  if (dua === 1) modul.push(2);
  return modul;
}

export function buatMejaPutih(
  panjangMeja = UKURAN.mejaPutih.panjang,
  jumlahKursi = UKURAN.mejaPutih.jumlahKursi,
  jarakKursi = UKURAN.kursi.jarak
) {
  const meja = new THREE.Group();

  const {
    kedalaman: d,
    tinggi: h,
    tebalDaun: t,
    tebalRangka = 0.04,
  } = UKURAN.mejaPutih;

  const w = panjangMeja;

  const kayu = buatMaterial({
    warna: 0xffffff,
    roughness: 0.38,
  });

  kayu.map = muatTekstur(
    'textures/ruangan/meja-foto.jpg',
    Math.max(1, w / 1.2),
    1
  );

  kayu.map.anisotropy = 8;

  const putih = buatMaterial({
    warna: 0xf4f2e9,
    roughness: 0.48,
  });

  const rangkaPutih = buatMaterial({
    warna: 0xf4f4ef,
    metalness: 0.08,
    roughness: 0.46,
  });

  // Modul meja: panjang tiap modul sebanding jumlah kursinya
  // (1 kursi = 0.6 m), lalu disesuaikan supaya totalnya = w.
  const modul = pecahModul(jumlahKursi);
  const satuan = w / jumlahKursi;
  const segmen = [];
  let xAwal = -w / 2;
  for (const n of modul) {
    segmen.push({ x: xAwal + (n * satuan) / 2, lebar: n * satuan });
    xAwal += n * satuan;
  }

  const tinggiPanel = UKURAN.mejaPutih.tinggiPanel ?? h - t - 0.085;

  for (const { x, lebar: lebarSegmen } of segmen) {

    // Daun meja per segmen.

    meja.add(
      box(
        lebarSegmen - 0.003,
        t,
        d,
        kayu,
        x, h - t / 2, 0
      )
    );

    // Panel depan putih.

    meja.add(
      box(
        lebarSegmen - 0.005,
        tinggiPanel,
        0.025,
        putih,
        x,
        h - t - tinggiPanel / 2,
        -d / 2 + 0.035
      )
    );

    // Rangka meja, bukan satu rangka panjang yang ditarik.

    const rangka = buatRangkaMeja({
      panjang: lebarSegmen,
      kedalaman: d,
      tinggi: h,
      tebalDaun: t,
      tebal: tebalRangka,
      material: rangkaPutih,
    });

    rangka.position.x = x;

    meja.add(rangka);
  }

  // BILAH KAYU VERTIKAL DI DEPAN DAUN MEJA
  // Tempat stopkontak seperti pada foto asli.

  const tinggiBilah = UKURAN.mejaPutih.tinggiBilah ?? 0.10;
  const tebalBilah = 0.038;
  const zBilah = -d / 2 + 0.035;

  for (const { x, lebar: lebarSegmen } of segmen) {
    meja.add(
      box(
        lebarSegmen - 0.004,
        tinggiBilah,
        tebalBilah,
        kayu,
        x,
        h + tinggiBilah / 2,
        zBilah
      )
    );
  }

  // Satu stopkontak untuk setiap tempat duduk.

  const contohSoket = buatSoketDinding();

  for (let i = 0; i < jumlahKursi; i++) {
    const x =
      (i - (jumlahKursi - 1) / 2) * jarakKursi;

    const soket = contohSoket.clone();

    soket.position.set(
      x,
      h + tinggiBilah / 2,
      zBilah + tebalBilah / 2 + 0.007
    );

    meja.add(soket);
  }

  // Selang kabel putih melengkung di bawah bilah.

  for (const sisi of [-1, 1]) {
    const x = sisi * (w / 2 - 0.10);

    const path = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, h - 0.03, -d / 2 + 0.03),
      new THREE.Vector3(x, h - 0.11, -d / 2 + 0.01),
      new THREE.Vector3(x, h - 0.15, -d / 2 + 0.06),
      new THREE.Vector3(x, h - 0.13, -d / 2 + 0.10),
    ]);

    const kabel = new THREE.Mesh(
      new THREE.TubeGeometry(
        path, 16, 0.013, 8, false
      ),
      rangkaPutih
    );

    meja.add(kabel);
  }

  meja.userData.bisaDisorot = true;

  return meja;
}