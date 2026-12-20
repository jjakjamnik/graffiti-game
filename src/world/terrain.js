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

export function addParkingLane(scene, x, z, width, depth) {
  plane(scene, width, depth, 0x777b78, x, z, 0.009);
}

export function addSidewalk(scene, x, z, width, depth) {
  plane(scene, width, depth, 0xb5b2a5, x, z, 0.014);
}

export function addGrassPatch(scene, x, z, width, depth) {
  plane(scene, width, depth, 0x71875d, x, z, 0.002);
}

export function addCurb(scene, x, z, width, depth) {
  const curb = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.16, depth),
    new THREE.MeshLambertMaterial({ color: 0xaaa99e })
  );
  curb.position.set(x, 0.08, z);
  scene.add(curb);
  return curb;
}
