import * as THREE from 'three';

function plane(scene, width, depth, color, x, z, y = 0.005) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshLambertMaterial({ color })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.receiveShadow = false;
  scene.add(mesh);
  return mesh;
}

export function addGround(scene, size) {
  plane(scene, size, size, 0x82916e, 0, 0, -0.02);
}

export function addRoad(scene, x, z, width, depth) {
  plane(scene, width, depth, 0x454947, x, z, 0.005);
}

export function addSidewalk(scene, x, z, width, depth) {
  plane(scene, width, depth, 0xb5b2a5, x, z, 0.012);
}

export function addGrassPatch(scene, x, z, width, depth) {
  plane(scene, width, depth, 0x71875d, x, z, 0.002);
}
