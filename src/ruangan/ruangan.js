// Builds the room shell: tiered floor, walls, front wood panels, back wall,
// side wall panels, stepped ceiling with LED strips, and the corridor outside the doors.

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial, muatTekstur } from '../shared/materials.js';
import { box } from '../shared/helpers.js';
import { buatPanelDinding } from './panelDinding.js';
import {
  buatGeometriUndakan,
  buatGeometriCekungan,
  tinggiTingkat,
  zTepiUndakan,
  zBatasPlafon,
  tinggiPlafonDi,
} from '../shared/layoutAuditorium.js';

// x positions of the back windows: two window groups in each wall section between pillars
export function posisiJendelaBelakang() {
  const L = UKURAN.ruangan.lebar;
  const w = UKURAN.jendela.lebar;
  const gap = UKURAN.jendela.jarakKelompok ?? 0.77;
  const tiang = UKURAN.dindingBelakang?.lebarTiang ?? 0.6;

  const lebarBagian = (L - 3 * tiang) / 2;
  const tengahBagian = [tiang + lebarBagian / 2, L - tiang - lebarBagian / 2];

  const posisi = [];
  for (const xc of tengahBagian) {
    posisi.push(xc - (w + gap) / 2, xc + (w + gap) / 2);
  }
  return posisi;
}

// The three white pillars on the back wall (separate meshes so they can be collided with)
export function buatTiangBelakang(material) {
  const { lebar: L, panjang: P, tinggiPlafon: T } = UKURAN.ruangan;
  const {
    lebarTiang: w = 0.6,
    dalamTiangTengah = 0.6,
    dalamTiangKiri = 0.38,
    dalamTiangKanan = 0.20,
  } = UKURAN.dindingBelakang ?? {};
  const yLantai = tinggiTingkat(UKURAN.undakan.jumlah);
  const h = T - yLantai;

  const daftar = [
    { x: w / 2, d: dalamTiangKanan, nama: 'tiang-belakang-kanan' },
    { x: L / 2, d: dalamTiangTengah, nama: 'tiang-jam' },
    { x: L - w / 2, d: dalamTiangKiri, nama: 'tiang-belakang-kiri' },
  ];

  return daftar.map(({ x, d, nama }) => {
    const tiang = box(w, h, d, material, x, yLantai + h / 2, P - d / 2);
    tiang.name = nama;
    return tiang;
  });
}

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

  // Materials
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

  const daftarLED = [];

  // Helpers: floor box and wall box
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

  // Bottom floor, then one extruded block per tier plus its aisle step notches
  lantaiBox(
    L,
    0.05,
    P,
    L / 2,
    -0.025,
    P / 2
  );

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

for (let i = 0; i < jumlah; i++) {
  for (const geo of buatGeometriCekungan(i)) {
    const cekung = new THREE.Mesh(geo, lantai);
    cekung.name = `cekungan-tangga-${i + 1}`;
    cekung.castShadow = true;
    cekung.receiveShadow = true;
    ruangan.add(cekung);
  }
}

  // Front wall with two door openings
  const W = UKURAN.pintu.lebar;
  const H = UKURAN.pintu.tinggi;

  const marginPintu = (L - (UKURAN.pintu.jarakAntarPintu ?? L - 1 - 2 * W)) / 2 - W;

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

  // Front wall between the doors: cream pillars with LED strips and six wood panels
  const DD = UKURAN.dindingDepan ?? {};
  const panelKayu = DD.panelKayu ?? [1.1, 1.1, 1.1, 1.1, 1.1, 1.1];
  const lebarPilarKiri = DD.lebarPilarKiri ?? 0.8;
  const lebarPilarKanan = DD.lebarPilarKanan ?? 0.8;
  const tinggiDepan = DD.tinggiKayu ?? tinggiPlafonDi(L / 2, 0.01);

  const ledPilar = new THREE.MeshStandardMaterial({
    color: 0xffefd6,
    emissive: UKURAN.plafon?.warnaLED ?? 0xffbd73,
    emissiveIntensity: 2.5,
    roughness: 0.5,
  });
  daftarLED.push(ledPilar);

  const pilarDepan = [
    [kiri + W, lebarPilarKiri],
    [kanan - lebarPilarKanan, lebarPilarKanan],
  ];
  for (const [x0, lebarP] of pilarDepan) {
    tembok(lebarP, tinggiDepan, 0.08, x0 + lebarP / 2, tinggiDepan / 2, 0.04, dinding);
    for (const xs of [x0 + 0.03, x0 + lebarP - 0.03]) {
      tembok(0.025, tinggiDepan - 0.1, 0.01, xs, tinggiDepan / 2, 0.085, ledPilar);
    }
  }

  let xPanel = kiri + W + lebarPilarKiri;
  const lebarKayuTotal = panelKayu.reduce((a, b) => a + b, 0);
  const skala = (kanan - lebarPilarKanan - xPanel) / lebarKayuTotal;
  for (const lp of panelKayu) {
    const w = lp * skala;
    tembok(
      w - 0.006,
      tinggiDepan,
      0.025,
      xPanel + w / 2,
      tinggiDepan / 2,
      0.013,
      kayu
    );
    xPanel += w;
  }

  // Back wall with window openings
  const jw = UKURAN.jendela.lebar;
  const jh = UKURAN.jendela.tinggi;

  const lantaiBelakang =
    tinggiTingkat(jumlah);

  const bawah =
    lantaiBelakang + UKURAN.jendela.tinggiDariLantaiBelakang;

  const atas = bawah + jh;

  const posisiJendela =
    posisiJendelaBelakang();

  tembok(
    L,
    bawah,
    t,
    L / 2,
    bawah / 2,
    P + t / 2
  );

  tembok(
    L,
    T - atas,
    t,
    L / 2,
    (T + atas) / 2,
    P + t / 2
  );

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

  // Wood panels on the back wall, between the pillars
  const lebarPilarTengah = UKURAN.dindingBelakang?.lebarTiang ?? 0.6;

  const batasPanelKiri =
    L / 2 - lebarPilarTengah / 2;

  const batasPanelKanan =
    L / 2 + lebarPilarTengah / 2;

  const marginPanel = lebarPilarTengah;

  const kelompokPanel = [
    [marginPanel, batasPanelKiri],
    [batasPanelKanan, L - marginPanel],
  ];

  for (const [a, b] of kelompokPanel) {
    const w = b - a;
    const x = (a + b) / 2;

    tembok(
      w,
      bawah - lantaiBelakang,
      0.026,
      x,
      (bawah + lantaiBelakang) / 2,
      P - 0.014,
      kayu
    );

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

  // Side walls with wood/stripe panels and LED strips
  const panel = buatPanelDinding();

  ruangan.add(panel);

  ruangan.userData.setLampuPanel = (nyala) => {
    panel.userData.setNyala?.(nyala);
    daftarLED.forEach((m) => { m.emissiveIntensity = nyala ? 2.5 : 0; });
    plafonBertingkat.userData.pendar?.forEach((m) => { m.visible = nyala; });
  };

  // Stepped ceiling
  const plafonBertingkat = buatPlafonBertingkat(plafon, daftarLED);
  ruangan.add(plafonBertingkat);

  // Corridor outside the doors: tiled floor, walls and outside view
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

  tembok(
    L,
    0.12,
    2.8,
    L / 2,
    T - 0.10,
    -1.4,
    plafon
  );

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

// Stepped ceiling: one flat level per section with a curved back edge.
// Between levels there is a small vertical face with an LED line; its glow spreads onto the higher level.
function buatPlafonBertingkat(material, daftarLED) {
  const grup = new THREE.Group();
  grup.name = 'plafon-bertingkat';

  const { lebar: L, panjang: P } = UKURAN.ruangan;
  const { tingkat } = UKURAN.plafon;
  const N = 32;
  const xs = Array.from({ length: N + 1 }, (_, k) => (L * k) / N);

  const zDepan = (i, x) => (i === 0 ? 0 : zBatasPlafon(i - 1, x));
  const zBelakang = (i, x) => (i === tingkat.length - 1 ? P : zBatasPlafon(i, x));

  tingkat.forEach((t, i) => {
    const bentuk = new THREE.Shape();
    xs.forEach((x, k) => {
      const z = zDepan(i, x);
      if (k === 0) bentuk.moveTo(x, z); else bentuk.lineTo(x, z);
    });
    [...xs].reverse().forEach((x) => bentuk.lineTo(x, zBelakang(i, x)));
    bentuk.closePath();

    const geo = new THREE.ShapeGeometry(bentuk);
    geo.rotateX(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, material);
    mesh.material.side = THREE.DoubleSide;
    mesh.position.y = t.tinggi;
    mesh.receiveShadow = true;
    grup.add(mesh);
  });

  const led = new THREE.MeshStandardMaterial({
    color: 0xffefd6,
    emissive: UKURAN.plafon.warnaLED ?? 0xffbd73,
    emissiveIntensity: 2.5,
    roughness: 0.4,
    side: THREE.DoubleSide,
  });
  daftarLED.push(led);

  function pita(i, yBawah, yAtas, geserZ, mat) {
    const pos = [];
    const idx = [];
    xs.forEach((x, k) => {
      const z = zBatasPlafon(i, x) + geserZ;
      pos.push(x, yBawah, z, x, yAtas, z);
      if (k < N) {
        const a = 2 * k;
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, mat);
  }

  const kanvas = document.createElement('canvas');
  kanvas.width = 16;
  kanvas.height = 128;
  const ctx = kanvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, 'rgba(255,215,165,0.85)');
  grad.addColorStop(0.3, 'rgba(255,185,105,0.35)');
  grad.addColorStop(1, 'rgba(255,180,100,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 16, 128);
  const teksturPendar = new THREE.CanvasTexture(kanvas);
  teksturPendar.colorSpace = THREE.SRGBColorSpace;
  teksturPendar.flipY = false;

  const pendar = new THREE.MeshBasicMaterial({
    map: teksturPendar,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const daftarPendar = [];

  function pitaPendar(i, y, lebar) {
    const pos = [];
    const uv = [];
    const idx = [];
    xs.forEach((x, k) => {
      const z = zBatasPlafon(i, x) + 0.01;
      pos.push(x, y, z, x, y, z + lebar);
      uv.push(k / N, 0, k / N, 1);
      if (k < N) {
        const a = 2 * k;
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    const mesh = new THREE.Mesh(geo, pendar);
    mesh.renderOrder = 2;
    daftarPendar.push(mesh);
    return mesh;
  }

  for (let i = 0; i < tingkat.length - 1; i++) {
    const bawah = Math.min(tingkat[i].tinggi, tingkat[i + 1].tinggi);
    const atas = Math.max(tingkat[i].tinggi, tingkat[i + 1].tinggi);
    if (atas - bawah > 0.005) grup.add(pita(i, bawah, atas, 0, material));
    grup.add(pita(i, atas - 0.03, atas - 0.002, -0.004, led));
    grup.add(pitaPendar(i, atas - 0.003, 0.6));
  }
  grup.userData.pendar = daftarPendar;

  const ledDepan = new THREE.Mesh(
    new THREE.BoxGeometry(L - 0.2, 0.03, 0.02),
    led
  );
  ledDepan.position.set(L / 2, tingkat[0].tinggi - 0.015, 0.25);
  grup.add(ledDepan);

  return grup;
}

// Floor position of tier row i
export function posisiBaris(i) {
  return {
    y: tinggiTingkat(i + 1),

    zAwal: zTepiUndakan(i),
  };
}