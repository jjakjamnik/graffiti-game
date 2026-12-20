import * as THREE from 'three';
import skyUrl from '../../assets/textures/sky.svg';
import { GAME_CONFIG } from '../config.js';
import { addGround, addRoad, addGrassPatch, addParkingLane, addSidewalk, addCurb } from './terrain.js';
import { addBlock01 } from '../buildings/block01.js';
import { addBusStop01 } from '../objects/busStop01.js';
import { addKioskRuch01 } from '../objects/kioskRuch01.js';
import { addGaragePlaceholder } from './placeholders.js';
import { addShop01 } from '../objects/shop01.js';
import { addPlayground01 } from '../objects/playground01.js';

export function createWorld(scene) {
  const colliders = [];
  const size = GAME_CONFIG.world.size;

  const skyTexture = new THREE.TextureLoader().load(skyUrl);
  skyTexture.colorSpace = THREE.SRGBColorSpace;
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(240, 32, 20),
    new THREE.MeshBasicMaterial({ map: skyTexture, side: THREE.BackSide, fog: false })
  );
  sky.position.y = 5;
  scene.add(sky);

  const hemi = new THREE.HemisphereLight(0xe5eddf, 0x64645b, 2.0);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe4bd, 2.2);
  sun.position.set(-35, 65, 25);
  scene.add(sun);

  addGround(scene, size);
  addRoad(scene, 0, 0, 180, 13);
  addRoad(scene, 0, 0, 13, 180);

  // Three extra neighborhood streets: two outer north-south roads and one southern cross street.
  addRoad(scene, -85, 0, 8, 180);
  addRoad(scene, 85, 0, 8, 180);
  addRoad(scene, 0, -82, 180, 10);

  // Raised junction overlays prevent tiny gaps where road surfaces meet.
  addRoad(scene, 0, 0, 13, 13, 0.012);
  addRoad(scene, -85, 0, 8, 13, 0.012);
  addRoad(scene, 85, 0, 8, 13, 0.012);
  addRoad(scene, 0, -82, 13, 10, 0.012);
  addRoad(scene, -85, -82, 8, 10, 0.012);
  addRoad(scene, 85, -82, 8, 10, 0.012);

  for (const side of [-1, 1]) {
    addCurb(scene, 0, side * 6.65, 150, 0.30);
    addParkingLane(scene, 0, side * 9.15, 150, 4.70);
    addCurb(scene, 0, side * 11.65, 150, 0.30);
    addSidewalk(scene, 0, side * 13.15, 150, 2.40);

    addCurb(scene, side * 6.65, 0, 0.30, 150);
    addParkingLane(scene, side * 9.15, 0, 4.70, 150);
    addCurb(scene, side * 11.65, 0, 0.30, 150);
    addSidewalk(scene, side * 13.15, 0, 2.40, 150);
  }

  addPlayground01(scene, colliders, 0, 42);
  addGrassPatch(scene, 0, -42, 16, 12);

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

  addBusStop01(scene, colliders, -22, 13.15, Math.PI);
  addKioskRuch01(scene, colliders, 22, 15.0, Math.PI);

  [-48, -24, 0, 24, 48].forEach((sx, index) => {
    const colors = [0xb7a58a, 0x9caa9a, 0xb5b0a1, 0xa89b8c, 0xb9b39f];
    addShop01(scene, colliders, sx, -72, Math.PI, colors[index], ['SPOŻYWCZY', 'WARZYWA', 'MIĘSNY', 'PRASA', 'USŁUGI'][index]);
  });

  addGaragePlaceholder(scene, colliders, -13, 76, 8, 6);
  addGaragePlaceholder(scene, colliders, 0, 76, 8, 6);
  addGaragePlaceholder(scene, colliders, 13, 76, 8, 6);

  return { colliders };
}
