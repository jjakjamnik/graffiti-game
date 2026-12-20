import * as THREE from 'three';

function plane(scene, width, depth, color, x, z, y = 0.005, materialOptions = {}) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshLambertMaterial({ color, ...materialOptions })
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
  // One textured surface with a repeating grid of old concrete paving slabs.
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#b9b6aa';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#89877e';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, 125, 125);
  ctx.beginPath();
  ctx.moveTo(64, 0);
  ctx.lineTo(64, 128);
  ctx.moveTo(0, 64);
  ctx.lineTo(128, 64);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(Math.max(1, width / 1.2), Math.max(1, depth / 0.8));
  texture.colorSpace = THREE.SRGBColorSpace;

  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshLambertMaterial({ map: texture })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, 0.016, z);
  mesh.receiveShadow = false;
  scene.add(mesh);
  return mesh;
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

// Road markings are thin, slightly raised planes to avoid z-fighting.
export function addRoadMarkings(scene) {
  const paint = 0xe5e2d5;
  // Dashed center lines on both streets.
  for (let p = -70; p <= 70; p += 8) {
    if (Math.abs(p) < 14) continue; // keep the intersection clear
    plane(scene, 3.8, 0.13, paint, p, 0, 0.014);
    plane(scene, 0.13, 3.8, paint, 0, p, 0.014);
  }

  // Subtle solid edge lines, ending before the crossing streets.
  for (const side of [-1, 1]) {
    for (const segmentX of [-40.75, 40.75]) {
      plane(scene, 68.5, 0.09, 0xb9b8ae, segmentX, side * 5.85, 0.013);
    }
    for (const segmentZ of [-40.75, 40.75]) {
      plane(scene, 0.09, 68.5, 0xb9b8ae, side * 5.85, segmentZ, 0.013);
    }
  }

  // Zebra crossings on all four approaches to the central junction.
  for (const crossX of [-10, 10]) {
    for (let z = -5.4; z <= 5.4; z += 1.05) {
      plane(scene, 3.2, 0.58, paint, crossX, z, 0.017);
    }
  }
  for (const crossZ of [-10, 10]) {
    for (let x = -5.4; x <= 5.4; x += 1.05) {
      plane(scene, 0.58, 3.2, paint, x, crossZ, 0.017);
    }
  }

  // Parking-space separators in the side parking strips.
  for (let p = -70; p <= 70; p += 6) {
    if (Math.abs(p) < 14) continue;
    for (const side of [-1, 1]) {
      plane(scene, 0.07, 4.15, 0xd0cec2, p, side * 9.15, 0.014);
      plane(scene, 4.15, 0.07, 0xd0cec2, side * 9.15, p, 0.014);
    }
  }
}
