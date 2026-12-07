// ============================================================
// 🖱️ KLIK.JS — PEMILIK: NUHA
// ------------------------------------------------------------
// Sistem klik & sorot (hover) BERSAMA untuk semua barang.
//
// Cara pakai (untuk pemilik barang):
//   barang.userData.onClick = () => { ...apa yang terjadi saat diklik... };
//   → barang bisa DIKLIK  (kursor jadi "pointer" + barang menyala sedikit saat disorot)
//
//   barang.userData.bisaDisorot = true;
//   → barang TIDAK bisa diklik, tapi tetap menyala sedikit saat disorot (dipakai semua meja)
//
// File ini yang mendeteksi klik/hover lalu memanggil onClick tersebut.
//
// ⚠️ PENTING: userData.onClick HILANG saat barang di-clone().
//    Jadi untuk barang yang diperbanyak (kursi, meja), pasang onClick
//    SETELAH clone (lihat contoh di tataLetak/susunKelas.js).
//    (userData.bisaDisorot = true aman: boolean ikut ter-copy saat clone.)
//
// Hal-hal yang sudah ditangani (catatan dari Embun):
//   ✅ Highlight TIDAK menular ke semua meja hasil clone()
//      → material tidak diubah sama sekali; sorotan = lapisan tipis sementara
//        (mesh overlay) yang dipasang saat disorot dan dilepas saat mouse pergi.
//   ✅ Klik tidak ikut terpanggil setelah drag kamera (geser > 5 px diabaikan)
//   ✅ Mode jalan / PointerLock (Della): raycaster pakai titik tengah layar (0, 0)
//
// TODO:
//   🟡 [x] Highlight saat barang disorot mouse (hover)
//   🟡 [x] Kursor berubah jadi "pointer" saat di atas barang yang bisa diklik
// ============================================================

import * as THREE from 'three';

const AMBANG_DRAG = 5;   // px — geser lebih dari ini = drag kamera, bukan klik

export function setupKlik(camera, scene, kanvas) {
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  // Lapisan sorotan: biru muda, ditambahkan ke warna asli (additive) → barang tampak menyala sedikit.
  const bahanSorot = new THREE.MeshBasicMaterial({
    color: 0x5fa8ff,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,          // supaya tidak "berkedip" menempel di permukaan asli
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  // ---------- pencarian barang ----------
  const adaOnClick = (o) => typeof o.userData.onClick === 'function';
  const bisaDisorot = (o) => adaOnClick(o) || o.userData.bisaDisorot === true;

  // yang kena ray biasanya bagian kecil (kaki, sandaran) → naik ke induk yang punya penanda
  function cariInduk(obj, syarat) {
    while (obj && !syarat(obj)) obj = obj.parent;
    return obj;
  }

  const terlihat = (obj) => {
    for (let o = obj; o; o = o.parent) if (!o.visible) return false;
    return true;
  };

  function pointerKePosisi(e) {
    if (document.pointerLockElement === kanvas) {
      mouse.set(0, 0);                                   // mode jalan: kursor terkunci di tengah layar
    } else {
      const kotak = kanvas.getBoundingClientRect();
      mouse.x = ((e.clientX - kotak.left) / kotak.width) * 2 - 1;
      mouse.y = -((e.clientY - kotak.top) / kotak.height) * 2 + 1;
    }
  }

  /** Benda terdekat yang kena ray (abaikan yang disembunyikan). */
  function tembak() {
    raycaster.setFromCamera(mouse, camera);
    return raycaster.intersectObjects(scene.children, true).find((h) => terlihat(h.object));
  }

  // ---------- sorotan (hover) ----------
  let barangHover = null;
  let lapisan = [];
  let kursorPointer = false;

  function pasangSorotan(barang) {
    const meshes = [];
    barang.traverse((o) => {
      if (o.isMesh && !o.isInstancedMesh && !o.userData.sorotan && o.visible) meshes.push(o);
    });
    for (const m of meshes) {
      const lapis = new THREE.Mesh(m.geometry, bahanSorot);   // geometri dipakai bersama, tidak digandakan
      lapis.userData.sorotan = true;
      lapis.raycast = () => {};                                // lapisan tidak ikut kena ray
      lapis.renderOrder = 1;
      m.add(lapis);
      lapisan.push(lapis);
    }
  }

  function lepasSorotan() {
    for (const l of lapisan) l.parent?.remove(l);
    lapisan = [];
  }

  function setHover(barang) {
    if (barang === barangHover) return;
    lepasSorotan();
    barangHover = barang;
    if (barang) pasangSorotan(barang);

    const mauPointer = !!barang && adaOnClick(barang);
    if (mauPointer !== kursorPointer) {
      kursorPointer = mauPointer;
      kanvas.style.cursor = mauPointer ? 'pointer' : '';
    }
  }

  function perbaruiHover() {
    const kena = tembak();
    setHover(kena ? cariInduk(kena.object, bisaDisorot) : null);
  }

  // ---------- event ----------
  let downX = 0;
  let downY = 0;
  let menunggu = false;

  const onPointerDown = (e) => { downX = e.clientX; downY = e.clientY; };

  const onPointerMove = (e) => {
    if (e.pointerType === 'touch') return;      // layar sentuh tidak punya hover
    if (e.buttons !== 0) { setHover(null); return; }   // sedang drag kamera → tidak usah menyorot
    pointerKePosisi(e);
    if (menunggu) return;                       // maksimal 1 kali raycast per frame
    menunggu = true;
    requestAnimationFrame(() => { menunggu = false; perbaruiHover(); });
  };

  const onPointerLeave = () => setHover(null);

  const onClick = (e) => {
    const terkunci = document.pointerLockElement === kanvas;
    if (!terkunci && Math.hypot(e.clientX - downX, e.clientY - downY) > AMBANG_DRAG) return;  // itu drag, bukan klik

    pointerKePosisi(e);
    const kena = tembak();
    const barang = kena && cariInduk(kena.object, adaOnClick);
    if (barang) barang.userData.onClick();
  };

  // Di mode jalan (PointerLock) kamera bergerak tanpa mouse bergerak → cek hover berkala
  const timer = setInterval(() => {
    if (document.pointerLockElement === kanvas) { mouse.set(0, 0); perbaruiHover(); }
  }, 100);
  const onLockChange = () => { if (document.pointerLockElement !== kanvas) setHover(null); };

  kanvas.addEventListener('pointerdown', onPointerDown);
  kanvas.addEventListener('pointermove', onPointerMove);
  kanvas.addEventListener('pointerleave', onPointerLeave);
  kanvas.addEventListener('click', onClick);
  document.addEventListener('pointerlockchange', onLockChange);

  return {
    dispose() {
      clearInterval(timer);
      kanvas.removeEventListener('pointerdown', onPointerDown);
      kanvas.removeEventListener('pointermove', onPointerMove);
      kanvas.removeEventListener('pointerleave', onPointerLeave);
      kanvas.removeEventListener('click', onClick);
      document.removeEventListener('pointerlockchange', onLockChange);
      setHover(null);
    },
  };
}
