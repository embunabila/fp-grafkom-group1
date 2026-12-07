// ============================================================
// 💺 CAHAYADASAR.JS — PEMILIK: DELLA
// ------------------------------------------------------------
// Cahaya dasar ruangan dan pengaturan mode siang/malam.
//
// AmbientLight    : pencahayaan merata.
// HemisphereLight : cahaya atas dan pantulan lantai.
//
// Cahaya matahari dan lampu plafon diatur oleh modul lain.
// ============================================================

import * as THREE from 'three';

// konfigurasi pencahayaan siang dan malam
const MODE_CAHAYA = {
  siang: {
    warnaLangit: 0xf5f8ff,
    warnaLantai: 0xa58b72,
    intensitasHemi: 0.95,

    warnaAmbient: 0xffffff,
    intensitasAmbient: 0.38,
  },

  malam: {
    warnaLangit: 0xb8c8e0,
    warnaLantai: 0x66584c,
    intensitasHemi: 0.22,

    warnaAmbient: 0xd8e2f2,
    intensitasAmbient: 0.12,
  },
};

export function buatCahayaDasar() {
  const grup = new THREE.Group();
  grup.name = 'Cahaya Dasar Ruangan';

  // pencahayaan dari atas dan pantulan lantai
  const hemi = new THREE.HemisphereLight(
    MODE_CAHAYA.siang.warnaLangit,
    MODE_CAHAYA.siang.warnaLantai,
    MODE_CAHAYA.siang.intensitasHemi
  );

  hemi.name = 'Hemisphere Light';

  // pencahayaan merata pada seluruh objek
  const ambient = new THREE.AmbientLight(
    MODE_CAHAYA.siang.warnaAmbient,
    MODE_CAHAYA.siang.intensitasAmbient
  );

  ambient.name = 'Ambient Light';

  grup.add(hemi, ambient);

  // menyimpan mode pencahayaan aktif
  grup.userData.malam = false;

  // dipanggil melalui main.js saat tombol siang/malam diklik
  grup.userData.setMalam = (malam) => {
    const mode = malam
      ? MODE_CAHAYA.malam
      : MODE_CAHAYA.siang;

    // pengaturan hemisphere light
    hemi.color.setHex(mode.warnaLangit);
    hemi.groundColor.setHex(mode.warnaLantai);
    hemi.intensity = mode.intensitasHemi;

    // pengaturan ambient light
    ambient.color.setHex(mode.warnaAmbient);
    ambient.intensity = mode.intensitasAmbient;

    grup.userData.malam = Boolean(malam);
  };

  return grup;
}