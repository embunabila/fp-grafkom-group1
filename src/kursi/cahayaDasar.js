// Base lighting: ambient + hemisphere light, with day and night presets.

import * as THREE from 'three';

// Light colors and intensities for day and night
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

  const hemi = new THREE.HemisphereLight(
    MODE_CAHAYA.siang.warnaLangit,
    MODE_CAHAYA.siang.warnaLantai,
    MODE_CAHAYA.siang.intensitasHemi
  );

  hemi.name = 'Hemisphere Light';

  const ambient = new THREE.AmbientLight(
    MODE_CAHAYA.siang.warnaAmbient,
    MODE_CAHAYA.siang.intensitasAmbient
  );

  ambient.name = 'Ambient Light';

  grup.add(hemi, ambient);

  grup.userData.malam = false;

  grup.userData.setMalam = (malam) => {
    const mode = malam
      ? MODE_CAHAYA.malam
      : MODE_CAHAYA.siang;

    hemi.color.setHex(mode.warnaLangit);
    hemi.groundColor.setHex(mode.warnaLantai);
    hemi.intensity = mode.intensitasHemi;

    ambient.color.setHex(mode.warnaAmbient);
    ambient.intensity = mode.intensitasAmbient;

    grup.userData.malam = Boolean(malam);
  };

  return grup;
}