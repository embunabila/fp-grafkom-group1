// Small geometry helpers used everywhere.

import * as THREE from 'three';

// Box mesh of size l x t x p placed at (x, y, z), with shadows
export function box(l, t, p, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(l, t, p), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// Vertical cylinder (pipe) of radius r and given height
export function pipa(r, tinggi, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, tinggi, 16), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}