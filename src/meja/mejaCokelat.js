// Simple brown desk (not placed in the room at the moment).

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { box } from '../shared/helpers.js';
import { buatMaterial, WARNA } from '../shared/materials.js';
import { bahanKayu, buatRangkaMeja, buatStopkontak } from './komponenMeja.js';

export function buatMejaCokelat() {
  const meja = new THREE.Group();
  const { panjang, kedalaman, tinggi, tebalDaun, tebalRangka = 0.04 } = UKURAN.mejaCokelat;

  const kayu = bahanKayu(panjang, kedalaman, true);
  const besi = buatMaterial({ warna: WARNA.hitam, metalness: 0.5, roughness: 0.5 });

  meja.add(box(panjang, tebalDaun, kedalaman, kayu, 0, tinggi - tebalDaun / 2, 0));
  meja.add(buatRangkaMeja({ panjang, kedalaman, tinggi, tebalDaun, tebal: tebalRangka, material: besi }));

  for (const x of [-0.45, 0.45]) {
    const stopkontak = buatStopkontak();
    stopkontak.position.set(x, tinggi, -kedalaman / 2 + 0.1);
    meja.add(stopkontak);
  }

  meja.userData.bisaDisorot = true;
  return meja;
}