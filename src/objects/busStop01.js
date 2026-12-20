import * as THREE from 'three';

// Simple late-1990s Polish metal-and-glass bus shelter.
export function addBusStop01(scene, colliders, x, z, rotation = 0) {
  const group = new THREE.Group();
  const metal = new THREE.MeshLambertMaterial({ color: 0xb51f27 });
  const glass = new THREE.MeshLambertMaterial({
    color: 0xd9f0ee, transparent: true, opacity: 0.22,
    side: THREE.DoubleSide
  });
  const roof = new THREE.MeshLambertMaterial({ color: 0xc52b32 });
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

  // Red-painted frame with brighter, clearer glass panels.
  // Rear and side glass panels, leaving the front mostly open.
  box(3.95, 1.55, 0.035, 0, 1.12, backZ + 0.05, glass);
  box(0.035, 1.55, 1.28, -halfW + 0.06, 1.12, 0, glass);
  box(0.035, 1.55, 1.28, halfW - 0.06, 1.12, 0, glass);

  // Red header plate with a clear bus symbol and destination-style lettering.
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 512;
  signCanvas.height = 160;
  const ctx = signCanvas.getContext('2d');
  ctx.fillStyle = '#f3f0e5';
  ctx.fillRect(0, 0, 512, 160);
  ctx.fillStyle = '#b51f27';
  ctx.fillRect(8, 8, 496, 144);
  ctx.fillStyle = '#fff8e9';
  ctx.fillRect(18, 18, 476, 124);
  ctx.fillStyle = '#b51f27';
  // Simple front-view bus pictogram.
  ctx.fillRect(38, 42, 112, 70);
  ctx.fillStyle = '#fff8e9';
  ctx.fillRect(48, 51, 92, 29);
  ctx.fillStyle = '#b51f27';
  ctx.fillRect(58, 88, 24, 15);
  ctx.fillRect(106, 88, 24, 15);
  ctx.fillStyle = '#252525';
  ctx.font = 'bold 48px Arial';
  ctx.fillText('AUTOBUSY', 170, 101);
  const signTexture = new THREE.CanvasTexture(signCanvas);
  signTexture.colorSpace = THREE.SRGBColorSpace;
  const headerSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.65, 0.52),
    new THREE.MeshBasicMaterial({ map: signTexture, side: THREE.DoubleSide })
  );
  headerSign.position.set(0, 2.22, 0.94);
  group.add(headerSign);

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
