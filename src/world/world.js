import * as THREE from 'three';
import { GAME_CONFIG } from '../config.js';
import {
  addGround, addRoad, addSidewalk, addGrassPatch,
  addParkingLane, addCurb, addRoadMarkings
} from './terrain.js';
import { addBlock01 } from '../buildings/block01.js';
import { addBusStop01 } from '../objects/busStop01.js';
import { addRuchKiosk, addNeighborhoodShop, addSupermarket, addRailwayStation, addRailwayTracks, addSmallBridge, addForestPatch } from '../objects/districtExtras.js';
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

  // Sidewalk/parking/curb strips are split into four arms.
  // This leaves the middle junction open: no curb or pavement crosses the asphalt.
  const armCenter = 40.75;
  const armLength = 68.5;
  for (const side of [-1, 1]) {
    for (const armX of [-armCenter, armCenter]) {
      addCurb(scene, armX, side * 6.65, armLength, 0.30);
      addParkingLane(scene, armX, side * 9.15, armLength, 4.70);
      addCurb(scene, armX, side * 11.65, armLength, 0.30);
      addSidewalk(scene, armX, side * 13.15, armLength, 2.40);
    }
    for (const armZ of [-armCenter, armCenter]) {
      addCurb(scene, side * 6.65, armZ, 0.30, armLength);
      addParkingLane(scene, side * 9.15, armZ, 4.70, armLength);
      addCurb(scene, side * 11.65, armZ, 0.30, armLength);
      addSidewalk(scene, side * 13.15, armZ, 2.40, armLength);
    }
  }

  // Lane dashes, asphalt edge lines, parking bays and zebra crossings.
  addRoadMarkings(scene);

  // Small green courtyards fit in the gaps between the inner ends of the blocks.
  addGrassPatch(scene, 0, 42, 16, 12);
  addGrassPatch(scene, 0, -42, 16, 12);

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
  addBusStop01(scene, colliders, -22, 13.15, Math.PI);

  // One of each agreed neighborhood landmark, spread around the outskirts.
  addRuchKiosk(scene, colliders, -82, 0, Math.PI / 2);
  addNeighborhoodShop(scene, colliders, 82, 0, -Math.PI / 2);
  addSupermarket(scene, colliders, 0, -80, 0);

  // A quiet railway corner at the edge of the map.
  addRailwayTracks(scene, 0, 68, 170, 0);
  addRailwayStation(scene, 0, 80, Math.PI);

  // Small walkable bridge and a wooded edge with a path to explore.
  addSmallBridge(scene, colliders, 40, -75, 0);
  addForestPatch(scene, colliders, 65, -78);

  // Two standalone garages remain part of the starter neighborhood.
  addGaragePlaceholder(scene, colliders, -42, 80, 8, 6);
  addGaragePlaceholder(scene, colliders, -30, 80, 8, 6);

  return { colliders };
}
