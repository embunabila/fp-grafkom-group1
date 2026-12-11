// Mouse interaction: hover highlight and click on objects (raycasting).
// A drag (camera rotate) is not counted as a click.

import * as THREE from 'three';

// Pixels the mouse may move and still count as a click
const AMBANG_DRAG = 5;

export function setupKlik(camera, scene, kanvas) {
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  const bahanSorot = new THREE.MeshBasicMaterial({
    color: 0x5fa8ff,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const adaOnClick = (o) => typeof o.userData.onClick === 'function';
  const bisaDisorot = (o) => adaOnClick(o) || o.userData.bisaDisorot === true;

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
      mouse.set(0, 0);
    } else {
      const kotak = kanvas.getBoundingClientRect();
      mouse.x = ((e.clientX - kotak.left) / kotak.width) * 2 - 1;
      mouse.y = -((e.clientY - kotak.top) / kotak.height) * 2 + 1;
    }
  }

  function tembak() {
    raycaster.setFromCamera(mouse, camera);
    return raycaster.intersectObjects(scene.children, true).find((h) => terlihat(h.object));
  }

  let barangHover = null;
  let lapisan = [];
  let kursorPointer = false;

  function pasangSorotan(barang) {
    const meshes = [];
    barang.traverse((o) => {
      if (o.isMesh && !o.isInstancedMesh && !o.userData.sorotan && o.visible) meshes.push(o);
    });
    for (const m of meshes) {
      const lapis = new THREE.Mesh(m.geometry, bahanSorot);
      lapis.userData.sorotan = true;
      lapis.raycast = () => {};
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

  let downX = 0;
  let downY = 0;
  let menunggu = false;

  const onPointerDown = (e) => { downX = e.clientX; downY = e.clientY; };

  const onPointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    if (e.buttons !== 0) { setHover(null); return; }
    pointerKePosisi(e);
    if (menunggu) return;
    menunggu = true;
    requestAnimationFrame(() => { menunggu = false; perbaruiHover(); });
  };

  const onPointerLeave = () => setHover(null);

  const onClick = (e) => {
    const terkunci = document.pointerLockElement === kanvas;
    if (!terkunci && Math.hypot(e.clientX - downX, e.clientY - downY) > AMBANG_DRAG) return;

    pointerKePosisi(e);
    const kena = tembak();
    const barang = kena && cariInduk(kena.object, adaOnClick);
    if (barang) barang.userData.onClick();
  };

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