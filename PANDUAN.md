# 📘 Panduan Final Project Grafika Komputer
### Kelompok 1 — Ruang Kelas IF-105

> Dokumen ini adalah **pegangan utama kelompok**. Baca sekali dari atas sampai bawah, lalu langsung lompat ke **bagian kamu sendiri** (Nayla / Nuha / Della / Embun) setiap kali mau kerja.

> 📌 **STATUS SEKARANG:** Repo `fp-grafkom-group1` & **kerangka proyek sudah jadi**.
> - Semua file di struktur folder **sudah ada** dan programnya **sudah bisa dijalankan** (`npm run dev`).
> - Semua barang masih **versi kotak sederhana**, dan angka di `ukuran.js` masih **perkiraan dari foto**.
> - Tugas kalian: **lanjutkan file milik sendiri** (jangan bikin file baru dari nol). Daftar TODO ada di **bagian atas setiap file**.

---

## 📑 Daftar Isi

1. [Ini Tugas Apa?](#1--ini-tugas-apa)
2. [Penjelasan Tugas dari Dosen](#2--penjelasan-tugas-dari-dosen)
3. [Alur Kerja Kita (Versi Gampang)](#3--alur-kerja-kita-versi-gampang)
4. [Pembagian Tugas Secara Umum](#4--pembagian-tugas-secara-umum)
5. [Urutan Prioritas (Mana yang Harus Duluan)](#5--urutan-prioritas-mana-yang-harus-duluan)
6. [Struktur Folder di GitHub](#6--struktur-folder-di-github)
7. [Aturan Bersama (WAJIB Dibaca Semua)](#7--aturan-bersama-wajib-dibaca-semua)
8. [Tugas Rinci per Orang](#8--tugas-rinci-per-orang)
   - [Nayla — Ruangan & Tata Letak](#-nayla--ruangan--tata-letak)
   - [Nuha — Meja](#-nuha--meja)
   - [Della — Kursi & Kamera](#-della--kursi--kamera)
   - [Embun — Elektronik & UI](#-embun--elektronik--ui)
9. [Timeline per Minggu](#9--timeline-per-minggu)
10. [Cara Pakai GitHub (Langkah demi Langkah)](#10--cara-pakai-github-langkah-demi-langkah)
11. [Cara Menjalankan Program](#11--cara-menjalankan-program)
12. [Daftar yang Perlu Diukur](#12--daftar-yang-perlu-diukur)
13. [Laporan & Presentasi](#13--laporan--presentasi)
14. [Pertanyaan untuk Dosen](#14--pertanyaan-untuk-dosen)
15. [FAQ — Pertanyaan yang Sering Muncul](#15--faq--pertanyaan-yang-sering-muncul)
16. [Checklist Sebelum Presentasi](#16--checklist-sebelum-presentasi)

---

## 1. 🤔 Ini Tugas Apa?

Singkatnya: **kita bikin ruang kelas IF-105 versi 3D di komputer, yang bisa dijelajahi pakai mouse/keyboard.**

Bayangkan kita sedang bikin **diorama / rumah-rumahan kelas**, tapi di komputer:

- Ada **ruangannya** (lantai bertingkat, dinding, plafon, jendela, pintu).
- Ada **barang-barangnya** (meja, kursi, TV, papan tulis, AC).
- Barangnya diberi **warna & tekstur** dari foto asli (kayu, jok, lantai vinyl).
- Ada **lampu** supaya terlihat seperti kelas aslinya.
- Orang yang membuka program bisa **memutar kamera, zoom, atau "jalan-jalan"** di dalam kelas.

Program ini kita buat pakai **three.js**, yaitu library JavaScript untuk grafik 3D. Hasilnya berupa **website** yang bisa dibuka di browser.

---

## 2. 📋 Penjelasan Tugas dari Dosen

### Instruksi tugas
1. Temukan satu **objek menarik** di area gedung Jurusan Informatika.
2. Ambil **beberapa foto** objek tersebut.
3. Buat **program grafika komputer interaktif** (WebGL / three.js / Unity3D) yang me-render objek tersebut.

👉 **Objek kita: Ruang Kelas IF-105.** Foto sudah diambil (41 foto).

### Jadwal dari dosen

| Minggu | Kegiatan |
|---|---|
| **11** | Diskusi ide dengan dosen. Objek harus disetujui & **tidak boleh sama** dengan kelompok lain. |
| **14** | Kumpul **laporan progres**: rencana proyek & library yang dipakai. |
| **15** | Diskusi rencana finalisasi & presentasi. |
| **16** | **Pengumpulan & presentasi** final project. |

### Kriteria penilaian

| Kriteria | Artinya dalam proyek kita |
|---|---|
| **3D Modeling** | Bentuk ruangan & barang-barangnya mirip aslinya |
| **Transformasi / Kamera** | Objek ditaruh, diputar, diperbesar dengan benar; kamera bisa digerakkan |
| **Lighting** | Ada lampu & bayangan yang membuat ruangan terlihat nyata |
| **Tekstur** | Permukaan pakai gambar (kayu, jok, lantai), bukan cuma warna polos |
| **Fitur Tambahan** | Hal ekstra: TV bisa menyala, lampu bisa dimatikan, pintu bisa dibuka, dll. |

> 💡 **Interaktif ≠ harus bisa klik-klik barang.** Program sudah dianggap interaktif kalau kamera bisa digerakkan. Interaksi lain (TV menyala, dsb.) masuk ke **Fitur Tambahan** — menambah nilai, tapi bukan syarat minimum.

---

## 3. 🧭 Alur Kerja Kita (Versi Gampang)

### Konsep kunci: "Bikin satu, nanti difotokopi"

Setiap orang cukup membuat **SATU contoh** barangnya.
Contoh: Della membuat **satu kursi** yang bagus.
Lalu Nayla yang **memperbanyak** kursi itu jadi puluhan dan **menatanya** per baris.

Kalau Della memperbaiki kursinya → **semua kursi di kelas ikut berubah otomatis.** ✨

```
 1. BIKIN (pemilik barang)      2. SUSUN (Nayla)              3. TAMPIL (main.js)
 ┌──────────────────────┐       ┌───────────────────────┐       ┌──────────────────┐
 │ kursiBesi.js         │ ───▶  │ susunKelas.js         │ ───▶  │ main.js          │
 │ → 1 kursi saja       │       │ → kursi diperbanyak   │       │ → semua masuk    │
 │                      │       │   & ditaruh per baris │       │   ke layar       │
 └──────────────────────┘       └───────────────────────┘       └──────────────────┘
```

### Urutan kerja (7 langkah)

| No | Langkah | Penjelasan |
|---|---|---|
| 1 | **Ukur bareng di kelas** | Semua angka ditulis di satu file `ukuran.js`. Semua orang pakai angka yang sama → barang pasti pas satu sama lain. |
| 2 | **Bikin versi kotak dulu** | Setiap barang dibuat sebagai kotak polos seukuran aslinya. Jelek tidak apa-apa! |
| 3 | **Nayla menata kelas** | Semua kotak dimasukkan & disusun. Program sudah bisa dibuka, kelas sudah kelihatan (masih kotak-kotak). |
| 4 | **Percantik barang masing-masing** | Ganti kotak dengan bentuk asli (kaki besi, sandaran, lengkungan, dst.). |
| 5 | **Kasih tekstur** | Tempel foto (kayu, jok, lantai) ke barang. |
| 6 | **Kasih lampu** | Tiap orang pasang satu jenis lampu sesuai bagiannya. |
| 7 | **Tambah fitur seru** | TV menyala, lampu on/off, dll. — kalau waktu masih ada. |

> 🎯 **Ringkasnya:** Ukur dulu → bikin kotak dulu → tata dulu → baru dipercantik sedikit-sedikit.
> Dari minggu awal kita **sudah punya program yang jalan**, setiap minggu tinggal makin bagus. **Tidak ada panik di akhir.**

---

## 4. 👥 Pembagian Tugas Secara Umum

Prinsip pembagian: **setiap orang memegang satu kelompok barang dan mengerjakannya LENGKAP** (bentuk → tekstur → lampu → interaksi), plus **satu tugas global**.
Dengan begini **semua orang mencoba semua kriteria penilaian.**

| | 🟫 Nayla | 🪑 Nuha | 💺 Della | 📺 Embun |
|---|---|---|---|---|
| **Pegang** | Ruangan & tata letak | Meja | Kursi & kamera | Elektronik & UI |
| **Bikin barang** | Lantai berundak, dinding, plafon, jendela, pintu | Meja putih panjang, meja cokelat (+ stopkontak), meja dosen lengkung | Kursi besi mahasiswa, kursi oranye dosen, kursi kantor hitam | TV + stand, papan tulis kaca, monitor, AC |
| **Tekstur** | Lantai vinyl, dinding bergaris, plafon | Kayu, panel putih, besi meja | Jok kursi, besi kursi | Layar TV, kaca, plastik |
| **Lampu** | Downlight plafon | Cahaya matahari dari jendela + bayangan | Cahaya dasar ruangan + mode siang/malam | Cahaya dari layar TV |
| **Interaksi** | Pintu bisa dibuka | Meja ter-highlight saat disorot mouse | Kursi bisa digeser | TV on/off + saklar lampu |
| **Tugas global** | Menyusun semua barang + `main.js` + menggabungkan GitHub | Sistem klik bersama (`klik.js`) | Kamera: orbit + jalan (first-person) + tidak tembus tembok | Panel tombol & petunjuk kontrol |
| **Laporan** | Tulis bagian sendiri + **gabungkan laporan** | Tulis bagian sendiri | Tulis bagian sendiri | Tulis bagian sendiri + **rapikan slide** |

### Setiap orang menyentuh semua kriteria ✅

| Kriteria | Nayla | Nuha | Della | Embun |
|---|---|---|---|---|
| 3D Modeling | ✅ | ✅ | ✅ | ✅ |
| Transformasi / Kamera | ✅ menata barang | ✅ highlight | ✅ kamera | ✅ animasi TV |
| Lighting | ✅ | ✅ | ✅ | ✅ |
| Tekstur | ✅ | ✅ | ✅ | ✅ |
| Fitur Tambahan | ✅ pintu | ✅ highlight | ✅ geser kursi | ✅ TV + saklar |

### Kenapa ini adil?
- **Nayla** bentuk barangnya kotak semua (mudah), tapi tugas menatanya besar.
- **Nuha** barangnya paling susah (meja dosen lengkung), jadi tugas globalnya lebih ringan.
- **Della** barangnya lebih mudah (kursi), jadi tugas globalnya berat (kamera).
- **Embun** barangnya kecil-kecil tapi banyak, dan interaksinya paling banyak.

---

## 5. 🚦 Urutan Prioritas (Mana yang Harus Duluan)

| Prioritas | Isi | Kapan selesai |
|---|---|---|
| 🔴 **P1 — WAJIB** | Semua barang utama ada & tersusun, kamera bisa diputar/zoom, ada lampu + bayangan, tekstur di permukaan besar | **Minggu 12** |
| 🟠 **P2 — Penting** | Mode jalan (first-person) + tidak tembus tembok, downlight plafon, detail barang mirip foto | **Minggu 13** |
| 🟡 **P3 — Fitur tambahan** | Pilih 2–3: TV menyala, saklar lampu / siang-malam, panel UI, pintu dibuka, kursi digeser, highlight | **Minggu 13–14** |
| ⚪ **P4 — Kalau sempat** | Optimasi (InstancedMesh), kursi kantor, AC, monitor, jam, stopkontak | **Minggu 14** |

### Prioritas per orang

| | Nayla | Nuha | Della | Embun |
|---|---|---|---|---|
| 🔴 P1 | Ruangan berundak + tata letak + tekstur lantai & dinding | Meja putih + meja dosen (sederhana) + tekstur kayu + cahaya jendela berbayangan | Kursi besi + kamera orbit + cahaya dasar | TV + papan tulis + material layar & kaca |
| 🟠 P2 | Jendela, pintu, downlight | Lengkungan meja dosen, meja cokelat | Mode jalan + tidak tembus tembok, kursi oranye | Detail TV & stand |
| 🟡 P3 | Pintu bisa dibuka | Highlight saat disorot | Kursi digeser / siang-malam | TV menyala + saklar + panel UI |
| ⚪ P4 | Optimasi (bareng Nuha) | Stopkontak, optimasi | Kursi kantor | Monitor, AC, jam |

> ⚠️ **ATURAN EMAS:** Jangan mulai P3 sebelum P1 **semua orang** selesai dan tergabung.
> Kalau waktu mepet, yang dipotong: **P4 dulu → lalu P3.** P1 tidak boleh dikorbankan.

---

## 6. 📁 Struktur Folder di GitHub

```
fp-grafkom-group1/
│
├── index.html                    ← halaman utama (Nayla)
├── package.json                  ← daftar library: three.js & Vite (Nayla)
├── package-lock.json             ← versi library yang persis (otomatis, ikut diupload)
├── vite.config.js                ← pengaturan Vite (Nayla)
├── .gitignore                    ← daftar yang TIDAK diupload (node_modules, dist)
├── README.md                     ← panduan ini
├── node_modules/                 ← library hasil npm install (TIDAK diupload ke GitHub)
│
├── src/                          ← SEMUA KODE ADA DI SINI
│   │
│   ├── main.js                   ← 🟫 Nayla — memasang semua ke layar
│   │
│   ├── shared/                   ← 🔒 FILE BERSAMA (ubah hanya setelah sepakat di grup)
│   │   ├── ukuran.js             ←   semua ukuran hasil pengukuran (meter)
│   │   ├── materials.js          ←   fungsi bantu bikin material & muat tekstur
│   │   └── helpers.js            ←   fungsi bantu: box(), pipa(), dll.
│   │
│   ├── tataLetak/                ← 🟫 NAYLA
│   │   └── susunKelas.js         ←   memperbanyak & menaruh meja, kursi, TV, dll.
│   │
│   ├── ruangan/                  ← 🟫 NAYLA
│   │   ├── ruangan.js            ←   lantai berundak, dinding, plafon
│   │   ├── jendela.js            ←   jendela
│   │   ├── pintu.js              ←   pintu oranye + buka/tutup
│   │   └── lampuPlafon.js        ←   downlight plafon
│   │
│   ├── meja/                     ← 🪑 NUHA
│   │   ├── mejaPutih.js          ←   meja panjang putih (area berundak)
│   │   ├── mejaCokelat.js        ←   meja cokelat + stopkontak
│   │   ├── mejaDosen.js          ←   meja dosen lengkung
│   │   └── cahayaJendela.js      ←   cahaya matahari + bayangan
│   │
│   ├── kursi/                    ← 💺 DELLA
│   │   ├── kursiBesi.js          ←   kursi mahasiswa
│   │   ├── kursiOranye.js        ←   kursi dosen
│   │   ├── kursiKantor.js        ←   kursi hitam beroda (opsional)
│   │   ├── cahayaDasar.js        ←   cahaya dasar + mode siang/malam
│   │   └── kamera.js             ←   orbit, mode jalan, tidak tembus tembok
│   │
│   ├── elektronik/               ← 📺 EMBUN
│   │   ├── tv.js                 ←   TV + stand + TV menyala
│   │   ├── papanTulis.js         ←   papan tulis kaca
│   │   ├── monitor.js            ←   monitor meja dosen (opsional)
│   │   ├── ac.js                 ←   AC (opsional)
│   │   └── ui.js                 ←   panel tombol, petunjuk, saklar lampu
│   │
│   └── interaksi/                ← 🪑 NUHA
│       └── klik.js               ←   deteksi klik & hover untuk semua barang
│
└── public/                       ← GAMBAR & VIDEO (dipanggil dengan "textures/...", tanpa "/" di depan)
    ├── textures/
    │   ├── ruangan/              ← 🟫 Nayla: lantai.jpg, dinding.jpg, plafon.jpg
    │   ├── meja/                 ← 🪑 Nuha: kayu.jpg, putih.jpg
    │   ├── kursi/                ← 💺 Della: jok.jpg, besi.jpg
    │   └── elektronik/           ← 📺 Embun: kaca.jpg
    └── video/
        └── tv.mp4                ← 📺 Embun
```

> 💡 Di setiap folder `public/...` ada file kosong **`.gitkeep`**. Gunanya supaya folder kosong tetap muncul di GitHub. Boleh dihapus kalau folder itu sudah berisi gambar.

### Ringkasan: siapa pegang apa

| Folder / File | Pemilik | Isinya |
|---|---|---|
| `index.html`, `package.json`, `vite.config.js` | Nayla | Pengaturan proyek |
| `src/main.js` | Nayla | Bikin scene, renderer, lalu memasang semua barang |
| `src/shared/` | **Semua (lewat kesepakatan)** | Ukuran, fungsi material, fungsi bantu |
| `src/tataLetak/` | Nayla | Posisi semua barang di kelas |
| `src/ruangan/` + `public/textures/ruangan/` | Nayla | Ruangan, jendela, pintu, downlight |
| `src/meja/` + `public/textures/meja/` | Nuha | Semua meja + cahaya jendela |
| `src/interaksi/` | Nuha | Sistem klik & hover |
| `src/kursi/` + `public/textures/kursi/` | Della | Semua kursi + cahaya dasar + kamera |
| `src/elektronik/` + `public/textures/elektronik/` + `public/video/` | Embun | TV, papan tulis, dll. + UI |

---

## 7. 📏 Aturan Bersama (WAJIB Dibaca Semua)

### Aturan 1 — Satuan & arah
- **1 unit = 1 meter.** Tinggi meja 75 cm → tulis `0.75`.
- **Titik nol (0, 0, 0)** = pojok **kiri depan** kelas (dekat papan tulis), di lantai.
- **Sumbu X = ke kanan** (lebar kelas).
- **Sumbu Y = ke atas.** Lantai area depan di `y = 0`.
- **Sumbu Z = ke belakang** (dari papan tulis menuju belakang kelas).

```
   (dilihat dari atas)
   papan tulis
   ●──────────▶ X (kanan)
   │  area depan (datar)
   │  undakan 1
   │  undakan 2   ← makin ke belakang makin tinggi
   ▼  ...
   Z (belakang)
```

### Aturan 2 — Semua ukuran diambil dari `ukuran.js`
Jangan menulis angka ukuran sendiri di file masing-masing. Ambil dari `src/shared/ukuran.js`:

```js
import { UKURAN } from '../shared/ukuran.js';

const tinggi = UKURAN.kursi.tinggiDudukan;   // ✅ ambil dari ukuran.js
const tinggi = 0.45;                         // ❌ jangan tulis angka sendiri
```

> ⚠️ Angka di `ukuran.js` sekarang masih **PERKIRAAN dari foto**. Setelah mengukur bareng, **ganti dengan angka asli**. Karena semua file mengambil dari sini, kelasnya otomatis ikut menyesuaikan.
>
> Kalau butuh ukuran baru yang belum ada (misalnya tinggi gagang pintu), **tambahkan di `ukuran.js`** di bagian namamu, lalu kabari grup.

### Aturan 3 — Setiap file barang = satu fungsi yang mengembalikan SATU barang

```js
// src/kursi/kursiBesi.js  (contoh milik Della)
import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMaterial, WARNA } from '../shared/materials.js';
import { box, pipa } from '../shared/helpers.js';

export function buatKursiBesi() {
  const kursi = new THREE.Group();
  const jok = buatMaterial({ warna: WARNA.jok });

  // box(lebar, tinggi, kedalaman, material, x, y, z)  ← x,y,z = posisi TENGAH kotak
  kursi.add(box(0.45, 0.05, 0.45, jok, 0, UKURAN.kursi.tinggiDudukan, 0));
  // ... sandaran, kaki (pipa) ...

  return kursi;   // ← hanya 1 kursi
}
```

### Fungsi bantu yang sudah tersedia (di `src/shared/`)

| Fungsi | Gunanya | Contoh |
|---|---|---|
| `box(l, t, p, mat, x, y, z)` | Bikin kotak | `box(1, 0.05, 0.6, kayu, 0, 0.75, 0)` |
| `pipa(r, tinggi, mat, x, y, z)` | Bikin tabung tegak (kaki, tiang) | `pipa(0.02, 0.7, besi, 0.4, 0.35, 0)` |
| `buatMaterial({ warna, roughness, metalness })` | Bikin material | `buatMaterial({ warna: WARNA.kayu })` |
| `muatTekstur(path, ulangX, ulangY)` | Muat gambar tekstur | `kayu.map = muatTekstur('textures/meja/kayu.jpg')` |
| `WARNA.kayu`, `WARNA.besi`, dll. | Warna dasar bersama | |

> 💡 Saat memasang tekstur, ganti juga warnanya jadi putih (`material.color.set(0xffffff)`), supaya warna foto tidak tercampur warna lama.

### Aturan 4 — Titik pusat barang ada di LANTAI, di tengah bawah barang
Supaya Nayla tinggal menaruh di koordinat lantai tanpa menebak-nebak.

```
        ┌─────┐
        │     │   ← sandaran
        ├─────┤   ← dudukan
        │     │   ← kaki
   ─────●─────────  lantai (y = 0)
        ↑
   titik pusat (0, 0, 0) barang
```

### Arah hadap setiap barang (sudah dipakai di kerangka)

Setiap barang dibuat menghadap arah tertentu. Nayla yang memutarnya di `susunKelas.js` kalau perlu (`rotation.y`).

| Barang | Menghadap | Artinya |
|---|---|---|
| Kursi (besi, oranye, kantor) | **−Z** (ke papan tulis) | Sandaran ada di sisi +Z |
| Meja putih & meja cokelat | Panel depan di **−Z** | Orang duduk di sisi +Z |
| Meja dosen | Panel depan di **+Z** | Ke arah mahasiswa |
| TV, papan tulis, pintu, jendela, AC | Muka di **+Z** | Lalu diputar sesuai dinding tempatnya |

### Pengecualian titik pusat

Beberapa barang **tidak berdiri di lantai**, jadi titik pusatnya beda:

| Barang | Titik pusat |
|---|---|
| Lampu plafon | Di **permukaan plafon** (lampu menggantung ke bawah) |
| AC | Di **belakang-bawah AC** (bagian yang menempel ke dinding) |
| Pintu | Di **engsel** (pojok bawah sisi kiri), supaya berputar di engselnya |
| Monitor | Di **permukaan meja** (bawah kaki monitor) |
| Jendela | Di **ambang bawah** jendela |

### Aturan 5 — Nama fungsi & titik pusat JANGAN diganti di tengah jalan
Selama nama fungsi (`buatKursiBesi`) dan titik pusatnya tetap, kamu bebas memperbaiki isi barangmu kapan saja tanpa merusak susunan Nayla.

### Aturan 6 — Material & tekstur seragam
- Semua pakai **`MeshStandardMaterial`**.
- Ukuran gambar tekstur **1024 × 1024 px**.
- Foto tekstur diambil **di hari & jam yang sama**, tegak lurus permukaan, **tanpa flash**.
- Nama file **huruf kecil, tanpa spasi**: `lantai-kayu.jpg` ✅, `Lantai Kayu.JPG` ❌
- Path gambar/video **TANPA `/` di depan**: `'textures/meja/kayu.jpg'` ✅, `'/textures/meja/kayu.jpg'` ❌
  > Pakai `/` di depan memang jalan di `npm run dev`, tapi **gagal dimuat di GitHub Pages**, karena website kita ada di subfolder `/fp-grafkom-group1/`. Tanpa `/`, path-nya ikut menyesuaikan dan jalan di dua-duanya.

### Aturan 7 — Interaksi klik lewat `userData.onClick`
Pemilik barang **tidak perlu** bikin sistem klik sendiri. Cukup isi:

```js
pintu.userData.onClick = () => {
  // buka / tutup pintu
};
```

Sistem klik (`interaksi/klik.js` milik Nuha) yang akan memanggilnya.

> ⚠️ **PENTING — `onClick` HILANG saat barang di-`clone()`!**
> three.js tidak ikut menyalin fungsi di `userData` saat `clone()`. Jadi untuk barang yang **diperbanyak** (kursi, meja), `onClick` harus dipasang **setelah** clone.
>
> Caranya: pemilik barang membuat fungsi pemasang interaksi, lalu Nayla memanggilnya di `susunKelas.js` untuk setiap salinan. Contoh yang sudah ada di kerangka:
>
> ```js
> // kursiBesi.js (Della)
> export function aktifkanGeserKursi(kursi) {
>   kursi.userData.onClick = () => { /* geser kursi */ };
> }
>
> // susunKelas.js (Nayla)
> const kursi = contohKursi.clone();
> kursi.position.set(x, y, z);
> aktifkanGeserKursi(kursi);   // ← dipasang SETELAH clone
> ```
>
> Barang yang jumlahnya sedikit dan punya interaksi (TV, pintu, lampu) **dibuat ulang** dengan memanggil fungsinya lagi, bukan di-clone.

### Aturan 8 — Lampu dites di scene gabungan
Kalau semua lampu menyala bersamaan, kelas bisa jadi **terlalu terang**. Selalu cek lampumu di program gabungan, bukan cuma di filemu sendiri.

### Aturan 9 — Hanya ubah folder sendiri
Mau mengubah `shared/`, `main.js`, atau folder orang lain? **Bilang dulu di grup.**

### Aturan 10 — Tombol UI menyambung lewat `main.js`
Tombol di panel UI (Embun) **tidak mengubah lampu secara langsung**. Pemilik lampu menyediakan fungsi pengatur di `userData`, lalu `main.js` (Nayla) yang menyambungkannya ke tombol.

| Fungsi pengatur | Pemilik | Gunanya |
|---|---|---|
| `lampu.userData.setNyala(true/false)` | Nayla (`lampuPlafon.js`) | Nyalakan / matikan satu downlight |
| `cahayaDasar.userData.setMalam(true/false)` | Della (`cahayaDasar.js`) | Cahaya dasar mode siang / malam |
| `cahayaJendela.userData.setMalam(true/false)` | Nuha (`cahayaJendela.js`) | Matahari menyala / mati |

```js
// main.js (sudah ada di kerangka)
buatUI({
  onLampu: (nyala) => kelas.userData.lampu.forEach((l) => l.userData.setNyala(nyala)),
  onMalam: (malam) => {
    cahayaDasar.userData.setMalam(malam);
    cahayaJendela.userData.setMalam(malam);
  },
});
```

Mau menambah tombol baru (misalnya ganti mode kamera)? Embun menambah tombolnya di `ui.js`, pemilik fiturnya menyediakan fungsinya, lalu Nayla menyambungkannya di `main.js`.

---

## 8. 🧑‍💻 Tugas Rinci per Orang

> Centang ☐ → ☑ setiap kali selesai. Kerjakan **dari atas ke bawah** (P1 dulu!).
>
> 💡 **Semua file milikmu sudah ada di kerangka** dan berisi versi kotak. Mulai dari situ: baca dulu isinya, lalu perbaiki sedikit demi sedikit. **Pahami kode di filemu sendiri**, karena dosen bisa bertanya saat presentasi.

---

### 🟫 Nayla — Ruangan & Tata Letak

**Peranmu:** Kamu membuat "kotak kelasnya" dan **menata semua barang** di dalamnya. Kamu juga yang **menggabungkan kerjaan semua orang** di GitHub.

**Cocok untuk:** orang yang teliti, rapi, dan bisa mengingatkan teman.

**File milikmu:** `index.html`, `package.json`, `vite.config.js`, `src/main.js`, `src/tataLetak/`, `src/ruangan/`, `public/textures/ruangan/`

> 📝 **Catatan dari Embun** (TV & papan tulis sudah di-merge ke `main`)
> - [ ] **Papan tulis** di `susunKelas.js`: ganti posisinya jadi `z = 0`. Titik pusat papan sekarang sudah di permukaan dinding (jarak kaca ke dinding diatur di `papanTulis.js`). Kalau nanti panel kayu dinding ditambah, geser `z` setebal panel kayunya.
> - [ ] **Posisi 2 TV**: di foto (IMG_3847), TV menempel di kiri-kanan papan tulis. Ganti `x` TV jadi `lebar / 2 - 2.7` dan `lebar / 2 + 2.7` (sekarang `2.0` dan `lebar - 2.0`).
> - [ ] **Pantulan kaca & layar TV** (`main.js`): supaya layar TV dan kaca papan tulis bisa memantulkan ruangan, tambahkan *environment map*:
>   ```js
>   import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
>   const pmrem = new THREE.PMREMGenerator(renderer);
>   scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
>   ```
>   ⚠️ Ini membuat semua barang sedikit lebih terang → cek lagi bareng lampu-lampu lain (Aturan 8).
> - [ ] Hapus file **`desktop.ini`** dari repo (file bawaan Windows) dan tambahkan `desktop.ini` ke `.gitignore`.

#### 🔴 P1 — Wajib
- [x] Repo GitHub dibuat & kerangka proyek diupload *(sudah)*
- [ ] Pastikan semua anggota sudah diundang sebagai collaborator & bisa push
- [ ] Pahami `src/main.js`: scene, renderer, bayangan, loop render (sudah ada di kerangka)
- [ ] Ganti angka perkiraan di `src/shared/ukuran.js` dengan hasil ukur asli (bareng semua)
- [ ] `ruangan.js` → cek lantai berundak, dinding, plafon sudah sesuai ukuran asli
- [ ] `tataLetak/susunKelas.js` → sesuaikan posisi semua barang dengan denah asli
- [ ] Tekstur lantai vinyl & dinding bergaris

**Contoh inti `susunKelas.js`** (versi lengkapnya sudah ada di kerangka, termasuk `posisiBaris()` dari `ruangan.js` untuk menghitung tinggi & posisi tiap undakan):
```js
import * as THREE from 'three';
import { UKURAN } from '../shared/ukuran.js';
import { buatMejaPutih } from '../meja/mejaPutih.js';
import { buatKursiBesi } from '../kursi/kursiBesi.js';

export function susunKelas() {
  const kelas = new THREE.Group();
  const contohMeja  = buatMejaPutih();
  const contohKursi = buatKursiBesi();

  for (let baris = 0; baris < UKURAN.undakan.jumlah; baris++) {
    const y = baris * UKURAN.undakan.tinggi;      // naik tiap undakan
    const z = baris * UKURAN.undakan.kedalaman;   // mundur tiap baris

    const meja = contohMeja.clone();               // "fotokopi" meja
    meja.position.set(0, y, z);
    kelas.add(meja);

    for (let k = 0; k < UKURAN.mejaPutih.jumlahKursi; k++) {
      const kursi = contohKursi.clone();           // "fotokopi" kursi
      kursi.position.set(-1.2 + k * UKURAN.kursi.jarak, y, z + 0.6);
      kelas.add(kursi);
    }
  }
  return kelas;
}
```

**Contoh `main.js` (bagian memasang):**
```js
scene.add(buatRuangan());
scene.add(susunKelas());   // semua meja & kursi sekaligus
```

#### 🟠 P2 — Penting
- [ ] `jendela.js` → jendela dengan kaca
- [ ] `pintu.js` → pintu oranye
- [ ] `lampuPlafon.js` → downlight di plafon (SpotLight / PointLight)
- [ ] Cek proporsi: bandingkan screenshot dengan foto asli

#### 🟡 P3 — Fitur tambahan
- [ ] Pintu bisa dibuka/ditutup dengan klik (`pintu.userData.onClick`)

#### ⚪ P4 — Kalau sempat
- [ ] Optimasi bareng Nuha (InstancedMesh) kalau program terasa berat
- [ ] Panel dinding kayu bagian bawah, AC di dinding, pilar

#### 📌 Tugas rutin
- [ ] Setiap akhir minggu: gabungkan (merge) branch semua orang ke `main`
- [ ] Minggu 14: upload program ke GitHub Pages
- [ ] Gabungkan tulisan laporan dari semua anggota

---

### 🪑 Nuha — Meja

**Peranmu:** Kamu membuat **semua jenis meja**, cahaya matahari dari jendela, dan **sistem klik** yang dipakai semua orang.

**Cocok untuk:** orang yang sabar, telaten, dan punya "mata" bentuk 3D.

**File milikmu:** `src/meja/`, `src/interaksi/`, `public/textures/meja/`

> 📝 **Catatan dari Embun** (untuk P3 `klik.js`)
> - [ ] **Highlight bisa nyala di SEMUA meja sekaligus.** `clone()` di three.js **berbagi material yang sama**, jadi kalau warna material satu meja diubah saat disorot, semua meja hasil clone ikut berubah. Solusi: saat hover, simpan material lama, pasang material highlight (atau `material.clone()`), lalu kembalikan saat mouse pergi.
> - [ ] **Klik ikut terpanggil setelah drag kamera.** Selesai memutar kamera orbit, event `click` tetap muncul, jadi barang bisa "keklik" tidak sengaja. Solusi: catat posisi mouse di `pointerdown`, lalu di `click` abaikan kalau mouse bergeser lebih dari ±5 px.
> - [ ] **Mode jalan (PointerLock, bagian Della):** kursor dikunci di tengah layar, jadi `mouse` untuk raycaster harus `(0, 0)`, bukan dari `e.clientX`.

#### 🔴 P1 — Wajib
- [ ] `mejaPutih.js` → fungsi `buatMejaPutih()`: daun meja cokelat, panel putih depan, kaki besi
- [ ] `mejaDosen.js` → fungsi `buatMejaDosen()`: **versi sederhana dulu** (kotak-kotak)
- [ ] Tekstur kayu daun meja & panel putih
- [ ] `cahayaJendela.js` → `DirectionalLight` + bayangan, arahnya dari jendela (ini **lampu utama** ruangan)
- [ ] Serahkan **versi kotak** ke Nayla di Minggu 11 supaya bisa mulai ditata

#### 🟠 P2 — Penting
- [ ] Bentuk **lengkung** meja dosen pakai `THREE.Shape` + `ExtrudeGeometry`
- [ ] `mejaCokelat.js` → fungsi `buatMejaCokelat()`

**Contoh lengkungan meja dosen:**
```js
const bentuk = new THREE.Shape();
bentuk.moveTo(0, 0);
bentuk.lineTo(1.2, 0);
bentuk.quadraticCurveTo(1.6, 0, 1.6, 0.4);   // ← bagian melengkung
bentuk.lineTo(1.6, 0.75);
bentuk.lineTo(0, 0.75);
const geo = new THREE.ExtrudeGeometry(bentuk, { depth: 0.7, bevelEnabled: false });
```

#### 🟡 P3 — Fitur tambahan
- [ ] `interaksi/klik.js`: deteksi klik & hover pakai `THREE.Raycaster`
- [ ] Panggil `userData.onClick` milik barang yang diklik
- [ ] Barang ter-highlight (berubah warna sedikit) saat disorot mouse

**Contoh inti `klik.js`:**
```js
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener('click', (e) => {
  mouse.x = (e.clientX / innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const kena = raycaster.intersectObjects(scene.children, true)[0];
  let obj = kena?.object;
  while (obj && !obj.userData.onClick) obj = obj.parent;   // cari barang induknya
  obj?.userData.onClick();
});
```

#### ⚪ P4 — Kalau sempat
- [ ] Stopkontak di meja cokelat
- [ ] Optimasi `InstancedMesh` bareng Nayla

---

### 💺 Della — Kursi & Kamera

**Peranmu:** Kamu membuat **semua kursi**, **cahaya dasar** ruangan, dan **kamera** (cara orang menjelajahi kelas).

**Cocok untuk:** orang yang nyaman coding JavaScript & logika.

**File milikmu:** `src/kursi/`, `public/textures/kursi/`

#### 🔴 P1 — Wajib
- [ ] `kursiBesi.js` → fungsi `buatKursiBesi()`: dudukan, sandaran, 4 kaki besi
- [ ] `kamera.js` → kamera **orbit** (putar & zoom pakai `OrbitControls`)
  - batas jarak min/maks
  - kamera tidak bisa masuk ke bawah lantai
- [ ] `cahayaDasar.js` → `AmbientLight` / `HemisphereLight`
- [ ] Tekstur jok & besi kursi
- [ ] Serahkan **versi kotak** kursi ke Nayla di Minggu 11

**Contoh kamera orbit:**
```js
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.minDistance = 2;
controls.maxDistance = 25;
controls.maxPolarAngle = Math.PI / 2 - 0.05;   // tidak tembus lantai
```

#### 🟠 P2 — Penting
- [ ] **Mode jalan (first-person)** pakai `PointerLockControls` + tombol W A S D
- [ ] Tombol untuk ganti mode: orbit ↔ jalan
- [ ] **Tidak tembus tembok & meja** (collision) + bisa naik undakan
- [ ] `kursiOranye.js` → kursi dosen
- [ ] Sandaran kursi besi dibuat miring seperti aslinya

#### 🟡 P3 — Fitur tambahan
- [ ] Kursi bisa digeser/diputar dengan klik (`kursi.userData.onClick`)
- [ ] Mode **siang/malam** (ubah warna & kekuatan cahaya dasar)

#### ⚪ P4 — Kalau sempat
- [ ] `kursiKantor.js` → kursi hitam beroda

---

### 📺 Embun — Elektronik & UI

**Peranmu:** Kamu membuat **TV, papan tulis, & barang elektronik**, cahaya layar TV, interaksi TV/lampu, dan **tampilan tombol** di layar.

**Cocok untuk:** orang yang peka visual & suka hal-hal yang "wow" saat presentasi.

**File milikmu:** `src/elektronik/`, `public/textures/elektronik/`, `public/video/`

#### 🔴 P1 — Wajib
- [x] `tv.js` → fungsi `buatTV()`: bingkai, layar, 2 tiang, alas beroda
- [x] `papanTulis.js` → fungsi `buatPapanTulis()`: 2 lembar kaca tanpa bingkai + tatakan spidol
- [x] Atur `castShadow = true` di semua bagian TV & papan tulis supaya ikut berbayangan
- [x] Material layar (mengkilap, `roughness` rendah) & kaca
- [x] Serahkan **versi kotak** ke Nayla
- [ ] Ganti ukuran perkiraan (`tv`, `standTV`, `papanTulis` di `ukuran.js`) dengan hasil ukur asli

> ℹ️ Ukuran TV & papan tulis di `ukuran.js` sudah diganti dengan **perkiraan dari foto** (TV ±86 inci = 1.92 × 1.1 m, papan tulis 3.3 × 1.0 m) dan ditambah bagian baru `standTV`. Hanya bagian Embun yang diubah.

#### 🟠 P2 — Penting
- [x] Detail TV & stand (2 tiang, rak, kaki rak, roda) mirip foto
- [ ] Cahaya dari layar TV (material `emissive`)

#### 🟡 P3 — Fitur tambahan
- [ ] **TV menyala** saat diklik & memutar video (`VideoTexture`)
- [ ] **Saklar lampu**: matikan/nyalakan downlight
- [ ] `ui.js`: panel tombol (ganti mode kamera, lampu, siang/malam) + petunjuk kontrol

**Contoh TV menyala:**
```js
const video = document.createElement('video');
video.src = 'video/tv.mp4';                           // tanpa "/" di depan (lihat Aturan 6)
video.loop = true;
video.muted = true;
const teksturVideo = new THREE.VideoTexture(video);   // dibuat SEKALI saja, bukan tiap klik

tv.userData.onClick = () => {
  if (video.paused) {
    video.play();
    layarMat.emissiveMap = teksturVideo;               // video jadi "cahaya" layar
    layarMat.emissive.set(0xffffff);
  } else {
    video.pause();
    layarMat.emissive.set(0x000000);
  }
  layarMat.needsUpdate = true;
};
```

#### ⚪ P4 — Kalau sempat
- [ ] `monitor.js` (monitor di meja dosen), `ac.js`, jam digital merah

#### 📌 Tugas rutin
- [ ] Minggu 15: rapikan slide presentasi
- [ ] Rekam **video demo cadangan** (kalau program error saat presentasi)

---

## 9. 📅 Timeline per Minggu

| Minggu | Target | Nayla | Nuha | Della | Embun |
|---|---|---|---|---|---|
| **11** | Fondasi + versi kotak | Repo, kerangka proyek, `ukuran.js`, ruangan kotak | Meja versi kotak | Kursi versi kotak + kamera orbit | TV & papan tulis versi kotak |
| | | **Semua:** ukur kelas bareng, foto tekstur, diskusi ide dengan dosen | | | |
| **12** | 🔴 P1 selesai | Lantai berundak + `susunKelas()` | Meja putih & meja dosen jadi + tekstur + cahaya jendela | Kursi besi jadi + cahaya dasar + tekstur | TV & papan tulis jadi + material |
| **13** | 🟠 P2 selesai | Jendela, pintu, downlight | Lengkung meja dosen, meja cokelat | Mode jalan + collision, kursi oranye | Detail TV, cahaya layar |
| **14** | 🟡 P3 + laporan | Pintu dibuka, upload ke GitHub Pages, **gabung laporan** | Sistem klik + highlight | Geser kursi / siang-malam | TV menyala, saklar, panel UI |
| | | **Semua:** tulis bagian laporan sendiri → **KUMPUL LAPORAN PROGRES** · fitur dibekukan | | | |
| **15** | Revisi + persiapan | Revisi dari dosen | Revisi dari dosen | Revisi dari dosen | Slide + video demo cadangan |
| | | **Semua:** diskusi finalisasi dengan dosen, perbaiki bug | | | |
| **16** | 🎤 Presentasi | Gladi bersih bareng, kumpulkan kode + link program, **presentasi** | | | |

### Rapat mingguan (±30 menit, akhir minggu)
1. Nayla menggabungkan semua kerjaan.
2. Buka program bareng, lihat hasilnya.
3. Cek checklist minggu itu: apa yang sudah/belum.
4. Tugas yang telat → jadi prioritas pertama minggu depan.

---

## 10. 🐙 Cara Pakai GitHub (Langkah demi Langkah)

### Pertama kali (sekali saja)
```bash
git clone https://github.com/embunabila/fp-grafkom-group1.git
cd fp-grafkom-group1
npm install
npm run dev        # cek: kelas versi kotak harus tampil di browser
```

> 📂 **Simpan folder proyek di luar OneDrive**, misalnya `C:\Users\<nama>\Projects\`. Folder `node_modules` berisi ribuan file, dan OneDrive bisa membuat `npm install` / Git lambat atau error. Jangan clone ke `Documents` atau `Desktop` kalau keduanya tersinkron OneDrive.
>
> Belum bisa push? Cek email/notifikasi GitHub: **terima undangan collaborator** dulu.

### Bikin branch sendiri (sekali saja)
```bash
git checkout -b ruangan      # Nayla
git checkout -b meja         # Nuha
git checkout -b kursi        # Della
git checkout -b elektronik   # Embun
```

### Setiap kali selesai kerja
```bash
git add .
git commit -m "kursi besi: tambah sandaran miring"
git push origin kursi        # ganti dengan nama branch-mu
```
Lalu buka GitHub → buat **Pull Request** ke `main` → Nayla yang menggabungkan.

### Sebelum mulai kerja (ambil update terbaru dari teman)
```bash
git checkout kursi
git pull origin main
npm install        # perlu kalau ada library baru di package.json
```

> 💡 **Tips commit:** tulis pesan yang jelas. `"meja dosen: bentuk lengkung"` ✅ — `"update"` ❌

---

## 11. ▶️ Cara Menjalankan Program

```bash
npm install      # sekali saja, untuk memasang three.js & Vite
npm run dev      # jalankan, lalu buka link yang muncul (biasanya http://localhost:5173)
```

> 💡 Untuk menghentikan `npm run dev`: tekan **Ctrl + C** di terminal. Selama `npm run dev` jalan, setiap kali file disimpan, browser **otomatis ter-refresh**.

> ⚠️ **`index.html` TIDAK BISA di-double-click langsung.** Browser memblokir pemuatan tekstur & model dari file lokal. Selalu pakai `npm run dev`, atau buka link GitHub Pages.

### Bentuk hasil akhir
| Bentuk | Gunanya |
|---|---|
| **Folder kode / link repo GitHub** | Yang dinilai dari sisi kode |
| **Link GitHub Pages** | Dibuka di browser tanpa install apa pun — paling enak untuk presentasi |
| **Folder `dist/`** (hasil `npm run build`) | Versi siap jalan, ini yang diupload ke GitHub Pages |

---

## 12. 📐 Daftar yang Perlu Diukur

Ukur **bareng** di Minggu 11. Satuan **meter**. Tulis langsung ke `ukuran.js`.

| Pengukur | Yang diukur |
|---|---|
| **Nayla** | Panjang, lebar, tinggi ruangan · jumlah, tinggi & kedalaman undakan · lebar lorong · ukuran & posisi jendela · ukuran & posisi pintu · lebar panel dinding bergaris |
| **Nuha** | Meja putih (panjang, kedalaman, tinggi, tebal daun meja, tinggi panel) · meja cokelat · meja dosen (+ **foto dari samping** untuk lengkungan) · jumlah meja per baris · jarak antarbaris |
| **Della** | Kursi besi (tinggi dudukan, tinggi sandaran, lebar, kedalaman, diameter pipa) · kursi oranye · jumlah kursi per meja · jarak antarkursi |
| **Embun** | TV (lebar, tinggi, tebal) · tinggi stand · ukuran alas & roda · papan tulis (lebar, tinggi, tinggi dari lantai) · AC · jumlah & jarak lampu plafon |

### Tips mengukur
- Sepakati **titik nol** dulu (misalnya pojok kiri depan dekat papan tulis).
- Gambar **denah kasar** di kertas, tulis angka langsung di situ.
- **Foto barang dengan meteran terbentang** → berguna kalau ada angka terlewat.
- Barang yang banyak (meja, kursi) cukup ukur **satu**, cek 2–3 lainnya sama atau tidak.
- Bawa meteran ≥ 5 m. Untuk panjang ruangan pakai meteran 30 m atau aplikasi pengukur di HP.
- Sekalian **foto tekstur**: lantai, dinding, daun meja, jok kursi — tegak lurus, tanpa flash.

---

## 13. 📝 Laporan & Presentasi

### Laporan progres (Minggu 14)
Setiap orang menulis **bagiannya sendiri**, lalu **Nayla** menggabungkan. Isi tiap bagian:
1. Barang apa saja yang dibuat
2. Teknik three.js yang dipakai (geometri, material, lampu, dll.)
3. Screenshot hasil + foto asli sebagai perbandingan
4. Kendala & rencana selanjutnya

Bagian bersama: objek yang dipilih, library yang dipakai (three.js, Vite), pembagian tugas, timeline.

### Presentasi (Minggu 16)
- **Setiap orang menjelaskan bagiannya sendiri** (± 2–3 menit per orang).
- Urutan: Nayla (ruangan & tata letak) → Nuha (meja) → Della (kursi & kamera) → Embun (elektronik & fitur) → demo langsung.
- Siapkan **video demo cadangan** kalau laptop/internet bermasalah.
- **Pahami kode bagianmu sendiri** — dosen bisa bertanya langsung.

---

## 14. ❓ Pertanyaan untuk Dosen

Tanyakan saat diskusi (Minggu 11 atau sesudahnya):
- [ ] Pengumpulan berupa **zip, link repo, atau link website**?
- [ ] Apakah model dari **Blender** boleh, atau harus dibangun di kode? *(Rencana kita: semua di three.js.)*
- [ ] Berapa banyak **fitur tambahan** yang diharapkan? Ada yang wajib?
- [ ] Laporan progres formatnya apa (PDF/Word)? Ada template?

---

## 15. 💬 FAQ — Pertanyaan yang Sering Muncul

**❓ Saya bikin kursi satu saja atau sebanyak di kelas?**
→ **Satu saja.** Nayla yang memperbanyak di `susunKelas.js`.

**❓ Ukuran barang saya nggak pas sama meja teman, bisa disesuaikan pas digabung?**
→ Bisa di-`scale`, tapi hasilnya sering aneh (kaki jadi gepeng, tekstur melar). **Lebih baik dari awal pakai `ukuran.js`.**

**❓ Barang saya belum jadi, Nayla nunggu dong?**
→ Tidak. Serahkan **versi kotak** dulu. Nanti tinggal ganti isinya, susunan Nayla tidak berubah.

**❓ Saya mau ubah `ukuran.js` / `main.js`, boleh?**
→ Boleh, **tapi bilang dulu di grup**, supaya tidak merusak kerjaan teman.

**❓ Program jadi lambat karena kursinya banyak.**
→ Normal. Di Minggu 13/14 Nayla & Nuha bisa ganti `clone()` dengan `InstancedMesh`. Jangan dipikirkan dari awal.

**❓ Tekstur saya kelihatan beda gaya dengan punya teman.**
→ Pastikan ukuran gambar 1024×1024, foto dari sesi yang sama, dan pakai `MeshStandardMaterial`. Cek bareng di rapat mingguan.

**❓ Kelas terlalu terang / terlalu gelap.**
→ Kecilkan `intensity` lampu masing-masing. Atur bareng di scene gabungan, bukan di file sendiri.

**❓ Kursi yang saya kasih `onClick` tidak bisa diklik setelah ditata.**
→ `onClick` hilang saat `clone()`. Buat fungsi pemasang (seperti `aktifkanGeserKursi`) dan minta Nayla memanggilnya **setelah** clone. Lihat Aturan 7.

**❓ Barang saya menghadap ke arah yang salah / melayang / tenggelam di lantai.**
→ Cek **arah hadap** dan **titik pusat** (Aturan 4). Titik pusat harus di lantai (y = 0), kecuali barang di tabel pengecualian.

**❓ Saya mau tes barang saya saja tanpa yang lain.**
→ Di `main.js` lokalmu, sementara ganti `scene.add(susunKelas())` dengan barangmu saja, misalnya `scene.add(buatKursiBesi())`. **Jangan di-commit**, kembalikan sebelum push.

**❓ `npm install` / `git` lambat sekali atau error aneh.**
→ Kemungkinan foldernya ada di **OneDrive**. Pindahkan ke luar OneDrive (lihat bagian 10).

**❓ Saya error dan stuck.**
→ Buka **Console** browser (F12) untuk lihat pesan error. Kalau stuck > 1 jam, tanya di grup. Jangan dipendam sendiri!

**❓ Waktu mepet, apa yang dipotong?**
→ Potong **P4 dulu, lalu P3.** P1 (semua barang utama, kamera, lampu, tekstur) jangan dikorbankan.

---

## 16. ✅ Checklist Sebelum Presentasi

### Program
- [ ] Semua barang utama ada & posisinya benar
- [ ] Kamera orbit jalan (putar, zoom)
- [ ] Mode jalan jalan & tidak tembus tembok
- [ ] Lampu & bayangan terlihat
- [ ] Tekstur terpasang di semua permukaan utama
- [ ] Fitur tambahan berfungsi (TV, lampu, dll.)
- [ ] Tidak ada error merah di Console (F12)
- [ ] Program lancar di laptop yang dipakai presentasi
- [ ] Link GitHub Pages bisa dibuka

### Pengumpulan
- [ ] Kode terakhir sudah di `main` GitHub
- [ ] Link program & link repo siap
- [ ] File zip kode (kalau diminta)

### Presentasi
- [ ] Slide sudah rapi
- [ ] Setiap orang tahu bagian yang dijelaskan
- [ ] Video demo cadangan siap
- [ ] Sudah gladi bersih minimal 1 kali

---

<p align="center"><b>Semangat, Kelompok 1! 💪</b><br>Ukur dulu → bikin kotak dulu → tata dulu → baru dipercantik.</p>