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

// ============================================================
// POSISI EMPAT SECTION JENDELA BELAKANG
// Dipakai bersama oleh ruangan.js dan susunKelas.js.
// ============================================================

export function posisiJendelaBelakang() {
  // Dinding belakang (diukur):
  //   tiang ujung | [jendela  panel  jendela] | tiang jam | [jendela  panel  jendela] | tiang ujung
  // Tiap bagian berisi 2 kelompok jendela dengan panel putih di tengahnya,
  // diletakkan di tengah bagiannya.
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

/**
 * Tiga tiang putih di dinding belakang: tiang ujung kiri & kanan, dan tiang
 * jam di tengah. Dibuat sebagai mesh TERPISAH supaya bisa ditabrak di mode
 * jalan (taruh langsung di grup kelas, bukan di grup ruangan).
 */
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

  // x tengah tiang & seberapa dalam menonjol ke dalam ruangan.
  // "Kiri/kanan" dilihat sambil MENGHADAP JENDELA → kiri = sisi x besar.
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

  // semua material LED (pilar depan + tepi plafon), ikut tombol lampu
  const daftarLED = [];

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

  // jarak pintu ke pojok, dihitung supaya dinding di antara kedua pintu = 8.20 m (diukur)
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
  // 6. DINDING DEPAN DI ANTARA PINTU (diukur):
  //    pilar krem ber-LED | 6 panel kayu (papan tulis & TV) | pilar krem ber-LED
  // ==========================================================

  const DD = UKURAN.dindingDepan ?? {};
  const panelKayu = DD.panelKayu ?? [1.1, 1.1, 1.1, 1.1, 1.1, 1.1];
  const lebarPilarKiri = DD.lebarPilarKiri ?? 0.8;
  const lebarPilarKanan = DD.lebarPilarKanan ?? 0.8;
  const tinggiDepan = DD.tinggiKayu ?? tinggiPlafonDi(L / 2, 0.01);

  // LED kuning hangat di sisi pilar (lihat foto depan)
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
    // dua garis LED tegak di kedua sisi pilar
    for (const xs of [x0 + 0.03, x0 + lebarP - 0.03]) {
      tembok(0.025, tinggiDepan - 0.1, 0.01, xs, tinggiDepan / 2, 0.085, ledPilar);
    }
  }

  // panel kayu dari tepi pilar kiri sampai pilar kanan
  let xPanel = kiri + W + lebarPilarKiri;
  const lebarKayuTotal = panelKayu.reduce((a, b) => a + b, 0);
  const skala = (kanan - lebarPilarKanan - xPanel) / lebarKayuTotal;  // ±1 (jaga2 beda pembulatan)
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

  const lebarPilarTengah = UKURAN.dindingBelakang?.lebarTiang ?? 0.6;

  const batasPanelKiri =
    L / 2 - lebarPilarTengah / 2;

  const batasPanelKanan =
    L / 2 + lebarPilarTengah / 2;

  const marginPanel = lebarPilarTengah;   // tiang ujung kiri & kanan

  // Dua kelompok panel kayu, di antara tiang-tiang putih
  // (tiangnya dibuat di buatTiangBelakang, dipasang di susunKelas.js).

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
  // 9. TIANG PUTIH (tiang jam + tiang ujung)
  // ==========================================================
  // Dibuat terpisah oleh buatTiangBelakang() dan dipasang di
  // susunKelas.js, supaya bisa ditabrak saat mode jalan.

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
    daftarLED.forEach((m) => { m.emissiveIntensity = nyala ? 2.5 : 0; });
    plafonBertingkat.userData.pendar?.forEach((m) => { m.visible = nyala; });
  };

  // ==========================================================
  // 12. PLAFON BERTINGKAT (tepi melengkung + LED di tiap tepi)
  // ==========================================================

  const plafonBertingkat = buatPlafonBertingkat(plafon, daftarLED);
  ruangan.add(plafonBertingkat);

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
// PLAFON BERTINGKAT
// ------------------------------------------------------------
// Tiap tingkat = bidang datar dengan tepi belakang melengkung
// (zBatasPlafon). Di antara dua tingkat ada dinding tegak kecil
// (fascia) dengan garis LED di bagian bawahnya.
// ============================================================

function buatPlafonBertingkat(material, daftarLED) {
  const grup = new THREE.Group();
  grup.name = 'plafon-bertingkat';

  const { lebar: L, panjang: P } = UKURAN.ruangan;
  const { tingkat } = UKURAN.plafon;
  const N = 32;                                     // titik di sepanjang lengkungan
  const xs = Array.from({ length: N + 1 }, (_, k) => (L * k) / N);

  const zDepan = (i, x) => (i === 0 ? 0 : zBatasPlafon(i - 1, x));
  const zBelakang = (i, x) => (i === tingkat.length - 1 ? P : zBatasPlafon(i, x));

  // ---- bidang plafon tiap tingkat ----
  tingkat.forEach((t, i) => {
    const bentuk = new THREE.Shape();
    xs.forEach((x, k) => {
      const z = zDepan(i, x);
      if (k === 0) bentuk.moveTo(x, z); else bentuk.lineTo(x, z);
    });
    [...xs].reverse().forEach((x) => bentuk.lineTo(x, zBelakang(i, x)));
    bentuk.closePath();

    const geo = new THREE.ShapeGeometry(bentuk);
    geo.rotateX(Math.PI / 2);                       // (x, y) bentuk → (x, z) lantai, menghadap ke bawah
    const mesh = new THREE.Mesh(geo, material);
    mesh.material.side = THREE.DoubleSide;
    mesh.position.y = t.tinggi;
    mesh.receiveShadow = true;
    grup.add(mesh);
  });

  // ---- tepi antar tingkat: dinding kecil (fascia) + lampu LED tersembunyi ----
  // Seperti foto asli: di tepi tingkat ada garis LED kuning, cahayanya
  // memendar ke plafon tingkat yang LEBIH TINGGI (cove light).
  const led = new THREE.MeshStandardMaterial({
    color: 0xffefd6,
    emissive: UKURAN.plafon.warnaLED ?? 0xffbd73,
    emissiveIntensity: 2.5,
    roughness: 0.4,
    side: THREE.DoubleSide,
  });
  daftarLED.push(led);

  // pita tegak mengikuti lengkungan tepi i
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

  // tekstur pendar: terang di tepi lampu → memudar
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
  // jangan dibalik: bagian atas kanvas (paling terang) = v 0 = menempel di tepi lampu
  teksturPendar.flipY = false;

  const pendar = new THREE.MeshBasicMaterial({
    map: teksturPendar,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const daftarPendar = [];

  // pita pendar mendatar di plafon, mulai dari tepi i lalu memanjang ke BELAKANG
  // (ke arah tingkat yang lebih tinggi). v = 0 di tepi, v = 1 sejauh "lebar".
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
    // dinding kecil di tepi tingkat
    if (atas - bawah > 0.005) grup.add(pita(i, bawah, atas, 0, material));
    // garis LED di sudut atas tepi (tempat tingkat tinggi bertemu tepi)
    grup.add(pita(i, atas - 0.03, atas - 0.002, -0.004, led));
    // pendar kuning di plafon tingkat yang lebih tinggi
    grup.add(pitaPendar(i, atas - 0.003, 0.6));
  }
  grup.userData.pendar = daftarPendar;

  // garis LED di dekat dinding depan (seperti di foto depan)
  const ledDepan = new THREE.Mesh(
    new THREE.BoxGeometry(L - 0.2, 0.03, 0.02),
    led
  );
  ledDepan.position.set(L / 2, tingkat[0].tinggi - 0.015, 0.25);
  grup.add(ledDepan);

  return grup;
}

// ============================================================
// POSISI LANTAI SETIAP BARIS
// ============================================================

export function posisiBaris(i) {
  return {
    y: tinggiTingkat(i + 1),

    zAwal: zTepiUndakan(i),
  };
}