import * as THREE from 'three';

// Shared, lightweight pebble-dash colour texture. Geometry is never changed.
let pebbleDashTexture;

function getPebbleDashTexture() {
  if (pebbleDashTexture) return pebbleDashTexture;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#bfc0bb';
    ctx.fillRect(0, 0, 256, 256);

    // Fine, low-contrast aggregate grains.
    let seed = 24681357;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 2600; i++) {
      const v = Math.floor(105 + random() * 105);
      const alpha = 0.18 + random() * 0.38;
      ctx.fillStyle = `rgba(${v},${v},${Math.max(0, v - 3)},${alpha})`;
      const radius = 0.35 + random() * 1.15;
      ctx.beginPath();
      ctx.ellipse(random() * 256, random() * 256, radius * 1.4, radius, random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(5, 2);
    texture.anisotropy = 4;
    pebbleDashTexture = texture;
    return pebbleDashTexture;
  } catch (error) {
    console.warn('Pebble-dash texture unavailable; using plain facade material.', error);
    return null;
  }
}

// Reusable low-poly model: Polish five-storey prefabricated residential block.
// Local front facade faces +Z; rotation lets each instance face its street.
export function addBlock01(scene, colliders, x, z, width = 15, depth = 10, rotation = 0, facadeColor = 0x9b9d9b) {
  const group = new THREE.Group();
  const floorHeight = 2.8;
  const floors = 5; // ground floor + four residential floors
  const height = floorHeight * floors;

  const pebbleMap = getPebbleDashTexture();
  const materials = {
    facade: new THREE.MeshLambertMaterial({ color: facadeColor, ...(pebbleMap ? { map: pebbleMap } : {}) }),
    facadeAlt: new THREE.MeshLambertMaterial({ color: 0xb3b5b2, ...(pebbleMap ? { map: pebbleMap } : {}) }),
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

  function windowUnit(px, py, pz, w = 1.35, h = 1.55, outward = 1) {
    // Place glazing and trim on the outside face, including the rear facade.
    box(group, w, h, 0.12, px, py, pz, materials.frame);
    box(group, w - 0.16, h - 0.16, 0.055, px, py, pz + outward * 0.075, materials.glass);
    box(group, 0.055, h - 0.16, 0.035, px, py, pz + outward * 0.11, materials.frame);
    box(group, w - 0.16, 0.055, 0.035, px, py, pz + outward * 0.11, materials.frame);
  }

  function balconyDoor(px, py, pz, w = 1.35, h = 2.15) {
    // Tall glazed balcony exit instead of an ordinary window.
    box(group, w, h, 0.12, px, py - 0.20, pz, materials.frame);
    box(group, w - 0.16, h - 0.16, 0.055, px, py - 0.20, pz + 0.075, materials.glass);
    box(group, 0.06, h - 0.16, 0.035, px, py - 0.20, pz + 0.11, materials.frame);
    box(group, w - 0.16, 0.055, 0.035, px, py - 0.20 + h / 2 - 0.08, pz + 0.11, materials.frame);
    box(group, 0.045, 0.12, 0.045, px + 0.43, py - 0.22, pz + 0.14, materials.metal);
  }

  // Main prefabricated concrete body and darker ground-floor plinth.
  box(group, width, height - 0.35, depth, 0, height / 2 + 0.18, 0, materials.facade);
  box(group, width + 0.12, 0.55, depth + 0.12, 0, 0.28, 0, materials.base);

  // Visible slab lines and subtle vertical panel joints on the front.
  for (let floor = 1; floor < floors; floor++) {
    const y = floor * floorHeight;
    box(group, width + 0.12, 0.12, depth + 0.16, 0, y, 0, materials.concrete);
  }
  // Three full-height vertical expansion/panel joints along each long facade.
  // These are subtle concrete relief lines, not metal strips.
  for (const sideZ of [-1, 1]) {
    for (const seamX of [-15, 0, 15]) {
      box(group, 0.085, height - 0.65, 0.045, seamX, height / 2, sideZ * (depth / 2 + 0.055), materials.concrete);
    }
  }

  // Repeat the original 15 m facade module four times along the block.
  for (const moduleCenter of [-22.5, -7.5, 7.5, 22.5]) {
    for (const seamOffset of [-6.9, -3.45, 0, 3.45, 6.9]) {
      box(group, 0.045, height - 0.7, 0.035, moduleCenter + seamOffset, height / 2, depth / 2 + 0.045, materials.facadeAlt);
    }
  }

  // Residential windows on the four upper floors. The ground floor
  // is reserved for four separate stairwell entrances.
  const moduleCenters = [-22.5, -7.5, 7.5, 22.5];
  const windowOffsets = [-5.25, -1.75, 1.75, 5.25];
  for (let floor = 1; floor < floors; floor++) {
    const y = floor * floorHeight + 1.55;
    for (const center of moduleCenters) {
      for (const offset of windowOffsets) {
        const px = center + offset;
        if (offset === -5.25 || offset === 5.25) {
          balconyDoor(px, y, depth / 2 + 0.07);
        } else {
          windowUnit(px, y, depth / 2 + 0.07);
        }
        // The opposite long facade has ordinary windows only, no balconies.
        windowUnit(px, y, -depth / 2 - 0.07, 1.35, 1.55, -1);
      }
    }
  }

  // Two modest concrete balconies on each of the four residential floors.
  // Their walking surface is level with the bottom edge of the balcony doors.
  for (let floor = 1; floor < floors; floor++) {
    const y = floor * floorHeight + 0.185;
    for (const center of moduleCenters) for (const offset of [-5.25, 5.25]) {
      const bx = center + offset;
      const front = depth / 2 + 0.72;
      box(group, 2.45, 0.18, 1.55, bx, y, front, materials.concrete);
      box(group, 2.45, 0.09, 0.08, bx, y + 0.08, front + 0.73, materials.darkConcrete);
      // Enclosed balcony railing: both sides and the outer front edge.
      for (const side of [-1, 1]) {
        const railX = bx + side * 1.15;
        box(group, 0.07, 0.07, 1.48, railX, y + 1.14, front, materials.metal);
        for (let post = 0; post <= 3; post++) {
          const railZ = front - 0.68 + post * 0.45;
          box(group, 0.055, 1.08, 0.055, railX, y + 0.59, railZ, materials.metal);
        }
      }
      const outerEdge = front + 0.73;
      box(group, 2.38, 0.07, 0.07, bx, y + 1.14, outerEdge, materials.metal);
      for (let post = -2; post <= 2; post++) {
        box(group, 0.055, 1.08, 0.055, bx + post * 0.47, y + 0.59, outerEdge, materials.metal);
      }
    }
  }

  // Four distinct stairwell entrances along the front facade.
  const entranceZ = depth / 2 + 0.13;
  const entranceXs = [-22.5, -7.5, 7.5, 22.5];
  for (const ex of entranceXs) {
    box(group, 1.65, 2.35, 0.18, ex, 1.42, entranceZ, materials.frame);
    box(group, 1.30, 2.12, 0.07, ex, 1.35, entranceZ + 0.12, materials.door);
    box(group, 0.43, 1.82, 0.045, ex - 0.34, 1.42, entranceZ + 0.17, materials.glassDark);
    box(group, 0.045, 1.82, 0.04, ex - 0.34, 1.42, entranceZ + 0.2, materials.frame);
    box(group, 0.07, 0.07, 0.08, ex + 0.43, 1.35, entranceZ + 0.2, materials.concrete);
    box(group, 2.0, 0.16, 1.05, ex, 2.62, entranceZ + 0.45, materials.darkConcrete);
    box(group, 1.9, 0.16, 0.7, ex, 0.12, entranceZ + 0.35, materials.concrete);
  }

  // Two broad concrete lattice panels cast into each short side wall.
  // Their ribs are concrete, not metal, recalling prefabricated 1990s details.
  for (const side of [-1, 1]) {
    const sideX = side * (width / 2 + 0.065);
    for (const panelZ of [-2.55, 2.55]) {
      const panelY = 3.95;
      const panelW = 1.75;
      const panelH = 1.05;
      box(group, 0.10, panelH, panelW, sideX, panelY, panelZ, materials.darkConcrete);
      for (let row = 0; row <= 3; row++) {
        const yy = panelY - panelH / 2 + row * (panelH / 3);
        box(group, 0.16, 0.12, panelW, sideX + side * 0.035, yy, panelZ, materials.concrete);
      }
      for (let col = 0; col <= 5; col++) {
        const zz = panelZ - panelW / 2 + col * (panelW / 5);
        box(group, 0.16, panelH, 0.12, sideX + side * 0.035, panelY, zz, materials.concrete);
      }
    }
  }

  // Flat roof with a low parapet and a few ventilation housings.
  box(group, width + 0.35, 0.22, depth + 0.35, 0, height + 0.04, 0, materials.roof);
  box(group, width + 0.2, 0.55, 0.22, 0, height + 0.36, depth / 2 - 0.08, materials.concrete);
  box(group, width + 0.2, 0.55, 0.22, 0, height + 0.36, -depth / 2 + 0.08, materials.concrete);
  box(group, 0.22, 0.55, depth, -width / 2 + 0.08, height + 0.36, 0, materials.concrete);
  box(group, 0.22, 0.55, depth, width / 2 - 0.08, height + 0.36, 0, materials.concrete);
  for (const [vx, vz] of [-22.5, -7.5, 7.5, 22.5].map((cx, i) => [cx, -2.7 + (i % 2) * 0.5])) {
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