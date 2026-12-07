import * as THREE from 'three';
import { UKURAN } from './ukuran.js';

// ============================================================
// KONFIGURASI AUDITORIUM
// ============================================================

export const AUDITORIUM = {
  sudut: 20,
  jumlahKursi: [5, 10, 5],
  jarakKursi: 0.68,
  jarakLorong: 1.08,
  marginUjungMeja: 0.26,
  geserSisiKeDalam: 0.10,
};

export function layoutAuditorium() {
  const L = UKURAN.ruangan.lebar;

  const lebarKelompok = AUDITORIUM.jumlahKursi.map(
    jumlah =>
      (jumlah - 1) * AUDITORIUM.jarakKursi +
      UKURAN.kursi.lebar +
      AUDITORIUM.marginUjungMeja * 2
  );

  const totalLebar =
    lebarKelompok.reduce((a, b) => a + b, 0) +
    AUDITORIUM.jarakLorong * 2;

  let x = (L - totalLebar) / 2;

  const kelompok = lebarKelompok.map((w, i) => {
    let tengah = x + w / 2;

    x += w + AUDITORIUM.jarakLorong;

    if (i === 0) {
      tengah += AUDITORIUM.geserSisiKeDalam;
    }

    if (i === 2) {
      tengah -= AUDITORIUM.geserSisiKeDalam;
    }

    const sudut =
      THREE.MathUtils.degToRad(
        (i - 1) * AUDITORIUM.sudut
      );

    return {
      x: tengah,
      lebar: w,
      jumlah: AUDITORIUM.jumlahKursi[i],
      sudut,
    };
  });

  const batasTengah =
    lebarKelompok[1] / 2 +
    AUDITORIUM.jarakLorong / 2;

  return {
    kelompok,

    batasKiri: L / 2 - batasTengah,
    batasKanan: L / 2 + batasTengah,

    spawnX:
      (
        kelompok[0].x +
        kelompok[0].lebar / 2 +
        kelompok[1].x -
        kelompok[1].lebar / 2
      ) / 2,
  };
}

// ============================================================
// BENTUK TEPI UNDAKAN
// ============================================================

export function offsetUndakan(x) {
  const {
    batasKiri,
    batasKanan,
  } = layoutAuditorium();

  const slope = Math.tan(
    THREE.MathUtils.degToRad(AUDITORIUM.sudut)
  );

  if (x < batasKiri) {
    return -(batasKiri - x) * slope;
  }

  if (x > batasKanan) {
    return -(x - batasKanan) * slope;
  }

  return 0;
}

export function zUndakan(x, baris) {
  return (
    UKURAN.areaDepan.kedalaman +
    baris * UKURAN.undakan.kedalaman +
    offsetUndakan(x)
  );
}

// ============================================================
// POSISI FURNITUR DALAM KOORDINAT AUDITORIUM
// ============================================================

export function posisiFurniturAuditorium(
  kelompok,
  baris,
  lokalX = 0,
  lokalZ = 0
) {
  const theta = kelompok.sudut;

  const cos = Math.cos(theta);
  const sin = Math.sin(theta);

  return {
    x:
      kelompok.x +
      lokalX * cos +
      lokalZ * sin,

    y:
      (baris + 1) *
      UKURAN.undakan.tinggi,

    z:
      zUndakan(kelompok.x, baris) -
      lokalX * sin +
      lokalZ * cos,

    rotasiY: theta,
  };
}

// ============================================================
// TINGGI LANTAI PADA POSISI X DAN Z
// ============================================================

export function tinggiLantaiAuditorium(x, z) {
  const zKoreksi = z - offsetUndakan(x);

  const {
    jumlah,
    tinggi,
    kedalaman,
  } = UKURAN.undakan;

  const awal = UKURAN.areaDepan.kedalaman;

  const tingkat = THREE.MathUtils.clamp(
    Math.floor(
      (zKoreksi - awal) / kedalaman
    ) + 1,
    0,
    jumlah
  );

  return tingkat * tinggi;
}

// ============================================================
// GEOMETRI LANTAI BERBENTUK AUDITORIUM
// ============================================================

export function buatGeometriUndakan(baris) {
  const {
    lebar: L,
    panjang: P,
  } = UKURAN.ruangan;

  const {
    jumlah,
    tinggi,
  } = UKURAN.undakan;

  const {
    batasKiri,
    batasKanan,
  } = layoutAuditorium();

  const titikX = [
    0,
    batasKiri,
    batasKanan,
    L,
  ];

  const depan = titikX.map(x => ({
    x,
    z: zUndakan(x, baris),
  }));

  const belakang = [...titikX]
    .reverse()
    .map(x => ({
      x,

      z:
        baris === jumlah - 1
          ? P
          : zUndakan(x, baris + 1),
    }));

  const titik = [
    ...depan,
    ...belakang,
  ];

  const shape = new THREE.Shape();

  titik.forEach((p, i) => {
    if (i === 0) {
      shape.moveTo(p.x, -p.z);
    } else {
      shape.lineTo(p.x, -p.z);
    }
  });

  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(
    shape,
    {
      depth: (baris + 1) * tinggi,
      bevelEnabled: false,
      steps: 1,
    }
  );

  geo.rotateX(-Math.PI / 2);

  // UV mapping agar tekstur lantai
  // tetap mengikuti koordinat dunia.

  const posisi = geo.attributes.position;
  const normal = geo.attributes.normal;
  const uv = geo.attributes.uv;

  for (let i = 0; i < posisi.count; i++) {
    const x = posisi.getX(i);
    const y = posisi.getY(i);
    const z = posisi.getZ(i);

    const nx = Math.abs(normal.getX(i));
    const ny = Math.abs(normal.getY(i));

    if (ny > 0.5) {
      uv.setXY(i, x / 2.8, z / 1.6);
    } else if (nx > 0.5) {
      uv.setXY(i, z / 2.8, y / 1.6);
    } else {
      uv.setXY(i, x / 2.8, y / 1.6);
    }
  }

  uv.needsUpdate = true;

  geo.computeBoundingBox();
  geo.computeBoundingSphere();

  return geo;
}

// ============================================================
// BOUNDING BOX LOKAL UNTUK FURNITUR MIRING
// ============================================================

const cacheBoundingBox = new WeakMap();

function ambilBoxLokal(objek) {
  if (cacheBoundingBox.has(objek)) {
    return cacheBoundingBox.get(objek);
  }

  objek.updateWorldMatrix(true, true);

  const invers = new THREE.Matrix4()
    .copy(objek.matrixWorld)
    .invert();

  const hasil = new THREE.Box3();

  objek.traverse(mesh => {
    if (!mesh.isMesh || !mesh.geometry) {
      return;
    }

    if (!mesh.geometry.boundingBox) {
      mesh.geometry.computeBoundingBox();
    }

    const matrix = new THREE.Matrix4()
      .multiplyMatrices(
        invers,
        mesh.matrixWorld
      );

    const batas = mesh.geometry.boundingBox
      .clone()
      .applyMatrix4(matrix);

    hasil.union(batas);
  });

  cacheBoundingBox.set(objek, hasil);

  return hasil;
}

// Oriented bounding box pada bidang XZ.

export function buatColliderAuditorium(objek) {
  if (!objek.visible) {
    return null;
  }

  // Objek lain tetap menggunakan AABB biasa.

  if (!objek.userData.auditorium) {
    const b = new THREE.Box3()
      .setFromObject(objek);

    if (b.isEmpty()) return null;

    return {
      x: (b.min.x + b.max.x) / 2,
      z: (b.min.z + b.max.z) / 2,

      ux: 1,
      uz: 0,
      vx: 0,
      vz: 1,

      hx: (b.max.x - b.min.x) / 2,
      hz: (b.max.z - b.min.z) / 2,

      minY: b.min.y,
      maxY: b.max.y,
    };
  }

  objek.updateWorldMatrix(true, false);

  const b = ambilBoxLokal(objek);

  if (b.isEmpty()) return null;

  const tengah = b.getCenter(
    new THREE.Vector3()
  ).applyMatrix4(objek.matrixWorld);

  const ukuran = b.getSize(
    new THREE.Vector3()
  );

  const e = objek.matrixWorld.elements;

  const sx = Math.hypot(e[0], e[2]);
  const sz = Math.hypot(e[8], e[10]);

  const worldBox = b.clone()
    .applyMatrix4(objek.matrixWorld);

  return {
    x: tengah.x,
    z: tengah.z,

    ux: e[0] / sx,
    uz: e[2] / sx,

    vx: e[8] / sz,
    vz: e[10] / sz,

    hx: ukuran.x * sx / 2,
    hz: ukuran.z * sz / 2,

    minY: worldBox.min.y,
    maxY: worldBox.max.y,
  };
}

// ============================================================
// COLLISION PENGGUNA DENGAN FURNITUR MIRING
// ============================================================

export function lingkaranMenyentuhCollider(
  x, z, radius, b
) {
  const dx = x - b.x;
  const dz = z - b.z;

  const lokalX =
    dx * b.ux + dz * b.uz;

  const lokalZ =
    dx * b.vx + dz * b.vz;

  const dekatX = THREE.MathUtils.clamp(
    lokalX, -b.hx, b.hx
  );

  const dekatZ = THREE.MathUtils.clamp(
    lokalZ, -b.hz, b.hz
  );

  const jarakX = lokalX - dekatX;
  const jarakZ = lokalZ - dekatZ;

  return (
    jarakX * jarakX +
    jarakZ * jarakZ <
    radius * radius
  );
}

// ============================================================
// COLLISION ANTAR FURNITUR
// Separating Axis Theorem
// ============================================================

export function colliderBertabrakan(a, b) {
  if (
    a.maxY <= b.minY ||
    a.minY >= b.maxY
  ) {
    return false;
  }

  const dx = b.x - a.x;
  const dz = b.z - a.z;

  const sumbu = [
    [a.ux, a.uz],
    [a.vx, a.vz],
    [b.ux, b.uz],
    [b.vx, b.vz],
  ];

  for (const [x, z] of sumbu) {
    const jarak = Math.abs(
      dx * x + dz * z
    );

    const ra =
      a.hx * Math.abs(a.ux * x + a.uz * z) +
      a.hz * Math.abs(a.vx * x + a.vz * z);

    const rb =
      b.hx * Math.abs(b.ux * x + b.uz * z) +
      b.hz * Math.abs(b.vx * x + b.vz * z);

    if (jarak >= ra + rb - 0.001) {
      return false;
    }
  }

  return true;
}