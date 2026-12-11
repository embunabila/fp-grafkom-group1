// Sunlight coming through the back windows (directional light with shadows).

import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';

const INTENSITAS_SIANG = 1.45;

// setMalam() lowers the sunlight at night
export function buatCahayaJendela() {
  const grup = new THREE.Group();
  const { lebar, panjang, tinggiPlafon } = UKURAN.ruangan;

  const matahari = new THREE.DirectionalLight(0xfff1d6, INTENSITAS_SIANG);
  matahari.position.set(
    lebar * 0.65,
    6.5,
    panjang + 7
  );

  matahari.target.position.set(
    lebar * 0.5,
    0.5,
    panjang * 0.35
  );

  matahari.castShadow = true;
  matahari.shadow.mapSize.set(2048, 2048);
  matahari.shadow.bias = -0.0004;
  matahari.shadow.normalBias = 0.03;

  grup.add(matahari);
  grup.add(matahari.target);

  matahari.updateMatrixWorld(true);
  matahari.target.updateMatrixWorld(true);
  const lihat = new THREE.Matrix4().lookAt(matahari.position, matahari.target.position, new THREE.Vector3(0, 1, 0));
  const sumbuX = new THREE.Vector3().setFromMatrixColumn(lihat, 0);
  const sumbuY = new THREE.Vector3().setFromMatrixColumn(lihat, 1);
  const sumbuZ = new THREE.Vector3().setFromMatrixColumn(lihat, 2);

  const batas = { kiri: Infinity, kanan: -Infinity, bawah: Infinity, atas: -Infinity, dekat: Infinity, jauh: -Infinity };
  for (const x of [0, lebar]) for (const y of [0, tinggiPlafon]) for (const z of [0, panjang]) {
    const v = new THREE.Vector3(x, y, z).sub(matahari.position);
    const px = v.dot(sumbuX), py = v.dot(sumbuY), pz = -v.dot(sumbuZ);
    batas.kiri = Math.min(batas.kiri, px);   batas.kanan = Math.max(batas.kanan, px);
    batas.bawah = Math.min(batas.bawah, py); batas.atas = Math.max(batas.atas, py);
    batas.dekat = Math.min(batas.dekat, pz); batas.jauh = Math.max(batas.jauh, pz);
  }
  const m = 0.5;
  const cam = matahari.shadow.camera;
  cam.left = batas.kiri - m;   cam.right = batas.kanan + m;
  cam.bottom = batas.bawah - m; cam.top = batas.atas + m;
  cam.near = Math.max(0.1, batas.dekat - m);
  cam.far = batas.jauh + m;
  cam.updateProjectionMatrix();

  grup.userData.matahari = matahari;
  grup.userData.setMalam = (malam) => {
    matahari.intensity = malam ? 0 : INTENSITAS_SIANG;
  };
  return grup;
}