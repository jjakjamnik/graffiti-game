import * as THREE from 'three';
import { GAME_CONFIG } from '../config.js';
import {
  addGround, addRoad, addGrassPatch, addParkingLane, addCrosswalk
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

  // Two continuous asphalt streets form one clean intersection.
  addRoad(scene, 0, 0, 150, 13);
  addRoad(scene, 0, 0, 13, 150);

  // Parking strips remain beside the asphalt; curbs and sidewalks are removed.
  for (const side of [-1, 1]) {
    addParkingLane(scene, 0, side * 9.15, 150, 4.70);
    addParkingLane(scene, side * 9.15, 0, 4.70, 150);
  }

  // Worn zebra crossings on all four approaches to the intersection.
  addCrosswalk(scene, 'east-west', -10.5, 0);
  addCrosswalk(scene, 'east-west', 10.5, 0);
  addCrosswalk(scene, 'north-south', 0, -10.5);
  addCrosswalk(scene, 'north-south', 0, 10.5);

  // Small green courtyards fit in the gaps between the inner ends of the blocks.
  addGrassPatch(scene, 0, 42, 16, 12);
  addGrassPatch(scene, 0, -42, 16, 12);

  // Twelve blocks: three parallel rows on each side of the main street.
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
  addBusStop01(scene, colliders, -22, 13.15, Math.PI);

  // Two garages placed beyond the northern row, clear of the block footprints.
  addGaragePlaceholder(scene, colliders, -8, 76, 8, 6);
  addGaragePlaceholder(scene, colliders, 8, 76, 8, 6);

  return { colliders };
}
