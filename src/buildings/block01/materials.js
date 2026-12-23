import * as THREE from 'three';
import pebbleUrl from '../../../blok_texture.jpeg';

let pebble;
function texture() {
  if (pebble) return pebble;
  pebble = new THREE.TextureLoader().load(pebbleUrl);
  pebble.colorSpace = THREE.SRGBColorSpace;
  pebble.wrapS = pebble.wrapT = THREE.RepeatWrapping;
  // Approx. two-metre texture tiles on the large block facade.
  pebble.repeat.set(30, 7);
  pebble.anisotropy = 4;
  return pebble;
}

export function materials(color) {
  const map = texture();
  const mat = (c, extra = {}) => new THREE.MeshLambertMaterial({ color: c, ...extra });
  // Lift the facade tint slightly so the pebble-dash reads as faded light grey.
  const facadeTint = new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.28);
  return {
    facade: mat(facadeTint, { map }),
    light: mat(0xd0d1cf, { map }),
    concrete: mat(0xaaa99e),
    dark: mat(0x777b78),
    base: mat(0x777a73),
    frame: mat(0xf0f0e9),
    glass: mat(0x536d78),
    glassDark: mat(0x263b43),
    metal: mat(0x454b49),
    door: mat(0x343b39),
    roof: mat(0x777b75),
    sill: mat(0x8e918c)
  };
}
