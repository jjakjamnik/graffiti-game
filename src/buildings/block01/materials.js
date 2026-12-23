import * as THREE from 'three';
import pebbleUrl from '../../../blok_texture.jpeg';
import detailsUrl from '../../../klatka_details.jpeg';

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

// Crop individual parts from the single supplied texture atlas.
function atlasTexture(image, x, y, w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, x, y, w, h, 0, 0, w, h);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function detailMaterials() {
  const result = {};
  const image = new Image();
  image.src = detailsUrl;
  image.onload = () => {
    // Coordinates refer to the 1024 × 1024 atlas supplied in the repository.
    const crops = {
      door: [143, 56, 240, 430],
      intercom: [630, 88, 275, 380],
      mailbox: [61, 578, 190, 88],
      plaque: [564, 596, 195, 142],
      concrete: [39, 844, 130, 142]
    };
    for (const [name, rect] of Object.entries(crops)) {
      if (result[name]) result[name].map = atlasTexture(image, ...rect);
    }
  };
  return {
    door: new THREE.MeshLambertMaterial({ color: 0xffffff }),
    intercom: new THREE.MeshLambertMaterial({ color: 0xffffff }),
    mailbox: new THREE.MeshLambertMaterial({ color: 0xffffff }),
    plaque: new THREE.MeshLambertMaterial({ color: 0xffffff }),
    concrete: new THREE.MeshLambertMaterial({ color: 0xffffff }),
    _bind(target) { Object.assign(result, target); }
  };
}
const details = detailMaterials();

export function materials(color) {
  const map = texture();
  const mat = (c, extra = {}) => new THREE.MeshLambertMaterial({ color: c, ...extra });
  const facadeTint = new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.28);
  const result = {
    facade: mat(facadeTint, { map }),
    light: mat(0xd0d1cf, { map }),
    concrete: mat(0xaaa99e),
    dark: mat(0x777b78),
    base: mat(0x777a73),
    frame: mat(0xf0f0e9),
    glass: mat(0x536d78),
    glassDark: mat(0x263b43),
    metal: mat(0x454b49),
    door: details.door,
    intercom: details.intercom,
    mailbox: details.mailbox,
    plaque: details.plaque,
    detailConcrete: details.concrete,
    roof: mat(0x777b75),
    sill: mat(0x8e918c)
  };
  details._bind({door:result.door,intercom:result.intercom,mailbox:result.mailbox,plaque:result.plaque,concrete:result.detailConcrete});
  return result;
}
