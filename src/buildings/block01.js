import * as THREE from 'three';

// Reusable low-poly model: Polish five-storey prefabricated residential block.
// Local front facade faces +Z; rotation lets each instance face its street.
export function addBlock01(scene, colliders, x, z, width = 15, depth = 10, rotation = 0) {
  const group = new THREE.Group();
  const floorHeight = 2.8;
  const floors = 5; // ground floor + four residential floors
  const height = floorHeight * floors;

  const materials = {
    facade: new THREE.MeshLambertMaterial({ color: 0xb9b09e }),
    facadeAlt: new THREE.MeshLambertMaterial({ color: 0xc6bdab }),
    base: new THREE.MeshLambertMaterial({ color: 0x777a73 }),
    concrete: new THREE.MeshLambertMaterial({ color: 0xaaa99e }),
    darkConcrete: new THREE.MeshLambertMaterial({ color: 0x777b78 }),
    frame: new THREE.MeshLambertMaterial({ color: 0xd7d1bd }),
    glass: new THREE.MeshLambertMaterial({ color: 0x536d78 }),
    glassDark: new THREE.MeshLambertMaterial({ color: 0x354c56 }),
    metal: new THREE.MeshLambertMaterial({ color: 0x454b49 }),
    door: new THREE.MeshLambertMaterial({ color: 0x4b514c }),
    roof: new THREE.MeshLambertMaterial({ color: 0x777b75 })
  };

  function box(parent, w, h, d, px, py, pz, material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(px, py, pz);
    parent.add(mesh);
    return mesh;
  }

  function windowUnit(px, py, pz, w = 1.35, h = 1.55) {
    box(group, w, h, 0.12, px, py, pz, materials.frame);
    box(group, w - 0.16, h - 0.16, 0.055, px, py, pz + 0.075, materials.glass);
    box(group, 0.055, h - 0.16, 0.035, px, py, pz + 0.11, materials.frame);
    box(group, w - 0.16, 0.055, 0.035, px, py, pz + 0.11, materials.frame);
  }

  // Main prefabricated concrete body and darker ground-floor plinth.
  box(group, width, height - 0.35, depth, 0, height / 2 + 0.18, 0, materials.facade);
  box(group, width + 0.12, 0.55, depth + 0.12, 0, 0.28, 0, materials.base);

  // Visible slab lines and subtle vertical panel joints on the front.
  for (let floor = 1; floor < floors; floor++) {
    const y = floor * floorHeight;
    box(group, width + 0.12, 0.12, depth + 0.16, 0, y, 0, materials.concrete);
  }
  for (const seamX of [-6.9, -3.45, 0, 3.45, 6.9]) {
    box(group, 0.045, height - 0.7, 0.035, seamX, height / 2, depth / 2 + 0.045, materials.facadeAlt);
  }

  // Four rows of upper-floor windows plus a ground-floor row.
  const windowXs = [-5.25, -1.75, 1.75, 5.25];
  for (let floor = 0; floor < floors; floor++) {
    const y = floor * floorHeight + 1.55;
    for (const wx of windowXs) windowUnit(wx, y, depth / 2 + 0.07);
  }

  // Two modest concrete balconies on each of the four residential floors.
  for (let floor = 1; floor < floors; floor++) {
    const y = floor * floorHeight + 0.78;
    for (const bx of [-5.25, 5.25]) {
      const front = depth / 2 + 0.72;
      box(group, 2.45, 0.18, 1.55, bx, y, front, materials.concrete);
      box(group, 2.45, 0.09, 0.08, bx, y + 0.08, front + 0.73, materials.darkConcrete);
      // Metal balcony rail: top rail and five slim vertical bars.
      box(group, 2.38, 0.07, 0.07, bx, y + 1.0, front + 0.73, materials.metal);
      for (let post = -2; post <= 2; post++) {
        box(group, 0.055, 0.92, 0.055, bx + post * 0.47, y + 0.54, front + 0.73, materials.metal);
      }
      box(group, 0.07, 0.95, 0.07, bx - 1.15, y + 0.52, front + 0.73, materials.metal);
      box(group, 0.07, 0.95, 0.07, bx + 1.15, y + 0.52, front + 0.73, materials.metal);
    }
  }

  // Simple recessed-looking entrance, dark door, side glazing and canopy.
  const entranceZ = depth / 2 + 0.13;
  box(group, 1.8, 2.35, 0.18, 0, 1.42, entranceZ, materials.frame);
  box(group, 1.42, 2.12, 0.07, 0, 1.35, entranceZ + 0.12, materials.door);
  box(group, 0.52, 1.82, 0.045, -0.39, 1.42, entranceZ + 0.17, materials.glassDark);
  box(group, 0.045, 1.82, 0.04, -0.39, 1.42, entranceZ + 0.2, materials.frame);
  box(group, 0.07, 0.07, 0.08, 0.48, 1.35, entranceZ + 0.2, materials.concrete);
  box(group, 2.4, 0.16, 1.05, 0, 2.62, entranceZ + 0.45, materials.darkConcrete);
  box(group, 2.2, 0.16, 0.7, 0, 0.12, entranceZ + 0.35, materials.concrete);

  // Flat roof with a low parapet and a few ventilation housings.
  box(group, width + 0.35, 0.22, depth + 0.35, 0, height + 0.04, 0, materials.roof);
  box(group, width + 0.2, 0.55, 0.22, 0, height + 0.36, depth / 2 - 0.08, materials.concrete);
  box(group, width + 0.2, 0.55, 0.22, 0, height + 0.36, -depth / 2 + 0.08, materials.concrete);
  box(group, 0.22, 0.55, depth, -width / 2 + 0.08, height + 0.36, 0, materials.concrete);
  box(group, 0.22, 0.55, depth, width / 2 - 0.08, height + 0.36, 0, materials.concrete);
  for (const [vx, vz] of [[-4.8, -2.7], [4.5, -2.4], [0, -3.1]]) {
    box(group, 0.85, 0.85, 0.85, vx, height + 0.55, vz, materials.roof);
    box(group, 0.95, 0.12, 0.95, vx, height + 1.02, vz, materials.darkConcrete);
  }

  group.position.set(x, 0, z);
  group.rotation.y = rotation;
  scene.add(group);

  // Axis-aligned collision bounds account for quarter-turn rotations.
  const c = Math.abs(Math.cos(rotation));
  const s = Math.abs(Math.sin(rotation));
  const halfX = (width * c + depth * s) / 2 + 0.18;
  const halfZ = (depth * c + width * s) / 2 + 0.18;
  colliders.push({
    min: new THREE.Vector3(x - halfX, 0, z - halfZ),
    max: new THREE.Vector3(x + halfX, height + 1.2, z + halfZ)
  });

  return group;
}
