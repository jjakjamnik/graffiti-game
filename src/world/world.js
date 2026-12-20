import * as THREE from 'three';
import { GAME_CONFIG } from '../config.js';
import {
  addGround, addRoad, addSidewalk, addGrassPatch,
  addParkingLane, addCurb
} from './terrain.js';
import { addBlock01 } from '../buildings/block01.js';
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

  // Four blocks arranged in two rows, their 60 m long facades parallel
  // to the east-west street. Front entrances face the street.
  addBlock01(scene, colliders, -36, 24, 60, 10, Math.PI);
  addBlock01(scene, colliders, 36, 24, 60, 10, Math.PI);
  addBlock01(scene, colliders, -36, -24, 60, 10, 0);
  addBlock01(scene, colliders, 36, -24, 60, 10, 0);

  addGaragePlaceholder(scene, colliders, 20, -38, 8, 6);
  addGaragePlaceholder(scene, colliders, 30, -38, 8, 6);

  return { colliders };
}
