import * as THREE from 'three';
import pebbleUrl from '../../../blok_texture.jpeg';
import detailsUrl from '../../../klatka_details.jpeg';
import sidewalkUrl from '../../../chodnik_texture.jpeg';
import windowUrl from '../../../okno_blok_texture.png';

let pebble;
function texture() {
  if (pebble) return pebble;
  pebble = new THREE.TextureLoader().load(pebbleUrl);
  pebble.colorSpace = THREE.SRGBColorSpace;
  pebble.wrapS = pebble.wrapT = THREE.RepeatWrapping;
  pebble.repeat.set(30, 7);
  pebble.anisotropy = 4;
  return pebble;
}

let windowMat;
function windowMaterial() {
  if (windowMat) return windowMat;
  windowMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    alphaTest: 0.04,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const image = new Image();
  image.onload = () => {
    // Crop the transparent border so the complete window fills its facade opening.
    const canvas = document.createElement('canvas');
    canvas.width = 414;
    canvas.height = 338;
    const context = canvas.getContext('2d');
    context.drawImage(image, 49, 87, 414, 339, 0, 0, 414, 338);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    windowMat.map = map;
    windowMat.needsUpdate = true;
  };
  image.src = windowUrl;
  return windowMat;
}

const detailMaps = {
  door: [142, 55, 243, 434],
  intercom: [628, 86, 280, 385],
  mailbox: [61, 578, 194, 94],
  plaque: [563, 596, 196, 142],
  concrete: [39, 844, 135, 142]
};

function makeDetailMaterial(name) {
  const material = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const image = new Image();
  image.onload = () => {
    const [x, y, w, h] = detailMaps[name];
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const context = canvas.getContext('2d');
    context.drawImage(image, x, y, w, h, 0, 0, w, h);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    material.map = map;
    material.needsUpdate = true;
  };
  image.src = detailsUrl;
  return material;
}

export function materials(color) {
  const map = texture();
  const mat = (c, extra = {}) => new THREE.MeshLambertMaterial({ color: c, ...extra });
  const facadeTint = new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.28);
  const sidewalkMap = new THREE.TextureLoader().load(sidewalkUrl);
  sidewalkMap.colorSpace = THREE.SRGBColorSpace;
  sidewalkMap.wrapS = sidewalkMap.wrapT = THREE.RepeatWrapping;
  sidewalkMap.repeat.set(2, 2);
  sidewalkMap.anisotropy = 4;
  return {
    facade: mat(facadeTint, { map }),
    light: mat(0xd0d1cf, { map }),
    concrete: mat(0xaaa99e),
    dark: mat(0x777b78),
    base: mat(0x777a73),
    frame: mat(0xf0f0e9),
    window: windowMaterial(),
    glass: mat(0x536d78),
    glassDark: mat(0x263b43),
    metal: mat(0x454b49),
    door: makeDetailMaterial('door'),
    intercom: makeDetailMaterial('intercom'),
    mailbox: makeDetailMaterial('mailbox'),
    plaque: makeDetailMaterial('plaque'),
    detailConcrete: makeDetailMaterial('concrete'),
    roof: mat(0x777b75),
    sill: mat(0x8e918c),
    sidewalk: mat(0xffffff, { map: sidewalkMap })
  };
}
