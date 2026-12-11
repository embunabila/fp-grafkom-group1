// Student chair (banquet style): chrome frame, padded seat and a backrest
// that narrows toward the top with a handle notch. Chairs can be clicked to slide.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { UKURAN } from '../shared/ukuran.js';
import {
  buatMaterial,
  muatTekstur,
  WARNA,
} from '../shared/materials.js';
import { pipa } from '../shared/helpers.js';
import {
  tinggiLantaiAuditorium,
  buatColliderAuditorium,
  colliderBertabrakan,
} from '../shared/layoutAuditorium.js';

let teksturKursi = null;

// Load textures once and share them between all chairs
function ambilTeksturKursi() {
  if (teksturKursi) {
    return teksturKursi;
  }

  const jokSandaran = muatTekstur('textures/kursi/jok-grain.jpg', 2.5, 2.5);
  const jokDudukan = muatTekstur('textures/kursi/jok-grain.jpg', 2, 2);

  const bumpSandaran = muatTekstur('textures/kursi/jok-grain-bump.png', 2.5, 2.5);
  bumpSandaran.colorSpace = THREE.NoColorSpace;

  const bumpDudukan = muatTekstur('textures/kursi/jok-grain-bump.png', 2, 2);
  bumpDudukan.colorSpace = THREE.NoColorSpace;

  const roughnessBesi = muatTekstur('textures/kursi/besi.jpg');
  roughnessBesi.colorSpace = THREE.NoColorSpace;

  const refleksiBesi = muatTekstur('textures/kursi/refleksi.jpg');
  refleksiBesi.mapping = THREE.EquirectangularReflectionMapping;
  refleksiBesi.wrapS = THREE.ClampToEdgeWrapping;
  refleksiBesi.wrapT = THREE.ClampToEdgeWrapping;
  refleksiBesi.needsUpdate = true;

  teksturKursi = {
    jokSandaran,
    jokDudukan,
    bumpSandaran,
    bumpDudukan,
    roughnessBesi,
    refleksiBesi,
  };

  return teksturKursi;
}

function buatMesh(geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// Straight pipe between two points
function pipaAntarTitik(awal, akhir, radius, material) {
  const a = new THREE.Vector3(...awal);
  const b = new THREE.Vector3(...akhir);

  const arah = new THREE.Vector3().subVectors(b, a);
  const panjang = arah.length();
  const tengah = a.clone().add(b).multiplyScalar(0.5);

  const mesh = pipa(radius, panjang, material, tengah.x, tengah.y, tengah.z);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), arah.normalize());
  return mesh;
}

// 3D path through points with rounded corners (for bent tubes)
function jalurHalus(titik, radiusSudut) {
  const p = titik.map((t) => new THREE.Vector3(...t));
  const jalur = new THREE.CurvePath();
  let awal = p[0];

  for (let i = 1; i < p.length - 1; i++) {
    const masuk = new THREE.Vector3().subVectors(p[i], p[i - 1]);
    const keluar = new THREE.Vector3().subVectors(p[i + 1], p[i]);
    const r = Math.min(
      radiusSudut[i] ?? 0,
      masuk.length() / 2,
      keluar.length() / 2
    );

    const a = p[i].clone().addScaledVector(masuk.normalize(), -r);
    const b = p[i].clone().addScaledVector(keluar.normalize(), r);

    jalur.add(new THREE.LineCurve3(awal, a));
    jalur.add(new THREE.QuadraticBezierCurve3(a, p[i].clone(), b));
    awal = b;
  }

  jalur.add(new THREE.LineCurve3(awal, p[p.length - 1]));
  return jalur;
}

// Rounded trapezoid outline (bottom width wb, top width wa), optional U notch at the top
function trapesiumBulat(wb, wa, h, rBawah, rAtas, cekungan = false) {
  const xb = wb / 2;
  const xa = wa / 2;
  const s = new THREE.Shape();

  s.moveTo(-xb + rBawah, 0);
  s.lineTo(xb - rBawah, 0);
  s.quadraticCurveTo(xb, 0, xb + (xa - xb) * (rBawah / h), rBawah);
  s.lineTo(xa - (xa - xb) * (rAtas / h), h - rAtas);
  s.quadraticCurveTo(xa, h, xa - rAtas, h);

  if (cekungan) {
    const lebarU = 0.07;
    const dalamU = 0.04;
    s.lineTo(lebarU, h);
    s.quadraticCurveTo(lebarU * 0.55, h - dalamU, 0, h - dalamU);
    s.quadraticCurveTo(-lebarU * 0.55, h - dalamU, -lebarU, h);
  }

  s.lineTo(-xa + rAtas, h);
  s.quadraticCurveTo(-xa, h, -xa + (xa - xb) * (rAtas / h), h - rAtas);
  s.lineTo(-xb - (xa - xb) * (rBawah / h), rBawah);
  s.quadraticCurveTo(-xb, 0, -xb + rBawah, 0);

  return s;
}

export function buatKursiBesi() {
  const kursi = new THREE.Group();
  kursi.name = 'Kursi Besi Mahasiswa';

  const {
    tinggiDudukan,
    lebar,
    kedalaman,
    tinggiSandaran,
    diameterPipa,
  } = UKURAN.kursi;

  const r = diameterPipa / 2;

  const tekstur = ambilTeksturKursi();

  const jok = buatMaterial({ warna: 0xffffff, roughness: 0.38, metalness: 0 });
  jok.map = tekstur.jokSandaran;
  jok.bumpMap = tekstur.bumpSandaran;
  jok.bumpScale = 0.003;

  const dudukan = buatMaterial({ warna: 0xe0e0e0, roughness: 0.42, metalness: 0 });
  dudukan.map = tekstur.jokDudukan;
  dudukan.bumpMap = tekstur.bumpDudukan;
  dudukan.bumpScale = 0.004;

  const besi = buatMaterial({ warna: 0xd6d9de, metalness: 0.95, roughness: 0.24 });
  besi.roughnessMap = tekstur.roughnessBesi;
  besi.envMap = tekstur.refleksiBesi;
  besi.envMapIntensity = 1.2;

  const karet = buatMaterial({ warna: WARNA.hitam, roughness: 0.95, metalness: 0 });

  const tebalDudukan = 0.07;
  const bawahDudukan = tinggiDudukan - tebalDudukan / 2;
  const yRangka = bawahDudukan - r;

  const lebarDepan = lebar;
  const lebarBelakang = lebar - 0.02;
  const dalamDudukan = kedalaman - 0.03;
  const bevel = 0.014;

  // Seat cushion
  const geoDudukan = new THREE.ExtrudeGeometry(
    trapesiumBulat(lebarBelakang - 2 * bevel, lebarDepan - 2 * bevel,
      dalamDudukan - 2 * bevel, 0.05, 0.06),
    {
      depth: tebalDudukan - 2 * bevel,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 4,
      curveSegments: 12,
    }
  );
  geoDudukan.translate(0, -(dalamDudukan - 2 * bevel) / 2, bevel);
  geoDudukan.rotateX(-Math.PI / 2);

  kursi.add(
    buatMesh(geoDudukan, dudukan, 0, bawahDudukan, -0.015)
  );

  const sudut = THREE.MathUtils.degToRad(8);
  const xTiang = lebarBelakang / 2 + r * 0.2;
  const xTiangAtas = xTiang - 0.045;
  const zTiang = kedalaman / 2 - r;
  const xKaki = lebar / 2 + 0.01;
  const zKakiBelakang = kedalaman / 2 + 0.06;
  const panjangSandaran = tinggiSandaran + tebalDudukan;
  const yAtas = yRangka + panjangSandaran * Math.cos(sudut);
  const zAtas = zTiang + panjangSandaran * Math.sin(sudut);
  const yLantai = 0.02;

  // Back frame: rear legs and backrest frame as one bent tube
  const titikBelakang = [
    [-xKaki, yLantai, zKakiBelakang],
    [-xTiang, yRangka, zTiang],
    [-xTiangAtas, yAtas, zAtas],
    [xTiangAtas, yAtas, zAtas],
    [xTiang, yRangka, zTiang],
    [xKaki, yLantai, zKakiBelakang],
  ];

  kursi.add(
    buatMesh(
      new THREE.TubeGeometry(
        jalurHalus(titikBelakang, [0, 0.03, 0.06, 0.06, 0.03, 0]),
        128,
        r,
        10,
        false
      ),
      besi
    )
  );

  const zDepan = -kedalaman / 2 + 0.02;
  const zKakiDepan = -kedalaman / 2 - 0.03;

  // Front legs bend back into the side rails under the seat
  for (const sisi of [-1, 1]) {
    kursi.add(
      buatMesh(
        new THREE.TubeGeometry(
          jalurHalus(
            [
              [sisi * xKaki, yLantai, zKakiDepan],
              [sisi * (lebarDepan / 2 - r), yRangka, zDepan],
              [sisi * xTiang, yRangka, zTiang],
            ],
            [0, 0.06, 0]
          ),
          48,
          r,
          10,
          false
        ),
        besi
      )
    );
  }

  for (const [z, x] of [[zDepan + 0.02, lebarDepan / 2 - r], [zTiang, xTiang]]) {
    kursi.add(
      pipaAntarTitik([-x, yRangka, z], [x, yRangka, z], r * 0.8, besi)
    );
  }

  const yPalang = 0.24;
  const u = (yPalang - yLantai) / (yRangka - yLantai);
  const titikDiKaki = (bawah, atas) => bawah + (atas - bawah) * u;
  for (const sisi of [-1, 1]) {
    kursi.add(
      pipaAntarTitik(
        [sisi * titikDiKaki(xKaki, lebarDepan / 2 - r), yPalang, titikDiKaki(zKakiDepan, zDepan)],
        [sisi * titikDiKaki(xKaki, xTiang), yPalang, titikDiKaki(zKakiBelakang, zTiang)],
        r * 0.8,
        besi
      )
    );
  }

  const tinggiKaret = 0.024;
  for (const sisi of [-1, 1]) {
    for (const z of [zKakiDepan, zKakiBelakang]) {
      kursi.add(
        pipa(r + 0.002, tinggiKaret, karet, sisi * xKaki, tinggiKaret / 2, z)
      );
    }
  }

  // Backrest cushion, tilted with the frame
  const sandaran = new THREE.Group();
  sandaran.name = 'Sandaran Kursi';
  sandaran.position.set(0, yRangka, zTiang);
  sandaran.rotation.x = sudut;

  const yJokBawah = tebalDudukan + 0.04;
  const tinggiJok = panjangSandaran - r - 0.006 - yJokBawah;
  const tebalJok = 0.03;
  const xTiangDi = (y) => xTiang + (xTiangAtas - xTiang) * (y / panjangSandaran);
  const lebarJokBawah = 2 * (xTiangDi(yJokBawah) - r) - 0.012;
  const lebarJokAtas = 2 * (xTiangDi(yJokBawah + tinggiJok) - r) - 0.012;

  const geoJok = new THREE.ExtrudeGeometry(
    trapesiumBulat(lebarJokBawah, lebarJokAtas, tinggiJok, 0.04, 0.06, true),
    {
      depth: tebalJok,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.005,
      bevelSegments: 3,
      curveSegments: 16,
    }
  );
  geoJok.translate(0, yJokBawah, -tebalJok / 2);

  sandaran.add(buatMesh(geoJok, jok));
  kursi.add(sandaran);

  return kursi;
}

// Click a chair to slide it back (or sideways) without hitting other furniture or leaving its tier
export function aktifkanGeserKursi(kursi) {
  const posisiAwal = kursi.position.clone();

  const durasi = 350;
  const jarakGeser = 0.15;
  const margin = 0.015;

  let digeser = false;
  let animasi = null;
  let offset = null;

  // Find a free position to slide to
  function cariOffset() {
    const {
      lebar,
      panjang,
    } = UKURAN.ruangan;

    const batasKursi =
      buatColliderAuditorium(kursi);

    if (!batasKursi) {
      return null;
    }

    const theta = kursi.rotation.y;

    const belakang = new THREE.Vector3(
      Math.sin(theta),
      0,
      Math.cos(theta)
    );

    const samping = new THREE.Vector3(
      Math.cos(theta),
      0,
      -Math.sin(theta)
    );

    const daftarCollider = [];

    if (kursi.parent) {
      for (const objek of kursi.parent.children) {
        if (
          objek === kursi ||
          !objek.visible
        ) {
          continue;
        }

        const collider =
          buatColliderAuditorium(objek);

        if (collider) {
          daftarCollider.push(collider);
        }
      }
    }

    function masihDiUndakan(batas) {
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const x =
            batas.x +
            sx * batas.hx * batas.ux +
            sz * batas.hz * batas.vx;

          const z =
            batas.z +
            sx * batas.hx * batas.uz +
            sz * batas.hz * batas.vz;

          if (
            x < 0.24 ||
            x > lebar - 0.24 ||
            z < margin ||
            z > panjang - margin
          ) {
            return false;
          }

          for (const dz of [-margin, margin]) {
            const tinggiLantai =
              tinggiLantaiAuditorium(
                x,
                z + dz
              );

            if (
              Math.abs(
                tinggiLantai - posisiAwal.y
              ) > 0.001
            ) {
              return false;
            }
          }
        }
      }

      return true;
    }

    function aman(arah, jarak) {
      const jumlahLangkah = Math.max(
        1,
        Math.ceil(jarak / 0.025)
      );

      for (
        let i = 1;
        i <= jumlahLangkah;
        i++
      ) {
        const d =
          jarak * i / jumlahLangkah;

        const tujuan = {
          ...batasKursi,

          x:
            batasKursi.x +
            arah.x * d,

          z:
            batasKursi.z +
            arah.z * d,
        };

        if (!masihDiUndakan(tujuan)) {
          return false;
        }

        for (const collider of daftarCollider) {
          if (
            colliderBertabrakan(
              tujuan,
              collider
            )
          ) {
            return false;
          }
        }
      }

      return true;
    }

    for (const jarak of [0.15, 0.12, 0.09]) {
      if (aman(belakang, jarak)) {
        return belakang.clone()
          .multiplyScalar(jarak);
      }
    }

    for (const arah of [1, -1]) {
      const v = samping.clone()
        .multiplyScalar(arah);

      if (aman(v, jarakGeser)) {
        return v.multiplyScalar(jarakGeser);
      }
    }

    return null;
  }

  // Smoothly move the chair to its new position
  function animasikan(tujuan) {
    if (animasi !== null) {
      cancelAnimationFrame(animasi);
    }

    const dari = kursi.position.clone();

    const waktuMulai = performance.now();

    function update(waktu) {
      const t = THREE.MathUtils.clamp(
        (waktu - waktuMulai) / durasi,
        0,
        1
      );

      const easing =
        t * t * (3 - 2 * t);

      kursi.position.lerpVectors(
        dari,
        tujuan,
        easing
      );

      if (t < 1) {
        animasi =
          requestAnimationFrame(update);
      } else {
        kursi.position.copy(tujuan);

        animasi = null;

        if (!digeser) {
          offset = null;
        }
      }
    }

    animasi =
      requestAnimationFrame(update);
  }

  kursi.userData.onClick = () => {
    if (!offset) {
      offset = cariOffset();
    }

    if (!offset) {
      return;
    }

    digeser = !digeser;

    const tujuan = posisiAwal.clone();

    if (digeser) {
      tujuan.add(offset);
    }

    animasikan(tujuan);
  };
}