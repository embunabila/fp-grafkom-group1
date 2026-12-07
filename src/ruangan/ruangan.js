import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial, muatTekstur } from '../shared/materials.js';
import { box } from '../shared/helpers.js';
import { buatPanelDinding } from './panelDinding.js';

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

  // MATERIAL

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

  // Membuat UV berdasarkan ukuran dunia.
  // Tekstur tidak melar ketika ukuran lantai berubah.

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

  function tembok(w, h, d, x, y, z, mat = dinding) {
    if (w <= 0 || h <= 0 || d <= 0) return;

    const mesh = box(w, h, d, mat, x, y, z);

    mesh.castShadow = false;
    ruangan.add(mesh);

    return mesh;
  }

  // LANTAI ASLI

  lantaiBox(
    L, 0.05, P,
    L / 2, -0.025, P / 2
  );

  // UNDAKAN ASLI
  // Tidak menambah lantai duplikat di atasnya.

  for (let i = 0; i < jumlah; i++) {
    const zAwal = awal + i * kedalaman;

    const dalam = i === jumlah - 1
      ? P - zAwal
      : kedalaman;

    const h = (i + 1) * tinggi;

    lantaiBox(
      L, h, dalam,
      L / 2,
      h / 2,
      zAwal + dalam / 2
    );
  }

  // DINDING DEPAN
  // Dua bukaan pintu yang sesuai dengan ukuran pintu.

  const W = UKURAN.pintu.lebar;
  const H = UKURAN.pintu.tinggi;
  const margin = 0.5;

  const kiri = margin;
  const kanan = L - margin - W;

  const bidangDepan = [
    [0, kiri],
    [kiri + W, kanan],
    [kanan + W, L],
  ];

  for (const [a, b] of bidangDepan) {
    tembok(
      b - a, T, t,
      (a + b) / 2,
      T / 2,
      -t / 2
    );
  }

  // Penutup di atas masing-masing pintu

  for (const x of [kiri, kanan]) {
    tembok(
      W, T - H, t,
      x + W / 2,
      (H + T) / 2,
      -t / 2
    );
  }

  // PANEL KAYU DEPAN
  // Mengelilingi area papan tulis.

  const panelAwal = kiri + W + 0.20;
  const panelAkhir = kanan - 0.20;
  const panelLebar = panelAkhir - panelAwal;

  const jumlahPanel = Math.ceil(panelLebar / 1.2);
  const lebarPanel = panelLebar / jumlahPanel;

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

  // DINDING BELAKANG

  const jw = UKURAN.jendela.lebar;
  const jh = UKURAN.jendela.tinggi;

  const bawah = UKURAN.jendela.tinggiDariLantai;
  const atas = bawah + jh;

  const posisiJendela = [
    L * 0.15,
    L * 0.5,
    L * 0.85,
  ];

  tembok(
    L, bawah, t,
    L / 2, bawah / 2, P + t / 2
  );

  tembok(
    L, T - atas, t,
    L / 2, (T + atas) / 2, P + t / 2
  );

  let batasX = 0;

  for (const x of posisiJendela) {
    const a = x - jw / 2;
    const b = x + jw / 2;

    if (a > batasX) {
      tembok(
        a - batasX, jh, t,
        (batasX + a) / 2,
        bawah + jh / 2,
        P + t / 2
      );
    }

    batasX = b;
  }

  if (batasX < L) {
    tembok(
      L - batasX, jh, t,
      (L + batasX) / 2,
      bawah + jh / 2,
      P + t / 2
    );
  }

  // Kayu di bawah dan di atas jendela.

  const lantaiBelakang = jumlah * tinggi;

  for (const x of posisiJendela) {
    tembok(
      jw + 0.12,
      bawah - lantaiBelakang,
      0.025,
      x,
      (bawah + lantaiBelakang) / 2,
      P - 0.013,
      kayu
    );

    tembok(
      jw + 0.12,
      T - atas,
      0.025,
      x,
      (T + atas) / 2,
      P - 0.013,
      kayu
    );
  }

  // DINDING KIRI DAN KANAN

  tembok(
    t, T, P,
    -t / 2, T / 2, P / 2
  );

  tembok(
    t, T, P,
    L + t / 2, T / 2, P / 2
  );

  // PANEL DEKORATIF

  const panel = buatPanelDinding();

  ruangan.add(panel);

  ruangan.userData.setLampuPanel = (nyala) => {
    panel.userData.setNyala?.(nyala);
  };

  // PLAFON UTAMA

  tembok(
    L, t, P,
    L / 2, T + t / 2, P / 2,
    plafon
  );

  // Lis plafon bagian samping.

  for (const x of [0.24, L - 0.24]) {
    tembok(
      0.48, 0.10, P,
      x, T - 0.05, P / 2,
      plafon
    );
  }

  // KORIDOR DI LUAR PINTU
  // Terlihat melalui kaca tanpa menduplikasi pintu.

  const keramik = buatMaterial({
    warna: 0xbca58b,
    roughness: 0.75,
  });

  const nat = buatMaterial({
    warna: 0x736b5e,
    roughness: 0.9,
  });

  tembok(
    L, 0.04, 2.8,
    L / 2, -0.02, -1.4,
    nat
  );

  const tile = 0.45;

  for (let x = tile / 2; x < L - tile / 2; x += tile) {
    for (let z = -tile / 2; z > -2.8 + tile / 2; z -= tile) {
      tembok(
        tile - 0.009,
        0.012,
        tile - 0.009,
        x, 0.006, z,
        keramik
      );
    }
  }

  tembok(
    L, 0.12, 2.8,
    L / 2, T - 0.10, -1.4,
    plafon
  );

  for (const x of [0.15, L / 2, L - 0.15]) {
    tembok(
      0.28, T, 0.28,
      x, T / 2, -2.5,
      dinding
    );
  }

  const luar = new THREE.Mesh(
    new THREE.PlaneGeometry(L, 3.4),
    new THREE.MeshBasicMaterial({
      map: muatTekstur(
        'textures/ruangan/pohon-foto.jpg',
        5, 1
      ),
      side: THREE.DoubleSide,
    })
  );

  luar.position.set(L / 2, 1.7, -3.4);
  luar.userData.pemandangan = true;

  ruangan.add(luar);

  return ruangan;
}

export function posisiBaris(i) {
  return {
    y: (i + 1) * UKURAN.undakan.tinggi,

    zAwal:
      UKURAN.areaDepan.kedalaman +
      i * UKURAN.undakan.kedalaman,
  };
}