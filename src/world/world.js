import * as THREE from 'three';
import { GAME_CONFIG } from '../config.js';
import {
  addGround, addRoad, addSidewalk, addGrassPatch,
  addParkingLane, addCurb
} from './terrain.js';
import { addBlock01 } from '../buildings/block01.js';
import { addBusStop01 } from '../objects/busStop01.js';
import { addGaragePlaceholder } from './placeholders.js';

export function createWorld(scene) {
  const colliders = [];
  const size = GAME_CONFIG.world.size;

  const hemi = new THREE.HemisphereLight(0xe5eddf, 0x64645b, 2.0);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe4bd, 2.2);
  sun.position.set(-35, 65, 25);
  scene.add(sun);

  addGround(scene, size);

  // Two crossing streets. Every street has its own curb, parking strip
  // and sidewalk; the strips are separate geometry, not painted over asphalt.
  addRoad(scene, 0, 0, 150, 13);
  addRoad(scene, 0, 0, 13, 150);

  // East-west street: road -> curb -> parking -> curb -> sidewalk.
  for (const side of [-1, 1]) {
    addCurb(scene, 0, side * 6.65, 150, 0.30);
    addParkingLane(scene, 0, side * 9.15, 150, 4.70);
    addCurb(scene, 0, side * 11.65, 150, 0.30);
    addSidewalk(scene, 0, side * 13.15, 150, 2.40);
  }

  // North-south street, arranged in the same order.
  for (const side of [-1, 1]) {
    addCurb(scene, side * 6.65, 0, 0.30, 150);
    addParkingLane(scene, side * 9.15, 0, 4.70, 150);
    addCurb(scene, side * 11.65, 0, 0.30, 150);
    addSidewalk(scene, side * 13.15, 0, 2.40, 150);
  }

  // Grass courtyards are kept outside the road/parking/sidewalk corridors.
  addGrassPatch(scene, -38, 42, 26, 22);
  addGrassPatch(scene, 38, 42, 26, 22);
  addGrassPatch(scene, -38, -42, 26, 22);
  addGrassPatch(scene, 38, -42, 26, 22);

  // Twelve blocks: three parallel rows on each side of the main street.
  // Each facade remains 60 m long; the rows sit progressively farther back.
  const greyFacades = [
    0x969a9a, 0xa1a4a2, 0x8e9293, 0xa8aaa7,
    0x999d9e, 0xb0b1ad, 0x929697, 0xa4a7a5,
    0x8b9091, 0x9da09e, 0xa9aba8, 0x95999a
  ];
  const blockSpots = [
    [-48, 24, Math.PI], [48, 24, Math.PI],
    [-48, 42, Math.PI], [48, 42, Math.PI],
    [-48, 60, Math.PI], [48, 60, Math.PI],
    [-48, -24, 0], [48, -24, 0],
    [-48, -42, 0], [48, -42, 0],
    [-48, -60, 0], [48, -60, 0]
  ];
  blockSpots.forEach(([bx, bz, rotation], index) => {
    addBlock01(scene, colliders, bx, bz, 60, 10, rotation, greyFacades[index]);
  });

  // One classic metal-and-glass bus shelter beside the main street.
  addBusStop01(scene, colliders, -22, 13.15, 0);

  // Two garages placed in the open space between the inner block ends.
  addGaragePlaceholder(scene, colliders, -8, -42, 8, 6);
  addGaragePlaceholder(scene, colliders, 8, -42, 8, 6);

  return { colliders };
}
