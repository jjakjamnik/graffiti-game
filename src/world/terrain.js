import * as THREE from 'three';
import asphaltUrl from '../../road_texture.jpeg';
import sidewalkUrl from '../../chodnik_texture.jpeg';
import grassUrl from '../../grass_texture.jpeg';
import skyUrl from '../../sky_texture.jpeg';

const loader = new THREE.TextureLoader();
function loadTiled(url, repeatX = 1, repeatY = 1) {
  const texture = loader.load(url);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
const asphaltTexture = loadTiled(asphaltUrl, 1, 1);
const sidewalkTexture = loadTiled(sidewalkUrl, 1, 1);
const grassTexture = loadTiled(grassUrl, 1, 1);

// Equirectangular panorama used as the game's sky background.
export function setSky(scene) {
  const sky = loader.load(skyUrl);
  sky.mapping = THREE.EquirectangularReflectionMapping;
  sky.colorSpace = THREE.SRGBColorSpace;
  scene.background = sky;
}

function plane(scene, width, depth, material, x, z, y = 0.005) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  scene.add(mesh);
  return mesh;
}

export function addGround(scene, size) {
  const texture = grassTexture.clone();
  texture.repeat.set(size / 9, size / 9);
  texture.needsUpdate = true;
  return plane(scene, size, size, new THREE.MeshLambertMaterial({ map: texture }), 0, 0, -0.02);
}

export function addRoad(scene, x, z, width, depth, y = 0.005) {
  const texture = asphaltTexture.clone();
  texture.repeat.set(Math.max(1, width / 8), Math.max(1, depth / 8));
  texture.needsUpdate = true;
  return plane(scene, width, depth, new THREE.MeshLambertMaterial({ map: texture, color: 0x777777 }), x, z, y);
}

export function addSidewalk(scene, x, z, width, depth) {
  const texture = sidewalkTexture.clone();
  texture.repeat.set(Math.max(1, width / 4), Math.max(1, depth / 2));
  texture.needsUpdate = true;
  return plane(scene, width, depth, new THREE.MeshLambertMaterial({ map: texture }), x, z, 0.016);
}

export function addParkingLane(scene, x, z, width, depth) {
  const texture = sidewalkTexture.clone();
  texture.repeat.set(Math.max(1, width / 4), Math.max(1, depth / 2));
  texture.needsUpdate = true;
  return plane(scene, width, depth, new THREE.MeshLambertMaterial({ map: texture }), x, z, 0.009);
}

export function addGrassPatch(scene, x, z, width, depth) {
  const texture = grassTexture.clone();
  texture.repeat.set(Math.max(1, width / 4), Math.max(1, depth / 4));
  texture.needsUpdate = true;
  return plane(scene, width, depth, new THREE.MeshLambertMaterial({ map: texture }), x, z, 0.002);
}

export function addCurb(scene, x, z, width, depth) {
  const curb = new THREE.Mesh(new THREE.BoxGeometry(width, 0.16, depth), new THREE.MeshLambertMaterial({ color: 0xaaa99e }));
  curb.position.set(x, 0.08, z);
  scene.add(curb);
  return curb;
}


// Draw editor surface cells in four instanced batches instead of hundreds of meshes.
export function addSurfaceTiles(scene, items, grid = 4) {
  const surfaceDefs = {
    grass: { texture: grassTexture, y: 0.001 },
    dirt: { color: 0x9b8568, y: 0.003 },
    asphalt: { texture: asphaltTexture, y: 0.006 },
    sidewalk: { texture: sidewalkTexture, y: 0.016 }
  };
  const helper = new THREE.Object3D();
  const geometry = new THREE.PlaneGeometry(grid, grid);
  for (const [type, def] of Object.entries(surfaceDefs)) {
    const cells = items.filter(item => item.type === type);
    if (!cells.length) continue;
    let material;
    if (def.texture) {
      const texture = def.texture.clone();
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(1, 1);
      texture.needsUpdate = true;
      material = new THREE.MeshLambertMaterial({ map: texture, color: type === 'asphalt' ? 0x777777 : 0xffffff });
    } else {
      material = new THREE.MeshLambertMaterial({ color: def.color });
    }
    const batch = new THREE.InstancedMesh(geometry, material, cells.length);
    batch.name = 'editor-surface-' + type;
    batch.receiveShadow = true;
    batch.castShadow = false;
    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      helper.position.set(cell.x + grid / 2, def.y, cell.z + grid / 2);
      helper.rotation.set(-Math.PI / 2, 0, 0);
      helper.scale.set(1, 1, 1);
      helper.updateMatrix();
      batch.setMatrixAt(i, helper.matrix);
    }
    batch.instanceMatrix.needsUpdate = true;
    batch.computeBoundingSphere();
    scene.add(batch);
  }
}
