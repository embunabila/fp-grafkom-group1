import * as THREE from 'three';
import { UKURAN } from './ukuran.js';

// ============================================================
// KONFIGURASI AUDITORIUM
// ============================================================

export const AUDITORIUM = {
  // 18° (bukan 20°): sudut 20° membuat ujung meja samping
  // menabrak panel dinding.
  sudut: 18,
  jumlahKursi: [5, 10, 5],
  jarakKursi: UKURAN.kursi.jarak,      // 0.6 = 1 tempat duduk di modul meja
  jarakLorong: UKURAN.lorong.lebar,    // 1.2 (diukur 1.08–1.47)
  // sisa meja di luar kursi paling ujung: (jarak kursi − lebar kursi) / 2
  // → lebar kelompok = jumlah kursi × 0.6 = pas modul meja 1.8 & 1.2 m
  marginUjungMeja: (UKURAN.kursi.jarak - UKURAN.kursi.lebar) / 2,
  geserSisiKeDalam: 0.30,              // supaya ujung luar meja samping tidak kena dinding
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
  return zTepiUndakan(baris) + offsetUndakan(x);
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

    y: tinggiTingkat(baris + 1),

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

// ============================================================
// ANAK TANGGA DI LORONG
// ------------------------------------------------------------
// Tiap undakan naik 20 cm lewat 2 anak tangga @10 cm:
// lantai bawah → 1 kotak anak tangga (10 cm) → lantai undakan (20 cm).
// Kotak anak tangga ada di depan tepi undakan, di tengah kedua lorong.
// ============================================================

// ============================================================
// PLAFON BERTINGKAT
// ============================================================

// z tepi belakang plafon tingkat ke-i pada posisi x. Tepinya melengkung:
// di tengah ruangan maju sejauh "lengkung", di dinding samping tepat sampaiZ.
export function zBatasPlafon(i, x) {
  const { tingkat, lengkung = 0 } = UKURAN.plafon;
  const L = UKURAN.ruangan.lebar;
  const t = tingkat[i];
  if (i === tingkat.length - 1) return t.sampaiZ;     // tingkat terakhir: sampai dinding
  return t.sampaiZ - lengkung * Math.cos(Math.PI * (x - L / 2) / L);
}

// tinggi plafon di titik (x, z), diukur dari lantai depan
export function tinggiPlafonDi(x, z) {
  const { tingkat } = UKURAN.plafon ?? {};
  if (!tingkat) return UKURAN.ruangan.tinggiPlafon;
  for (let i = 0; i < tingkat.length; i++) {
    if (z < zBatasPlafon(i, x)) return tingkat[i].tinggi;
  }
  return tingkat[tingkat.length - 1].tinggi;
}

// Kedalaman undakan ke-i (0 = undakan 1). Bisa satu angka untuk semua
// undakan, atau daftar per undakan (hasil ukur asli).
export function kedalamanUndakan(i) {
  const d = UKURAN.undakan.kedalaman;
  return Array.isArray(d) ? d[Math.min(i, d.length - 1)] : d;
}

// z tepi depan undakan ke-i (bagian tengah, belum dimiringkan).
// i = -1 → baris paling depan di lantai bawah (bukan undakan).
export function zTepiUndakan(i) {
  if (i < 0) {
    return UKURAN.areaDepan.tepiBarisDepan ??
      UKURAN.areaDepan.kedalaman - kedalamanUndakan(0);
  }
  let z = UKURAN.areaDepan.kedalaman;
  for (let k = 0; k < i; k++) z += kedalamanUndakan(k);
  return z;
}

// undakan nomor berapa yang ada di posisi z (0 = lantai depan)
export function tingkatDiZ(z) {
  let tingkat = 0;
  for (let i = 0; i < UKURAN.undakan.jumlah; i++) {
    if (z >= zTepiUndakan(i)) tingkat = i + 1;
  }
  return tingkat;
}

// Tinggi lantai di tingkat ke-n (0 = lantai paling bawah, n = di atas undakan ke-n).
// Tinggi tiap undakan boleh berbeda (lihat UKURAN.undakan.tinggi).
export function tinggiTingkat(n) {
  const t = UKURAN.undakan.tinggi;
  let y = 0;
  for (let i = 0; i < n && i < t.length; i++) y += t[i];
  return y;
}

// Cekungan anak tangga di lorong untuk undakan ke-i (null kalau undakan
// cukup 1 langkah). Hasil: posisi tengah kedua lorong + jumlah level cekung.
export function cekunganUndakan(i) {
  const { tinggi: tStep, kedalaman: dStep, lebarCekungan } = UKURAN.anakTangga;
  const tinggi = UKURAN.undakan.tinggi[i] || 0;
  const langkah = Math.round(tinggi / tStep);
  if (langkah < 2) return null;

  // Anak tangga menempel ke sisi kelompok meja TENGAH (seperti di foto),
  // supaya ujung dalam meja samping yang miring tidak ikut terpotong.
  const L = UKURAN.ruangan.lebar;
  const { kelompok } = layoutAuditorium();
  const jarak = kelompok[1].lebar / 2 + lebarCekungan / 2 + 0.03;
  return {
    xs: [L / 2 - jarak, L / 2 + jarak],
    lebar: lebarCekungan,
    level: langkah - 1,          // jumlah lantai cekung (20 cm → 1)
    kedalaman: dStep,
    tStep,
  };
}

export function tinggiLantaiAuditorium(x, z) {
  const y = tinggiUndakanSaja(x, z);

  // Apakah titik ada di dalam cekungan anak tangga?
  for (let i = 0; i < UKURAN.undakan.jumlah; i++) {
    const c = cekunganUndakan(i);
    if (!c) continue;
    for (const xc of c.xs) {
      if (Math.abs(x - xc) > c.lebar / 2) continue;
      const zTepi = zUndakan(xc, i);
      const zBelakang = zTepi + c.level * c.kedalaman;
      if (z >= zBelakang) continue;
      if (y < tinggiTingkat(i + 1) - 1e-6) continue;   // masih di depan undakan ini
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

  const c = cekunganUndakan(baris);
  const titikDepan = [];

  // titik tepi depan biasa (dilewati kalau jatuh di dalam cekungan)
  titikX.forEach(x => {
    if (c && c.xs.some(xc => Math.abs(x - xc) < c.lebar / 2)) return;
    titikDepan.push({ x, urut: 0, z: zUndakan(x, baris) });
  });

  // takik (cekungan) di lorong: tepi depan mundur sedalam lantai cekung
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

// UV mapping agar tekstur lantai tetap mengikuti koordinat dunia.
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

// Lantai cekung anak tangga di lorong (dipasang di ruangan.js).
// Tiap level: bidang dari tepi depan undakan sampai sedalam 1 langkah,
// tingginya 10 cm per level di atas lantai di depannya.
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
            { x: xc - w, z: zUndakan(xc - w, baris) },   // tepi miring sisi samping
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