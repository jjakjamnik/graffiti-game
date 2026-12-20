import * as THREE from 'three';

// Simple late-1990s Polish metal-and-glass bus shelter.
export function addBusStop01(scene, colliders, x, z, rotation = 0) {
  const group = new THREE.Group();
  const metal = new THREE.MeshLambertMaterial({ color: 0x414947 });
  const glass = new THREE.MeshLambertMaterial({ color: 0x8fa3a2, transparent: true, opacity: 0.38 });
  const roof = new THREE.MeshLambertMaterial({ color: 0x555b58 });
  const bench = new THREE.MeshLambertMaterial({ color: 0x5b625d });
  const sign = new THREE.MeshLambertMaterial({ color: 0xe7e4d7 });

  function box(w, h, d, px, py, pz, material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(px, py, pz);
    group.add(mesh);
    return mesh;
  }

  // Shelter footprint: 4.2 m wide, 1.65 m deep, open toward the pavement.
  const halfW = 2.1;
  const backZ = -0.72;
  for (const px of [-halfW, halfW]) {
    box(0.09, 2.15, 0.09, px, 1.075, backZ, metal);
    box(0.07, 2.05, 0.07, px, 1.025, 0.72, metal);
  }
  box(4.2, 0.10, 0.09, 0, 2.12, backZ, metal);
  box(0.09, 2.05, 1.45, -halfW, 1.025, 0, metal);
  box(0.09, 2.05, 1.45, halfW, 1.025, 0, metal);
  box(4.35, 0.16, 1.85, 0, 2.22, 0, roof);

  // Rear and side glass panels, leaving the front mostly open.
  box(3.95, 1.55, 0.035, 0, 1.12, backZ + 0.05, glass);
  box(0.035, 1.55, 1.28, -halfW + 0.06, 1.12, 0, glass);
  box(0.035, 1.55, 1.28, halfW - 0.06, 1.12, 0, glass);

  // Plain metal bench with three simple seat slats.
  box(3.0, 0.09, 0.42, 0, 0.62, -0.28, bench);
  box(3.0, 0.08, 0.08, 0, 0.91, -0.49, bench);
  for (const px of [-1.25, 1.25]) {
    box(0.08, 0.58, 0.08, px, 0.34, -0.28, metal);
  }

  // Classic stop pole and a small rectangular timetable panel.
  box(0.075, 2.55, 0.075, 2.65, 1.275, 0.55, metal);
  box(0.55, 0.72, 0.07, 2.65, 2.02, 0.55, sign);
  box(0.39, 0.48, 0.025, 2.65, 2.02, 0.60, metal);

  group.position.set(x, 0, z);
  group.rotation.y = rotation;
  scene.add(group);

  const c = Math.abs(Math.cos(rotation));
  const s = Math.abs(Math.sin(rotation));
  const halfX = (4.5 * c + 1.9 * s) / 2;
  const halfZ = (1.9 * c + 4.5 * s) / 2;
  colliders.push({
    min: new THREE.Vector3(x - halfX, 0, z - halfZ),
    max: new THREE.Vector3(x + halfX, 2.4, z + halfZ)
  });
  return group;
}
