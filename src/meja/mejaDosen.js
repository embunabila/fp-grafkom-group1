// Lecturer desk: white top that curves down into the floor on the right,
// a cabinet on the left, a brown front panel and an L-shaped side unit.

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial } from '../shared/materials.js';
import { bahanPutih, bahanKayu } from './komponenMeja.js';
import { box } from '../shared/helpers.js';

// Front-view profile of the top + curved side + foot, extruded to the desk depth
function profilDaunLengkung(W, H, t, r, o, L) {
  const kiri = -W / 2;
  const kanan = W / 2;
  const rb = 0.12;
  const xBawah = kanan + o;
  const xUjungTelapak = xBawah - L;

  const s = new THREE.Shape();
  s.moveTo(kiri, H);
  s.lineTo(kanan - r, H);
  s.quadraticCurveTo(kanan, H, kanan + o * (r / H), H - r);
  s.lineTo(xBawah, rb);
  s.quadraticCurveTo(xBawah, 0, xBawah - rb, 0);
  s.lineTo(xUjungTelapak, 0);
  s.lineTo(xUjungTelapak, t);
  s.lineTo(xBawah - rb, t);
  s.quadraticCurveTo(xBawah - t, t, xBawah - t, rb);
  s.lineTo(kanan + o * (r / H) - t, H - r);
  s.quadraticCurveTo(kanan - t, H - t, kanan - r, H - t);
  s.lineTo(kiri, H - t);
  s.closePath();
  return s;
}

// L-shaped side unit: open shelf with an amplifier, and a 3-drawer cabinet
function buatMejaTambahan({ lebar, kedalaman, tinggi, panjangRak }, putih, mukaLaci) {
  const g = new THREE.Group();
  const tebal = 0.025;
  const alas = 0.05;
  const panjangLaci = kedalaman - panjangRak;

  g.add(box(lebar, tebal, kedalaman, putih, 0, tinggi - tebal / 2, -kedalaman / 2));

  const zRak = -panjangRak / 2;
  const tinggiDalam = tinggi - tebal;
  g.add(box(tebal, tinggiDalam, panjangRak, putih,
    -lebar / 2 + tebal / 2, tinggiDalam / 2, zRak));
  g.add(box(lebar, alas, panjangRak, putih, 0, alas / 2, zRak));
  g.add(box(lebar, tebal, panjangRak, putih,
    0, tinggiDalam * 0.55, zRak));

  const besiAmp = buatMaterial({ warna: 0x9a9da3, metalness: 0.7, roughness: 0.35 });
  g.add(box(lebar * 0.8, 0.09, panjangRak * 0.8, besiAmp,
    0, alas + 0.045, zRak));

  const zLaci = -panjangRak - panjangLaci / 2;
  g.add(box(lebar, tinggiDalam, panjangLaci, putih, 0, tinggiDalam / 2, zLaci));

  g.add(box(lebar, tinggiDalam, tebal, putih,
    0, tinggiDalam / 2, -panjangRak));

  const celah = 0.008;
  const tinggiLaci = (tinggiDalam - alas - celah * 4) / 3;
  for (let i = 0; i < 3; i++) {
    const y = alas + celah + tinggiLaci / 2 + i * (tinggiLaci + celah);
    g.add(box(0.012, tinggiLaci, panjangLaci - celah * 2, mukaLaci,
      lebar / 2 + 0.006, y, zLaci));
  }

  return g;
}

export function buatMejaDosen() {
  const meja = new THREE.Group();
  const {
    panjang: W, kedalaman: D, tinggi: H,
    tebalDaun: t = 0.05, radiusLengkung: r = 0.25,
    kakiMelebar: o = 0.10, panjangTelapak: L = 0.42,
    lebarLemari = 0.45,
    tambahan = { lebar: 0.5, kedalaman: 0.85, tinggi: 0.68, panjangRak: 0.45 },
  } = UKURAN.mejaDosen;

  const putih = bahanPutih(0.3);
  const mukaLaci = bahanPutih(0.45);
  mukaLaci.color.set(0xe9e9e6);
  const kayu = bahanKayu(W, H, true);

  const geo = new THREE.ExtrudeGeometry(profilDaunLengkung(W, H, t, r, o, L), {
    depth: D,
    bevelEnabled: false,
    curveSegments: 24,
  });
  geo.translate(0, 0, -D / 2);
  const daun = new THREE.Mesh(geo, putih);
  daun.castShadow = true;
  daun.receiveShadow = true;
  meja.add(daun);

  const tinggiLemari = H - t;
  meja.add(box(lebarLemari, tinggiLemari, D, putih,
    -W / 2 + lebarLemari / 2, tinggiLemari / 2, 0));

  const xPanelKiri = -W / 2 + lebarLemari;
  const xSisiDalam = W / 2 + o * (r / H) - t - 0.005;
  const yPanelBawah = 0.16;
  const yPanelAtas = H - t;
  const bentukPanel = new THREE.Shape();
  bentukPanel.moveTo(xPanelKiri, yPanelBawah);
  bentukPanel.lineTo(xSisiDalam, yPanelBawah);
  bentukPanel.lineTo(xSisiDalam, H - r);
  bentukPanel.quadraticCurveTo(W / 2 - t - 0.005, yPanelAtas, W / 2 - r, yPanelAtas);
  bentukPanel.lineTo(xPanelKiri, yPanelAtas);
  bentukPanel.closePath();
  const geoPanel = new THREE.ExtrudeGeometry(bentukPanel, {
    depth: 0.02, bevelEnabled: false, curveSegments: 16,
  });
  geoPanel.translate(0, 0, D / 2 - 0.07);
  const panel = new THREE.Mesh(geoPanel, kayu);
  panel.castShadow = true;
  panel.receiveShadow = true;
  meja.add(panel);

  const tambahanL = buatMejaTambahan(tambahan, putih, mukaLaci);
  tambahanL.position.set(-W / 2 + tambahan.lebar / 2, 0, -D / 2);
  meja.add(tambahanL);

  meja.userData.bisaDisorot = true;
  return meja;
}