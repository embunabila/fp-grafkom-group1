
import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial, WARNA } from '../shared/materials.js';
import { box } from '../shared/helpers.js';
import { buatPanelDinding } from './panelDinding.js';

export function buatRuangan() {
  const ruangan = new THREE.Group();

  const {
    lebar,
    panjang,
    tinggiPlafon,
    tebalDinding: t,
  } = UKURAN.ruangan;

  const {
    jumlah,
    tinggi,
    kedalaman,
  } = UKURAN.undakan;

  const awalUndakan = UKURAN.areaDepan.kedalaman;

  // ========================================================
  // MATERIAL
  // ========================================================

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;

  const ctx = canvas.getContext('2d');

  const warnaKayu = [
    '#827768',
    '#897c6b',
    '#918372',
    '#7e7365',
    '#887b6b',
  ];

  const tinggiPapan = 128;
  const lebarPapan = 256;

  for (let y = 0; y < 1024; y += tinggiPapan) {
    const baris = Math.floor(y / tinggiPapan);
    const offset = baris % 2 === 0 ? 0 : -128;

    for (let x = offset; x < 1024; x += lebarPapan) {
      ctx.fillStyle =
        warnaKayu[(baris + Math.floor(x / lebarPapan) + 5) % 5];

      ctx.fillRect(x, y, lebarPapan, tinggiPapan);

      ctx.strokeStyle = 'rgba(40, 32, 24, 0.10)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, lebarPapan, tinggiPapan);
    }
  }

  const tekstur = new THREE.CanvasTexture(canvas);
  tekstur.colorSpace = THREE.SRGBColorSpace;
  tekstur.wrapS = THREE.RepeatWrapping;
  tekstur.wrapT = THREE.RepeatWrapping;
  tekstur.anisotropy = 8;

  const lantai = buatMaterial({
    warna: 0xffffff,
    roughness: 0.9,
  });

  lantai.map = tekstur;

  const sisiUndakan = buatMaterial({
    warna: 0x766653,
    roughness: 0.9,
  });

  const dinding = buatMaterial({
    warna: WARNA.dinding,
    roughness: 0.9,
  });

  const plafon = buatMaterial({
    warna: WARNA.plafon,
    roughness: 1,
  });

  // ========================================================
  // LANTAI
  // ========================================================

  ruangan.add(
    box(
      lebar,
      0.05,
      panjang,
      lantai,
      lebar / 2,
      -0.025,
      panjang / 2
    )
  );

  // ========================================================
  // UNDAKAN
  // ========================================================

  const materialUndakan = [
    sisiUndakan,
    sisiUndakan,
    lantai,
    sisiUndakan,
    sisiUndakan,
    sisiUndakan,
  ];

  for (let i = 0; i < jumlah; i++) {
    const zAwal = awalUndakan + i * kedalaman;

    const dalam =
      i === jumlah - 1
        ? panjang - zAwal
        : kedalaman;

    const tinggiUndakan = (i + 1) * tinggi;

    const undakan = new THREE.Mesh(
      new THREE.BoxGeometry(
        lebar,
        tinggiUndakan,
        dalam
      ),
      materialUndakan
    );

    undakan.position.set(
      lebar / 2,
      tinggiUndakan / 2,
      zAwal + dalam / 2
    );

    undakan.castShadow = true;
    undakan.receiveShadow = true;

    ruangan.add(undakan);
  }

  // ========================================================
  // DINDING DEPAN - DUA BUKAAN PINTU
  // ========================================================

  const lebarPintu = UKURAN.pintu.lebar;
  const tinggiPintu = UKURAN.pintu.tinggi;

  const jarakPintu = 0.5;

  const posisiPintu = [
    jarakPintu,
    lebar - jarakPintu - lebarPintu,
  ];

  const batas = [
    0,
    posisiPintu[0],
    posisiPintu[0] + lebarPintu,
    posisiPintu[1],
    posisiPintu[1] + lebarPintu,
    lebar,
  ];

  for (let i = 0; i < batas.length - 1; i += 2) {
    const awal = batas[i];
    const akhir = batas[i + 1];

    if (akhir > awal) {
      const tembok = box(
        akhir - awal,
        tinggiPlafon,
        t,
        dinding,
        (awal + akhir) / 2,
        tinggiPlafon / 2,
        -t / 2
      );

      tembok.castShadow = false;
      ruangan.add(tembok);
    }
  }

  if (tinggiPlafon > tinggiPintu) {
    const atas = box(
      lebar,
      tinggiPlafon - tinggiPintu,
      t,
      dinding,
      lebar / 2,
      (tinggiPlafon + tinggiPintu) / 2,
      -t / 2
    );

    atas.castShadow = false;
    ruangan.add(atas);
  }


  // ========================================================
  // DINDING BELAKANG - BUKAAN JENDELA
  // ========================================================

  const lebarJendela = 4.2;
  const tinggiJendela = UKURAN.jendela.tinggi;

  const bawahJendela = UKURAN.jendela.tinggiDariLantai;
  const atasJendela = bawahJendela + tinggiJendela;

  // Posisi tengah tiga kelompok jendela
  const posisiJendela = [
    lebar * 0.15,
    lebar * 0.5,
    lebar * 0.85,
  ];

  const bawah = box(
    lebar,
    bawahJendela,
    t,
    dinding,
    lebar / 2,
    bawahJendela / 2,
    panjang + t / 2
  );

  const atas = box(
    lebar,
    tinggiPlafon - atasJendela,
    t,
    dinding,
    lebar / 2,
    (tinggiPlafon + atasJendela) / 2,
    panjang + t / 2
  );

  bawah.castShadow = false;
  atas.castShadow = false;

  ruangan.add(bawah, atas);

  const batasJendela = [];

  for (const x of posisiJendela) {
    batasJendela.push({
      awal: x - lebarJendela / 2,
      akhir: x + lebarJendela / 2,
    });
  }

  let batasX = 0;

  for (const j of batasJendela) {
    if (j.awal > batasX) {
      const bagian = box(
        j.awal - batasX,
        tinggiJendela,
        t,
        dinding,
        (j.awal + batasX) / 2,
        (bawahJendela + atasJendela) / 2,
        panjang + t / 2
      );

      bagian.castShadow = false;
      ruangan.add(bagian);
    }

    batasX = j.akhir;
  }

  if (batasX < lebar) {
    const bagian = box(
      lebar - batasX,
      tinggiJendela,
      t,
      dinding,
      (lebar + batasX) / 2,
      (bawahJendela + atasJendela) / 2,
      panjang + t / 2
    );

    bagian.castShadow = false;
    ruangan.add(bagian);
  }

  // ========================================================
  // DINDING SAMPING
  // ========================================================

  const kiri = box(
    t,
    tinggiPlafon,
    panjang,
    dinding,
    -t / 2,
    tinggiPlafon / 2,
    panjang / 2
  );

  const kanan = box(
    t,
    tinggiPlafon,
    panjang,
    dinding,
    lebar + t / 2,
    tinggiPlafon / 2,
    panjang / 2
  );

  kiri.castShadow = false;
  kanan.castShadow = false;

  ruangan.add(kiri, kanan);

  // ========================================================
  // PANEL DEKORATIF
  // ========================================================

  const panel = buatPanelDinding();
  ruangan.add(panel);

  // ========================================================
  // PLAFON
  // ========================================================

  const atap = box(
    lebar,
    t,
    panjang,
    plafon,
    lebar / 2,
    tinggiPlafon + t / 2,
    panjang / 2
  );

  atap.castShadow = false;
  ruangan.add(atap);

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
