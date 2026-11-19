// ============================================================
// 📺 MONITOR.JS — PEMILIK: EMBUN   (⚪ OPSIONAL / KALAU SEMPAT)
// ------------------------------------------------------------
// Membuat SATU monitor (di atas meja dosen).
//
// Titik pusat: tengah bawah kaki monitor (di permukaan meja).
// Arah: layar menghadap -Z (ke dosen).
// ============================================================

import * as THREE from 'three';
import { buatMaterial, WARNA } from '../shared/materials.js';
import { box } from '../shared/helpers.js';

export function buatMonitor() {
  const monitor = new THREE.Group();
  const hitam = buatMaterial({ warna: WARNA.hitam, roughness: 0.5 });

  monitor.add(box(0.22, 0.015, 0.16, hitam, 0, 0.0075, 0));   // kaki
  monitor.add(box(0.04, 0.15, 0.03, hitam, 0, 0.09, 0.03));   // leher
  monitor.add(box(0.55, 0.33, 0.03, hitam, 0, 0.3, 0));       // layar

  return monitor;
}
