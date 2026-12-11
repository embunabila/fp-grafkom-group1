// Layout math for the tiered (auditorium) floor: desk groups and aisles,
// tier heights and edges, aisle step notches, stepped ceiling, and collision boxes.

import * as THREE from 'three';
import { UKURAN } from './ukuran.js';

// Layout settings: side groups are rotated by 'sudut' degrees
export const AUDITORIUM = {
  sudut: 18,
  jumlahKursi: [5, 10, 5],
  jarakKursi: UKURAN.kursi.jarak,
  jarakLorong: UKURAN.lorong.lebar,
  marginUjungMeja: (UKURAN.kursi.jarak - UKURAN.kursi.lebar) / 2,
  geserSisiKeDalam: 0.30,
};

// Compute the three desk groups (left, center, right) and aisle positions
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

// Extra depth of a tier edge at x (tier edges bend back on the angled sides)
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

// z of the front edge of a tier row at position x
export function zUndakan(x, baris) {
  return zTepiUndakan(baris) + offsetUndakan(x);
}

// Convert a local position inside a desk group to world position + rotation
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

    y: tinggiTingkat(baris + 1),

    z:
      zUndakan(kelompok.x, baris) -
      lokalX * sin +
      lokalZ * cos,

    rotasiY: theta,
  };
}

// Back edge of ceiling level i at x. The edge is curved (closer to the front in the middle).
export function zBatasPlafon(i, x) {
  const { tingkat, lengkung = 0 } = UKURAN.plafon;
  const L = UKURAN.ruangan.lebar;
  const t = tingkat[i];
  if (i === tingkat.length - 1) return t.sampaiZ;
  return t.sampaiZ - lengkung * Math.cos(Math.PI * (x - L / 2) / L);
}

// Ceiling height at (x, z), measured from the front floor
export function tinggiPlafonDi(x, z) {
  const { tingkat } = UKURAN.plafon ?? {};
  if (!tingkat) return UKURAN.ruangan.tinggiPlafon;
  for (let i = 0; i < tingkat.length; i++) {
    if (z < zBatasPlafon(i, x)) return tingkat[i].tinggi;
  }
  return tingkat[tingkat.length - 1].tinggi;
}

// Depth of tier i (one number for all tiers, or a list per tier)
export function kedalamanUndakan(i) {
  const d = UKURAN.undakan.kedalaman;
  return Array.isArray(d) ? d[Math.min(i, d.length - 1)] : d;
}

// z of the front edge of tier i (i = -1 is the front row on the bottom floor)
export function zTepiUndakan(i) {
  if (i < 0) {
    return UKURAN.areaDepan.tepiBarisDepan ??
      UKURAN.areaDepan.kedalaman - kedalamanUndakan(0);
  }
  let z = UKURAN.areaDepan.kedalaman;
  for (let k = 0; k < i; k++) z += kedalamanUndakan(k);
  return z;
}

// Which tier is at z (0 = bottom floor)
export function tingkatDiZ(z) {
  let tingkat = 0;
  for (let i = 0; i < UKURAN.undakan.jumlah; i++) {
    if (z >= zTepiUndakan(i)) tingkat = i + 1;
  }
  return tingkat;
}

// Floor height after n tiers (sum of tier heights)
export function tinggiTingkat(n) {
  const t = UKURAN.undakan.tinggi;
  let y = 0;
  for (let i = 0; i < n && i < t.length; i++) y += t[i];
  return y;
}

// Aisle step notch for tier i: tiers higher than one step get a recessed step
export function cekunganUndakan(i) {
  const { tinggi: tStep, kedalaman: dStep, lebarCekungan } = UKURAN.anakTangga;
  const tinggi = UKURAN.undakan.tinggi[i] || 0;
  const langkah = Math.round(tinggi / tStep);
  if (langkah < 2) return null;

  const L = UKURAN.ruangan.lebar;
  const { kelompok } = layoutAuditorium();
  const jarak = kelompok[1].lebar / 2 + lebarCekungan / 2 + 0.03;
  return {
    xs: [L / 2 - jarak, L / 2 + jarak],
    lebar: lebarCekungan,
    level: langkah - 1,
    kedalaman: dStep,
    tStep,
  };
}

// Floor height at (x, z), including the aisle step notches
export function tinggiLantaiAuditorium(x, z) {
  const y = tinggiUndakanSaja(x, z);

  for (let i = 0; i < UKURAN.undakan.jumlah; i++) {
    const c = cekunganUndakan(i);
    if (!c) continue;
    for (const xc of c.xs) {
      if (Math.abs(x - xc) > c.lebar / 2) continue;
      const zTepi = zUndakan(xc, i);
      const zBelakang = zTepi + c.level * c.kedalaman;
      if (z >= zBelakang) continue;
      if (y < tinggiTingkat(i + 1) - 1e-6) continue;
      const k = Math.min(
        c.level,
        Math.max(1, Math.floor((z - zTepi) / c.kedalaman) + 1)
      );
      return tinggiTingkat(i) + k * c.tStep;
    }
  }
  return y;
}

function tinggiUndakanSaja(x, z) {
  const zKoreksi = z - offsetUndakan(x);
  return tinggiTingkat(tingkatDiZ(zKoreksi));
}

// Extruded floor shape of one tier: angled edges on the sides and notches in the aisles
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

  const c = cekunganUndakan(baris);
  const titikDepan = [];

  titikX.forEach(x => {
    if (c && c.xs.some(xc => Math.abs(x - xc) < c.lebar / 2)) return;
    titikDepan.push({ x, urut: 0, z: zUndakan(x, baris) });
  });

  if (c) {
    const w = c.lebar / 2;
    for (const xc of c.xs) {
      const zMundur = zUndakan(xc, baris) + c.level * c.kedalaman;
      titikDepan.push({ x: xc - w, urut: 0, z: zUndakan(xc - w, baris) });
      titikDepan.push({ x: xc - w, urut: 1, z: zMundur });
      titikDepan.push({ x: xc + w, urut: 0, z: zMundur });
      titikDepan.push({ x: xc + w, urut: 1, z: zUndakan(xc + w, baris) });
    }
  }

  const depan = titikDepan
    .sort((a, b) => a.x - b.x || a.urut - b.urut)
    .map(({ x, z }) => ({ x, z }));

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
      depth: tinggiTingkat(baris + 1),
      bevelEnabled: false,
      steps: 1,
    }
  );

  geo.rotateX(-Math.PI / 2);

  aturUVLantai(geo);

  return geo;
}

const cacheBoundingBox = new WeakMap();

// Bounding box of an object in its own local space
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

// Rotated (oriented) collision box for furniture
export function buatColliderAuditorium(objek) {
  if (!objek.visible) {
    return null;
  }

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

// Does a circle (the walking user) touch a rotated collider?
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

// Do two rotated colliders overlap? (separating axis test)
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

// Use world x/z as UVs so the floor texture is not stretched
function aturUVLantai(geo) {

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

}

// Geometry for the recessed aisle steps of a tier
export function buatGeometriCekungan(baris) {
  const c = cekunganUndakan(baris);
  if (!c) return [];
  const hasil = [];

  for (const xc of c.xs) {
    const w = c.lebar / 2;
    const zTepi = zUndakan(xc, baris);

    for (let k = 1; k <= c.level; k++) {
      const zA = zTepi + (k - 1) * c.kedalaman;
      const zB = zTepi + k * c.kedalaman;
      const titik = k === 1
        ? [
            { x: xc - w, z: zUndakan(xc - w, baris) },
            { x: xc,     z: zTepi },
            { x: xc + w, z: zTepi },
            { x: xc + w, z: zB },
            { x: xc - w, z: zB },
          ]
        : [
            { x: xc - w, z: zA },
            { x: xc + w, z: zA },
            { x: xc + w, z: zB },
            { x: xc - w, z: zB },
          ];

      const shape = new THREE.Shape();
      titik.forEach((p, i) =>
        i === 0 ? shape.moveTo(p.x, -p.z) : shape.lineTo(p.x, -p.z)
      );
      shape.closePath();

      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: tinggiTingkat(baris) + k * c.tStep,
        bevelEnabled: false,
        steps: 1,
      });
      geo.rotateX(-Math.PI / 2);
      aturUVLantai(geo);
      geo.computeBoundingBox();
      geo.computeBoundingSphere();
      hasil.push(geo);
    }
  }
  return hasil;
}