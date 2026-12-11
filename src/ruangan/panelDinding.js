// Side wall panels: repeating bays of wood panel, gray stripe panel and
// cream wall, with a warm LED strip and a soft glow next to each wood panel.

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { tinggiTingkat, tingkatDiZ, tinggiPlafonDi } from '../shared/layoutAuditorium.js';
import { box } from '../shared/helpers.js';
import { buatMaterial, muatTekstur } from '../shared/materials.js';

export function buatPanelDinding() {
  const panel = new THREE.Group();

  const {
    lebar: L,
    panjang: P,
    tinggiPlafon: T,
  } = UKURAN.ruangan;

  const kayu = buatMaterial({
    warna: 0xffffff,
    roughness: 0.5,
  });

  kayu.map = muatTekstur(
    'textures/ruangan/panel-kayu-foto.jpg'
  );

  const krem = buatMaterial({
    warna: 0xeceae4,
    roughness: 0.84,
  });

  const abu = buatMaterial({
    warna: 0xb6b2a7,
    roughness: 0.72,
  });

  const hitam = buatMaterial({
    warna: 0x252523,
    roughness: 0.85,
  });

  // LED strip material and a gradient texture for the glow
  const led = new THREE.MeshStandardMaterial({
    color: 0xffefd6,
    emissive: 0xffbd73,
    emissiveIntensity: 2.5,
    roughness: 0.4,
  });

  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 16;

  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 128, 0);

  grad.addColorStop(0, 'rgba(255,215,165,0.65)');
  grad.addColorStop(0.3, 'rgba(255,180,100,0.25)');
  grad.addColorStop(1, 'rgba(255,180,100,0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 16);

  const teksturGlow = new THREE.CanvasTexture(canvas);

  teksturGlow.colorSpace = THREE.SRGBColorSpace;

  const glow = new THREE.MeshBasicMaterial({
    map: teksturGlow,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide,
  });

  const daftarGlow = [];

  // Add a box to a group
  function tambah(parent, w, h, d, mat, x, y, z) {
    const mesh = box(w, h, d, mat, x, y, z);

    mesh.castShadow = false;
    mesh.receiveShadow = true;

    parent.add(mesh);

    return mesh;
  }

  const jumlahBay = 6;
  const panjangBay = (P - 0.24) / jumlahBay;

  // Left and right walls; each bay follows the floor height of its tier
  for (const sisi of [-1, 1]) {
    for (let i = 0; i < jumlahBay; i++) {
      const z = 0.12 + (i + 0.5) * panjangBay;

      const tingkat = tingkatDiZ(z);

      const yLantai = tinggiTingkat(tingkat);

      const dasarPanel = yLantai + 0.67;
      const xDinding = sisi === -1 ? 0 : L;
      const atasPanel = Math.min(
        tinggiPlafonDi(xDinding, z - panjangBay / 2 + 0.01),
        tinggiPlafonDi(xDinding, z + panjangBay / 2 - 0.01)
      ) - 0.10;
      const h = atasPanel - dasarPanel;
      const w = panjangBay - 0.025;

      const grup = new THREE.Group();

      grup.position.set(
        sisi === -1 ? 0.10 : L - 0.10,
        dasarPanel + h / 2,
        z
      );

      const sudutPanel = THREE.MathUtils.degToRad(4);

      grup.rotation.y =
        sisi === -1
          ? Math.PI / 2 + sudutPanel
          : -Math.PI / 2 - sudutPanel;
      panel.add(grup);

      tambah(
        grup,
        w,
        dasarPanel,
        0.026,
        kayu,
        0,
        -h / 2 - dasarPanel / 2,
        0
      );

      tambah(
        grup,
        w,
        h,
        0.022,
        krem,
        0, 0, 0
      );

      const lebarKayu = w * 0.30;
      const xKayu = -w / 2 + lebarKayu / 2;

      tambah(
        grup,
        lebarKayu,
        h,
        0.035,
        kayu,
        xKayu, 0, 0.018
      );

      const lebarBilah = w * 0.19;
      const xBilah = w / 2 - lebarBilah / 2;

      tambah(
        grup,
        lebarBilah,
        h,
        0.038,
        abu,
        xBilah, 0, 0.018
      );

      const jumlahGaris = 6;

      for (let j = 0; j < jumlahGaris; j++) {
        tambah(
          grup,
          0.009,
          h,
          0.012,
          hitam,
          xBilah - lebarBilah / 2 +
            (j + 0.5) * lebarBilah / jumlahGaris,
          0,
          0.043
        );
      }

      const xLed = xKayu - lebarKayu / 2 + 0.014;

      tambah(
        grup,
        0.012,
        h - 0.015,
        0.008,
        led,
        xLed,
        0,
        0.043
      );

      const efek = new THREE.Mesh(
        new THREE.PlaneGeometry(0.14, h - 0.02),
        glow
      );

      efek.position.set(
        xLed + 0.07,
        0,
        0.041
      );

      grup.add(efek);
      daftarGlow.push(efek);
    }
  }

  // Turn the LED strips on/off (used by the Lights button)
  panel.userData.setNyala = (nyala) => {
    led.emissiveIntensity = nyala ? 2.5 : 0;

    daftarGlow.forEach((objek) => {
      objek.visible = nyala;
    });
  };

  return panel;
}