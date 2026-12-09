// ============================================================
// 💺 KURSIBESI.JS — PEMILIK: DELLA
// ------------------------------------------------------------
// Membuat SATU kursi mahasiswa berdasarkan foto kelas IF-105.
// Diperbanyak di tataLetak/susunKelas.js (Nayla).
//
// Titik pusat: tengah bawah kursi, di lantai.
// Arah: kursi menghadap -Z, sandaran di sisi +Z.
//
// Bentuk (sesuai foto):
//   • kaki belakang dan rangka sandaran = satu pipa chrome utuh
//   • dudukan tebal, sandaran lebar di bawah lalu menyempit ke atas
//   • lekukan pegangan U di tepi atas sandaran
//   • kaki depan melengkung ke belakang jadi rangka bawah dudukan
//   [x] Sandaran miring ke belakang
//   [x] Interaksi geser kursi
// ============================================================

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

// membuat mesh dengan pengaturan bayangan
function buatMesh(geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// membuat pipa yang menghubungkan dua titik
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

// jalur pipa 3D dari deretan titik; setiap sudut dibulatkan
// dengan lengkung kecil supaya pipa tidak patah tajam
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

// garis luar trapesium bersudut bulat: lebar bawah wb, lebar atas wa, tinggi h.
// Kalau cekungan = true, tepi atas diberi lekukan U (pegangan), seperti foto acuan.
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
    const lebarU = 0.07;           // setengah lebar lekukan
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

  // ==========================================================
  // MATERIAL DAN TEKSTUR KURSI
  // ==========================================================

  const tekstur = ambilTeksturKursi();

  // jok sandaran cokelat tua
  const jok = buatMaterial({ warna: 0xffffff, roughness: 0.38, metalness: 0 });
  jok.map = tekstur.jokSandaran;
  jok.bumpMap = tekstur.bumpSandaran;
  jok.bumpScale = 0.003;

  // bantalan dudukan
  const dudukan = buatMaterial({ warna: 0xe0e0e0, roughness: 0.42, metalness: 0 });
  dudukan.map = tekstur.jokDudukan;
  dudukan.bumpMap = tekstur.bumpDudukan;
  dudukan.bumpScale = 0.004;

  // rangka besi chrome
  const besi = buatMaterial({ warna: 0xd6d9de, metalness: 0.95, roughness: 0.24 });
  besi.roughnessMap = tekstur.roughnessBesi;
  besi.envMap = tekstur.refleksiBesi;
  besi.envMapIntensity = 1.2;

  // penutup kaki kursi
  const karet = buatMaterial({ warna: WARNA.hitam, roughness: 0.95, metalness: 0 });

  // ==========================================================
  // 1. DUDUKAN KURSI (bantalan tebal)
  // ==========================================================

  const tebalDudukan = 0.07;
  const bawahDudukan = tinggiDudukan - tebalDudukan / 2;
  const yRangka = bawahDudukan - r;            // pipa rangka tepat di bawah bantalan

  // Dudukan hampir persegi, sedikit menyempit ke belakang.
  const lebarDepan = lebar;
  const lebarBelakang = lebar - 0.02;
  const dalamDudukan = kedalaman - 0.03;       // sisa 3 cm untuk tiang sandaran
  const bevel = 0.014;

  const geoDudukan = new THREE.ExtrudeGeometry(
    // digambar di bidang X–Y lalu diputar jadi mendatar;
    // y bentuk = arah depan (−Z) kursi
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
  geoDudukan.rotateX(-Math.PI / 2);            // tebal → ke atas, depan → −Z
  // setelah diputar: y bentuk (depan) jadi −Z, sudah benar arahnya

  kursi.add(
    buatMesh(geoDudukan, dudukan, 0, bawahDudukan, -0.015)
  );

  // ==========================================================
  // 2. RANGKA BELAKANG: kaki belakang + sandaran = SATU pipa
  // ------------------------------------------------------------
  // Pipa naik dari lantai (kaki belakang melebar ke belakang),
  // menekuk di bawah dudukan, lanjut miring ke atas mengelilingi
  // sandaran, lalu turun lagi di sisi satunya sampai lantai.
  // ==========================================================

  const sudut = THREE.MathUtils.degToRad(8);   // kemiringan sandaran
  const xTiang = lebarBelakang / 2 + r * 0.2;  // tiang di sisi belakang dudukan
  const xTiangAtas = xTiang - 0.045;           // sandaran MENYEMPIT ke atas (seperti foto)
  const zTiang = kedalaman / 2 - r;            // tepat di belakang bantalan dudukan
  const xKaki = lebar / 2 + 0.01;              // kaki sedikit melebar di lantai
  const zKakiBelakang = kedalaman / 2 + 0.06;  // kaki belakang condong ke belakang
  // (kursi tidak boleh lewat ±0.3 m dari tengahnya: kursi + meja
  //  harus muat di undakan 1.21 m — lihat jarakKursiDariMeja di susunKelas.js)
  const panjangSandaran = tinggiSandaran + tebalDudukan;
  const yAtas = yRangka + panjangSandaran * Math.cos(sudut);
  const zAtas = zTiang + panjangSandaran * Math.sin(sudut);
  const yLantai = 0.02;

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

  // ==========================================================
  // 3. KAKI DEPAN: naik dari lantai lalu MELENGKUNG ke belakang
  //    jadi rangka samping di bawah dudukan (satu pipa)
  // ==========================================================

  const zDepan = -kedalaman / 2 + 0.02;
  const zKakiDepan = -kedalaman / 2 - 0.03;    // kaki depan condong ke depan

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

  // palang depan & belakang di bawah dudukan
  for (const [z, x] of [[zDepan + 0.02, lebarDepan / 2 - r], [zTiang, xTiang]]) {
    kursi.add(
      pipaAntarTitik([-x, yRangka, z], [x, yRangka, z], r * 0.8, besi)
    );
  }

  // palang samping di tengah kaki (antara kaki depan & belakang)
  const yPalang = 0.24;
  const u = (yPalang - yLantai) / (yRangka - yLantai);   // posisi di sepanjang kaki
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

  // penutup karet di keempat kaki
  const tinggiKaret = 0.024;
  for (const sisi of [-1, 1]) {
    for (const z of [zKakiDepan, zKakiBelakang]) {
      kursi.add(
        pipa(r + 0.002, tinggiKaret, karet, sisi * xKaki, tinggiKaret / 2, z)
      );
    }
  }

  // ==========================================================
  // 4. BANTALAN SANDARAN (dengan lekukan pegangan)
  // ==========================================================

  const sandaran = new THREE.Group();
  sandaran.name = 'Sandaran Kursi';
  sandaran.position.set(0, yRangka, zTiang);
  sandaran.rotation.x = sudut;                 // ikut miring bersama rangka

  const yJokBawah = tebalDudukan + 0.04;       // celah kecil di atas dudukan
  const tinggiJok = panjangSandaran - r - 0.006 - yJokBawah;
  const tebalJok = 0.03;
  // lebar jok mengikuti tiang yang menyempit ke atas (pas di antara dua tiang)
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

/**
 * Pasang interaksi geser ke SATU kursi.
 * Dipanggil oleh tataLetak SETELAH clone.
 *
 * Klik → kursi mundur sedikit.
 * Klik lagi → kembali ke posisi awal.
 */
/**
 * Pasang interaksi geser ke SATU kursi.
 * Dipanggil oleh tataLetak setelah clone.
 *
 * Klik pertama  : kursi bergeser.
 * Klik berikutnya: kembali ke posisi awal.
 */
export function aktifkanGeserKursi(kursi) {
  const posisiAwal = kursi.position.clone();

  const durasi = 350;
  const jarakGeser = 0.15;
  const margin = 0.015;

  let digeser = false;
  let animasi = null;
  let offset = null;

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

    // Arah belakang mengikuti rotasi kursi.

    const belakang = new THREE.Vector3(
      Math.sin(theta),
      0,
      Math.cos(theta)
    );

    // Arah samping mengikuti rotasi kursi.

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

    // Memastikan kursi tetap berada
    // pada undakan yang sama.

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

          // Batas ruangan dan panel samping.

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

    // Memeriksa seluruh lintasan pergeseran.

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

    // Prioritas pertama:
    // geser ke belakang relatif terhadap kursi.

    for (const jarak of [0.15, 0.12, 0.09]) {
      if (aman(belakang, jarak)) {
        return belakang.clone()
          .multiplyScalar(jarak);
      }
    }

    // Prioritas kedua:
    // geser ke samping jika belakang sempit.

    for (const arah of [1, -1]) {
      const v = samping.clone()
        .multiplyScalar(arah);

      if (aman(v, jarakGeser)) {
        return v.multiplyScalar(jarakGeser);
      }
    }

    return null;
  }

  // ========================================================
  // ANIMASI SMOOTHSTEP
  // ========================================================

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