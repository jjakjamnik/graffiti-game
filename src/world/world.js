import * as THREE from 'three';
import { GAME_CONFIG } from '../config.js';
import { addGround, addRoad, addSidewalk, addGrassPatch } from './terrain.js';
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
  // A small crossroad layout: two main streets and four short side streets.
  addRoad(scene, 0, 0, 13, 150);
  addRoad(scene, 0, 0, 150, 13);
  addRoad(scene, -31, -24, 9, 58);
  addRoad(scene, 31, 24, 9, 58);
  addRoad(scene, -31, 24, 58, 9);
  addRoad(scene, 31, -24, 58, 9);

  addSidewalk(scene, -8.5, 0, 2.4, 150);
  addSidewalk(scene, 8.5, 0, 2.4, 150);
  addSidewalk(scene, 0, -8.5, 150, 2.4);
  addSidewalk(scene, 0, 8.5, 150, 2.4);

  addGrassPatch(scene, -27, 16, 25, 30);
  addGrassPatch(scene, 27, -16, 25, 30);
  addGrassPatch(scene, -28, -35, 30, 20);
  addGrassPatch(scene, 29, 35, 28, 20);

  addBlock01(scene, colliders, -25, -2, 60, 10, Math.PI / 2);
  addBlock01(scene, colliders, 25, 2, 60, 10, -Math.PI / 2);
  addBlock01(scene, colliders, -25, 43, 60, 10, Math.PI);
  addGaragePlaceholder(scene, colliders, 20, -34, 8, 6);
  addGaragePlaceholder(scene, colliders, 30, -34, 8, 6);

  return { colliders };
}
