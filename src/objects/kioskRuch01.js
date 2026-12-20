import * as THREE from 'three';

// Small late-1990s Polish RUCH kiosk with a glazed sales counter.
export function addKioskRuch01(scene, colliders, x, z, rotation = 0) {
  const group = new THREE.Group();
  const cream = new THREE.MeshLambertMaterial({ color: 0xd8d2bd });
  const green = new THREE.MeshLambertMaterial({ color: 0x075b3b });
  const yellow = new THREE.MeshLambertMaterial({ color: 0xe9c52a });
  
  const dark = new THREE.MeshLambertMaterial({ color: 0x514b40 });
  const glass = new THREE.MeshLambertMaterial({
    color: 0xc9e0dc, transparent: true, opacity: 0.38, side: THREE.DoubleSide
  });

  function box(w, h, d, px, py, pz, material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(px, py, pz);
    group.add(mesh);
    return mesh;
  }

  // Compact 3.4 x 2.6 m kiosk body, with a low concrete plinth.
  box(3.55, 0.18, 2.75, 0, 0.09, 0, dark);
  box(3.35, 2.35, 2.55, 0, 1.34, 0, cream);
  box(3.65, 0.18, 2.85, 0, 2.58, 0, green);
  // Traditional RUCH green lower panels and yellow trim.
  box(3.38, 0.88, 0.055, 0, 0.67, 1.285, green);
  box(3.38, 0.88, 0.055, 0, 0.67, -1.285, green);
  box(0.055, 0.88, 2.50, -1.68, 0.67, 0, green);
  box(0.055, 0.88, 2.50, 1.68, 0.67, 0, green);
  box(3.62, 0.12, 2.82, 0, 2.43, 0, yellow);

  // Front service window and lower counter.
  box(2.35, 0.95, 0.045, 0, 1.72, 1.29, glass);
  box(2.55, 0.12, 0.24, 0, 1.18, 1.38, yellow);
  box(2.55, 0.10, 0.08, 0, 2.23, 1.34, yellow);
  for (const px of [-1.22, 1.22]) {
    box(0.10, 1.08, 0.08, px, 1.70, 1.34, yellow);
  }

  // Side windows.
  box(0.045, 1.05, 1.35, -1.68, 1.68, -0.05, glass);
  box(0.045, 1.05, 1.35, 1.68, 1.68, -0.05, glass);

  // Visible shelf silhouettes and colorful newspaper/magazine blocks behind glass.
  const goods = [0xc6a45e, 0x8b9b75, 0xb45b50, 0x55758b, 0xd0c2a0];
  box(2.05, 0.06, 0.12, 0, 1.48, 1.02, dark);
  for (let i = 0; i < goods.length; i++) {
    const item = new THREE.Mesh(
      new THREE.BoxGeometry(0.30, 0.34, 0.08),
      new THREE.MeshLambertMaterial({ color: goods[i] })
    );
    item.position.set(-0.82 + i * 0.41, 1.73, 1.06);
    group.add(item);
  }

  // Flat projecting roof and iconic RUCH fascia sign.
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 512;
  signCanvas.height = 128;
  const ctx = signCanvas.getContext('2d');
  ctx.fillStyle = '#075b3b';
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = '#f2cf32';
  ctx.beginPath();
  ctx.ellipse(145, 64, 46, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#075b3b';
  for (let i = 0; i < 5; i++) ctx.fillRect(105, 39 + i * 12, 80, 5);
  ctx.fillStyle = '#f2cf32';
  ctx.font = 'bold 88px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('RUCH', 340, 66);
  const signTexture = new THREE.CanvasTexture(signCanvas);
  signTexture.colorSpace = THREE.SRGBColorSpace;
  const fascia = new THREE.Mesh(
    new THREE.PlaneGeometry(2.25, 0.56),
    new THREE.MeshBasicMaterial({ map: signTexture, side: THREE.DoubleSide })
  );
  fascia.position.set(0, 2.57, 1.445);
  group.add(fascia);

  // A narrow rear service door.
  box(0.78, 1.9, 0.06, 0, 1.12, -1.29, green);

  group.position.set(x, 0, z);
  group.rotation.y = rotation;
  scene.add(group);

  const c = Math.abs(Math.cos(rotation));
  const s = Math.abs(Math.sin(rotation));
  const halfX = (3.8 * c + 3.0 * s) / 2;
  const halfZ = (3.0 * c + 3.8 * s) / 2;
  colliders.push({
    min: new THREE.Vector3(x - halfX, 0, z - halfZ),
    max: new THREE.Vector3(x + halfX, 2.8, z + halfZ)
  });
  return group;
}
