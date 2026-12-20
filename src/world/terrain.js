import * as THREE from 'three';

function plane(scene, width, depth, material, x, z, y = 0.005) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    material
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.receiveShadow = false;
  scene.add(mesh);
  return mesh;
}

function makeAsphaltTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#414746';
  ctx.fillRect(0, 0, 128, 128);

  // Fine, muted aggregate and worn patches typical of older asphalt.
  for (let i = 0; i < 520; i++) {
    const x = (i * 47 + 13) % 128;
    const y = (i * 83 + 29) % 128;
    const shade = i % 3 === 0 ? '#555b58' : (i % 3 === 1 ? '#363c3a' : '#4b514e');
    ctx.fillStyle = shade;
    ctx.globalAlpha = 0.22;
    ctx.fillRect(x, y, i % 5 === 0 ? 2 : 1, 1);
  }
  ctx.globalAlpha = 1;

  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = '#303634';
    ctx.globalAlpha = 0.10;
    ctx.fillRect((i * 37) % 128, (i * 19) % 128, 18, 5);
  }
  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.repeat.set( Math.max(1, 150 / 8), Math.max(1, 13 / 8) );
  return texture;
}

const asphaltTexture = makeAsphaltTexture();

export function addGround(scene, size) {
  plane(scene, size, size, new THREE.MeshLambertMaterial({ color: 0x82916e }), 0, 0, -0.02);
}

export function addRoad(scene, x, z, width, depth) {
  const texture = asphaltTexture.clone();
  texture.repeat.set(Math.max(1, width / 8), Math.max(1, depth / 8));
  texture.needsUpdate = true;
  return plane(
    scene,
    width,
    depth,
    new THREE.MeshLambertMaterial({ map: texture }),
    x,
    z,
    0.005
  );
}

export function addParkingLane(scene, x, z, width, depth) {
  plane(scene, width, depth, new THREE.MeshLambertMaterial({ color: 0x777b78 }), x, z, 0.009);
}

export function addCrosswalk(scene, axis, x, z) {
  const paint = new THREE.MeshLambertMaterial({
    color: 0xd7d5c9,
    transparent: true,
    opacity: 0.88
  });
  const count = 9;
  const stripe = 0.58;
  const span = 10.4;
  const gap = 0.48;

  for (let i = 0; i < count; i++) {
    const offset = (i - (count - 1) / 2) * (stripe + gap);
    const width = axis === 'east-west' ? stripe : span;
    const depth = axis === 'east-west' ? span : stripe;
    plane(scene, width, depth, paint, x + (axis === 'east-west' ? offset : 0), z + (axis === 'north-south' ? offset : 0), 0.018);
  }
}

export function addGrassPatch(scene, x, z, width, depth) {
  plane(scene, width, depth, new THREE.MeshLambertMaterial({ color: 0x71875d }), x, z, 0.002);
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
