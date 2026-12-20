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
  const garage = addBox(scene, colliders, x, z, width, depth, 2.5, 0x777b79);
  const doorMaterial = new THREE.MeshLambertMaterial({ color: 0x9b9d98 });
  const darkMaterial = new THREE.MeshLambertMaterial({ color: 0x343936 });
  const door = new THREE.Mesh(new THREE.BoxGeometry(width * 0.76, 1.95, 0.10), doorMaterial);
  door.position.set(x, 1.08, z + depth / 2 + 0.055);
  scene.add(door);
  // Horizontal ribs make the front unmistakably read as a sectional garage door.
  for (let y = 0.22; y < 2.0; y += 0.28) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(width * 0.74, 0.045, 0.035), darkMaterial);
    rib.position.set(x, y, z + depth / 2 + 0.12);
    scene.add(rib);
  }
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.045), darkMaterial);
  handle.position.set(x, 1.0, z + depth / 2 + 0.15);
  scene.add(handle);
  return garage;
}
