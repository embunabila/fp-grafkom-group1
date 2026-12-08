import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial, muatTekstur } from '../shared/materials.js';
import { box } from '../shared/helpers.js';
import { buatPanelDinding } from './panelDinding.js';
import {
  buatGeometriUndakan,
  buatGeometriCekungan,
  tinggiTingkat,
} from '../shared/layoutAuditorium.js';

// ============================================================
// POSISI EMPAT SECTION JENDELA BELAKANG
// Dipakai bersama oleh ruangan.js dan susunKelas.js.
// ============================================================

export function posisiJendelaBelakang() {
  const L = UKURAN.ruangan.lebar;
  const w = UKURAN.jendela.lebar;

  const gapKecil = 0.55;
  const gapTengah = 1.00;

  const totalLebar =
    w * 4 + gapKecil * 2 + gapTengah;

  const margin = (L - totalLebar) / 2;

  const x1 = margin + w / 2;
  const x2 = x1 + w + gapKecil;
  const x3 = x2 + w + gapTengah;
  const x4 = x3 + w + gapKecil;

  return [x1, x2, x3, x4];
}

// ============================================================
// PEMBUATAN RUANGAN IF-105
// ============================================================

export function buatRuangan() {
  const ruangan = new THREE.Group();

  const {
    lebar: L,
    panjang: P,
    tinggiPlafon: T,
    tebalDinding: t,
  } = UKURAN.ruangan;

  const {
    jumlah,
    tinggi,
    kedalaman,
  } = UKURAN.undakan;

  const awal = UKURAN.areaDepan.kedalaman;

  // ==========================================================
  // 1. MATERIAL
  // ==========================================================

  const lantai = buatMaterial({
    warna: 0xffffff,
    roughness: 0.55,
  });

  lantai.map = muatTekstur(
    'textures/ruangan/lantai-foto.jpg'
  );

  lantai.map.anisotropy = 8;

  const dinding = buatMaterial({
    warna: 0xf3f0e9,
    roughness: 0.88,
  });

  const plafon = buatMaterial({
    warna: 0xf8f7f3,
    roughness: 0.94,
  });

  const kayu = buatMaterial({
    warna: 0xffffff,
    roughness: 0.52,
  });

  kayu.map = muatTekstur(
    'textures/ruangan/panel-kayu-foto.jpg'
  );

  kayu.map.anisotropy = 8;

  // ==========================================================
  // 2. HELPER GEOMETRI
  // ==========================================================

  function lantaiBox(w, h, d, x, y, z) {
    const geo = new THREE.BoxGeometry(w, h, d);

    const posisi = geo.attributes.position;
    const normal = geo.attributes.normal;
    const uv = geo.attributes.uv;

    for (let i = 0; i < posisi.count; i++) {
      const px = posisi.getX(i) + x;
      const py = posisi.getY(i) + y;
      const pz = posisi.getZ(i) + z;

      const nx = Math.abs(normal.getX(i));
      const ny = Math.abs(normal.getY(i));

      if (ny > 0.5) {
        uv.setXY(i, px / 2.8, pz / 1.6);
      } else if (nx > 0.5) {
        uv.setXY(i, pz / 2.8, py / 1.6);
      } else {
        uv.setXY(i, px / 2.8, py / 1.6);
      }
    }

    uv.needsUpdate = true;

    const mesh = new THREE.Mesh(geo, lantai);

    mesh.position.set(x, y, z);

    mesh.receiveShadow = true;
    mesh.castShadow = true;

    ruangan.add(mesh);

    return mesh;
  }

  function tembok(
    w, h, d,
    x, y, z,
    mat = dinding
  ) {
    if (w <= 0 || h <= 0 || d <= 0) {
      return;
    }

    const mesh = box(
      w, h, d,
      mat,
      x, y, z
    );

    mesh.castShadow = false;
    mesh.receiveShadow = true;

    ruangan.add(mesh);

    return mesh;
  }

  // ==========================================================
  // 3. LANTAI UTAMA
  // ==========================================================

  lantaiBox(
    L,
    0.05,
    P,
    L / 2,
    -0.025,
    P / 2
  );

  // ==========================================================
  // 4. LANTAI BERUNDAK
  // ==========================================================

  // ==========================================================
// LANTAI BERUNDAK DENGAN BENTUK AUDITORIUM
// ==========================================================

for (let i = 0; i < jumlah; i++) {
  const geometri = buatGeometriUndakan(i);

  const undakan = new THREE.Mesh(
    geometri,
    lantai
  );

  undakan.name = `undakan-auditorium-${i + 1}`;

  undakan.castShadow = true;
  undakan.receiveShadow = true;

  ruangan.add(undakan);
}

// Lantai cekung anak tangga di lorong (undakan 20 cm dipotong cekung)
for (let i = 0; i < jumlah; i++) {
  for (const geo of buatGeometriCekungan(i)) {
    const cekung = new THREE.Mesh(geo, lantai);
    cekung.name = `cekungan-tangga-${i + 1}`;
    cekung.castShadow = true;
    cekung.receiveShadow = true;
    ruangan.add(cekung);
  }
}

  // ==========================================================
  // 5. DINDING DEPAN
  // ==========================================================

  const W = UKURAN.pintu.lebar;
  const H = UKURAN.pintu.tinggi;

  const marginPintu = 0.5;

  const kiri = marginPintu;
  const kanan = L - marginPintu - W;

  const bidangDepan = [
    [0, kiri],
    [kiri + W, kanan],
    [kanan + W, L],
  ];

  for (const [a, b] of bidangDepan) {
    tembok(
      b - a,
      T,
      t,
      (a + b) / 2,
      T / 2,
      -t / 2
    );
  }

  // Penutup di atas masing-masing pintu.

  for (const x of [kiri, kanan]) {
    tembok(
      W,
      T - H,
      t,
      x + W / 2,
      (H + T) / 2,
      -t / 2
    );
  }

  // ==========================================================
  // 6. PANEL KAYU DEPAN
  // ==========================================================

  const panelAwal = kiri + W + 0.20;
  const panelAkhir = kanan - 0.20;

  const panelLebar =
    panelAkhir - panelAwal;

  const jumlahPanel =
    Math.ceil(panelLebar / 1.2);

  const lebarPanel =
    panelLebar / jumlahPanel;

  for (let i = 0; i < jumlahPanel; i++) {
    tembok(
      lebarPanel - 0.006,
      T - 0.08,
      0.025,
      panelAwal + (i + 0.5) * lebarPanel,
      (T - 0.08) / 2,
      0.013,
      kayu
    );
  }

  // ==========================================================
  // 7. DINDING BELAKANG — EMPAT BUKAAN JENDELA
  // ==========================================================

  const jw = UKURAN.jendela.lebar;
  const jh = UKURAN.jendela.tinggi;

  const lantaiBelakang =
    tinggiTingkat(jumlah);   // tinggi lantai paling belakang (undakan boleh beda-beda)

  const bawah =
    lantaiBelakang + UKURAN.jendela.tinggiDariLantaiBelakang;

  const atas = bawah + jh;

  const posisiJendela =
    posisiJendelaBelakang();

  // Dinding solid di bawah jendela.

  tembok(
    L,
    bawah,
    t,
    L / 2,
    bawah / 2,
    P + t / 2
  );

  // Dinding solid di atas jendela.

  tembok(
    L,
    T - atas,
    t,
    L / 2,
    (T + atas) / 2,
    P + t / 2
  );

  // Dinding di sela-sela bukaan jendela.
  // Empat bukaan tetap benar-benar kosong.

  let batasX = 0;

  for (const x of posisiJendela) {
    const a = x - jw / 2;
    const b = x + jw / 2;

    if (a > batasX) {
      tembok(
        a - batasX,
        jh,
        t,
        (batasX + a) / 2,
        bawah + jh / 2,
        P + t / 2
      );
    }

    batasX = b;
  }

  if (batasX < L) {
    tembok(
      L - batasX,
      jh,
      t,
      (L + batasX) / 2,
      bawah + jh / 2,
      P + t / 2
    );
  }

  // ==========================================================
  // 8. PANEL KAYU BELAKANG
  // ==========================================================

  const lebarPilarTengah = 1.00;

  const batasPanelKiri =
    L / 2 - lebarPilarTengah / 2;

  const batasPanelKanan =
    L / 2 + lebarPilarTengah / 2;

  const marginPanel = 0.12;

  // Dua kelompok panel kayu,
  // dipisahkan oleh pilar putih di tengah.

  const kelompokPanel = [
    [marginPanel, batasPanelKiri],
    [batasPanelKanan, L - marginPanel],
  ];

  for (const [a, b] of kelompokPanel) {
    const w = b - a;
    const x = (a + b) / 2;

    // Panel kayu bawah jendela.

    tembok(
      w,
      bawah - lantaiBelakang,
      0.026,
      x,
      (bawah + lantaiBelakang) / 2,
      P - 0.014,
      kayu
    );

    // Panel kayu atas jendela.
    // Menjadi latar belakang AC.

    tembok(
      w,
      T - atas,
      0.026,
      x,
      (T + atas) / 2,
      P - 0.014,
      kayu
    );
  }

  // ==========================================================
  // 9. PILAR PUTIH TENGAH
  // ==========================================================

  // Tempat pemasangan jam digital.
  // Posisi tepat di tengah antara jendela 2 dan 3.

  tembok(
    lebarPilarTengah - 0.08,
    T - lantaiBelakang,
    0.075,
    L / 2,
    (T + lantaiBelakang) / 2,
    P - 0.0375,
    dinding
  );

  // ==========================================================
  // 10. DINDING SAMPING
  // ==========================================================

  tembok(
    t,
    T,
    P,
    -t / 2,
    T / 2,
    P / 2
  );

  tembok(
    t,
    T,
    P,
    L + t / 2,
    T / 2,
    P / 2
  );

  // ==========================================================
  // 11. PANEL DEKORATIF DAN LED
  // ==========================================================

  const panel = buatPanelDinding();

  ruangan.add(panel);

  ruangan.userData.setLampuPanel = (nyala) => {
    panel.userData.setNyala?.(nyala);
  };

  // ==========================================================
  // 12. PLAFON UTAMA
  // ==========================================================

  tembok(
    L,
    t,
    P,
    L / 2,
    T + t / 2,
    P / 2,
    plafon
  );

  // Lis plafon kanan dan kiri.

  for (const x of [0.24, L - 0.24]) {
    tembok(
      0.48,
      0.10,
      P,
      x,
      T - 0.05,
      P / 2,
      plafon
    );
  }

  // ==========================================================
  // 13. KORIDOR LUAR PINTU MASUK
  // ==========================================================

  const keramik = buatMaterial({
    warna: 0xbca58b,
    roughness: 0.75,
  });

  const nat = buatMaterial({
    warna: 0x736b5e,
    roughness: 0.9,
  });

  tembok(
    L,
    0.04,
    2.8,
    L / 2,
    -0.02,
    -1.4,
    nat
  );

  const tile = 0.45;

  for (
    let x = tile / 2;
    x < L - tile / 2;
    x += tile
  ) {
    for (
      let z = -tile / 2;
      z > -2.8 + tile / 2;
      z -= tile
    ) {
      tembok(
        tile - 0.009,
        0.012,
        tile - 0.009,
        x,
        0.006,
        z,
        keramik
      );
    }
  }

  // Atap koridor.

  tembok(
    L,
    0.12,
    2.8,
    L / 2,
    T - 0.10,
    -1.4,
    plafon
  );

  // Pilar koridor.

  for (const x of [
    0.15,
    L / 2,
    L - 0.15,
  ]) {
    tembok(
      0.28,
      T,
      0.28,
      x,
      T / 2,
      -2.5,
      dinding
    );
  }

  // ==========================================================
  // 14. PEMANDANGAN LUAR PINTU
  // ==========================================================

  const luar = new THREE.Mesh(
    new THREE.PlaneGeometry(L, 3.4),

    new THREE.MeshBasicMaterial({
      map: muatTekstur(
        'textures/ruangan/pohon-foto.jpg',
        5,
        1
      ),
      side: THREE.DoubleSide,
    })
  );

  luar.position.set(
    L / 2,
    1.7,
    -3.4
  );

  luar.userData.pemandangan = true;

  ruangan.add(luar);

  return ruangan;
}

// ============================================================
// POSISI LANTAI SETIAP BARIS
// ============================================================

export function posisiBaris(i) {
  return {
    y: tinggiTingkat(i + 1),

    zAwal:
      UKURAN.areaDepan.kedalaman +
      i * UKURAN.undakan.kedalaman,
  };
}