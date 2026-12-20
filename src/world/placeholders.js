import * as THREE from 'three';

function addBox(scene, colliders, x, z, width, depth, height, color) {
  const geometry = new THREE.BoxGeometry(width, height, depth);
  const material = new THREE.MeshLambertMaterial({ color });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, height / 2, z);
  // Keep these simple placeholder buildings from being incorrectly culled.
  mesh.frustumCulled = false;
  scene.add(mesh);
  colliders.push({
    min: new THREE.Vector3(x - width / 2, 0, z - depth / 2),
    max: new THREE.Vector3(x + width / 2, height, z + depth / 2)
  });
  return mesh;
}

export function addBlockPlaceholder(scene, colliders, x, z, width, depth, floors) {
  const floorHeight = 2.8;
  const height = floors * floorHeight;
  const block = addBox(scene, colliders, x, z, width, depth, height, 0xb7ad98);
  block.material.color.setHex(0xb7ad98);
  return block;
}

export function addGaragePlaceholder(scene, colliders, x, z, width, depth) {
  return addBox(scene, colliders, x, z, width, depth, 2.5, 0x777b79);
}
