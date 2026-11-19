// ============================================================
// 🖱️ KLIK.JS — PEMILIK: NUHA
// ------------------------------------------------------------
// Sistem klik BERSAMA untuk semua barang.
//
// Cara pakai (untuk pemilik barang):
//   barang.userData.onClick = () => { ...apa yang terjadi saat diklik... };
// File ini yang mendeteksi klik lalu memanggil onClick tersebut.
//
// ⚠️ PENTING: userData.onClick HILANG saat barang di-clone().
//    Jadi untuk barang yang diperbanyak (kursi, meja), pasang onClick
//    SETELAH clone (lihat contoh di tataLetak/susunKelas.js).
//
// TODO:
//   🟡 [ ] Highlight saat barang disorot mouse (hover) → ubah emissive sedikit
//   🟡 [ ] Kursor berubah jadi "pointer" saat di atas barang yang bisa diklik
// ============================================================

import * as THREE from 'three';

export function setupKlik(camera, scene, kanvas) {
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  // cari induk terdekat yang punya onClick (karena yang kena klik biasanya bagian kecilnya)
  function cariBarang(obj) {
    while (obj && !obj.userData.onClick) obj = obj.parent;
    return obj;
  }

  kanvas.addEventListener('click', (e) => {
    const kotak = kanvas.getBoundingClientRect();
    mouse.x = ((e.clientX - kotak.left) / kotak.width) * 2 - 1;
    mouse.y = -((e.clientY - kotak.top) / kotak.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const kena = raycaster.intersectObjects(scene.children, true)[0];
    const barang = kena && cariBarang(kena.object);
    if (barang) barang.userData.onClick();
  });
}
