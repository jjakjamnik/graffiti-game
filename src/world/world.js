import * as THREE from 'three';
import { GAME_CONFIG } from '../config.js';
import { addGround, addRoad, addGrassPatch, addParkingLane, addSidewalk, addCurb } from './terrain.js';
import { addBlock01 } from '../buildings/block01.js';
import { addBusStop01 } from '../objects/busStop01.js';
import { addKioskRuch01 } from '../objects/kioskRuch01.js';
import { addShop01 } from '../objects/shop01.js';
import { addPlayground01 } from '../objects/playground01.js';
import { addGarage01 } from '../objects/garage01.js';
import { addSupermarket01 } from '../buildings/supermarket01.js';
import { addStreetLamp01 } from '../objects/streetLamp01.js';
import { addPhoneBooth01 } from '../objects/phoneBooth01.js';
import { addDumpster01 } from '../objects/dumpster01.js';
import { addStreetSigns01 } from '../objects/streetSigns01.js';
import { addTree01 } from '../objects/tree01.js';
import { addFiat126p01 } from '../objects/fiat126p01.js';
import { addNoticeBoard01 } from '../objects/noticeBoard01.js';

function addStraightSegments(fn, axis, fixed, start, end, gapCenters, gapHalfWidth, fixedWidth, fixedDepth) {
  const cuts = gapCenters
    .map(center => [center - gapHalfWidth, center + gapHalfWidth])
    .sort((a, b) => a[0] - b[0]);

  let cursor = start;
  for (const [cutStart, cutEnd] of cuts) {
    const segmentEnd = Math.min(end, cutStart);
    if (segmentEnd > cursor) {
      const length = segmentEnd - cursor;
      const center = (cursor + segmentEnd) / 2;
      if (axis === 'x') fn(center, fixed, fixedWidth ?? length, fixedDepth ?? 2.4);
      else fn(fixed, center, fixedWidth ?? 2.4, fixedDepth ?? length);
    }
    cursor = Math.max(cursor, cutEnd);
    if (cursor >= end) break;
  }

  if (cursor < end) {
    const length = end - cursor;
    const center = (cursor + end) / 2;
    if (axis === 'x') fn(center, fixed, fixedWidth ?? length, fixedDepth ?? 2.4);
    else fn(fixed, center, fixedWidth ?? 2.4, fixedDepth ?? length);
  }
}

export function createWorld(scene) {
  const colliders = [];
  const size = 360; // Expanded Osiedle Polnoc map.

  // A plain background avoids the oversized sky sphere that was visible from the street.
  scene.background = new THREE.Color(0x9caeb5);

  const hemi = new THREE.HemisphereLight(0xe5eddf, 0x64645b, 1.8);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe4bd, 1.7);
  sun.position.set(-35, 65, 25);
  scene.add(sun);

  addGround(scene, size);

  // Main road cross and the three connecting neighborhood streets.
  const roadY = 0.006;
  addRoad(scene, 0, 0, 180, 13, roadY);
  addRoad(scene, 0, 0, 13, 180, roadY);
  addRoad(scene, -85, 0, 8, 180, roadY);
  addRoad(scene, 85, 0, 8, 180, roadY);
  addRoad(scene, 0, -82, 180, 10, roadY);

  // Eastern extension: connecting avenue, cross street and garage access.
  addRoad(scene, 130, 0, 13, 360, roadY);
  // Szczecińska runs west to Lipowa and east through the avenue junction.
  addRoad(scene, 38, 85, 254, 13, roadY);
  addRoad(scene, 107.5, -72, 55, 8, roadY);
  addRoad(scene, 130, 85, 13, 13, 0.009);
  addRoad(scene, -85, 85, 8, 13, 0.009);
  addRoad(scene, 130, -72, 10, 8, 0.009);

  // Dedicated asphalt junction pieces cover seams, never paving over sidewalks.
  addRoad(scene, 0, 0, 13, 13, 0.009);
  addRoad(scene, -85, -82, 8, 10, 0.009);
  addRoad(scene, 85, -82, 8, 10, 0.009);
  addRoad(scene, 0, -82, 13, 10, 0.009);

  // Road edge layout: asphalt -> curb -> parking bay -> curb -> sidewalk.
  // Every strip is physically split before each intersecting road.
  const horizontalJunctions = [0, -85, 85];
  const verticalJunctions = [0, -82, 85];

  for (const side of [-1, 1]) {
    addStraightSegments(
      (x, z, w, d) => addCurb(scene, x, z, w, d),
      'x', side * 6.65, -90, 90, horizontalJunctions, 6.5, undefined, 0.30
    );
    addStraightSegments(
      (x, z, w, d) => addParkingLane(scene, x, z, w, d),
      'x', side * 9.15, -90, 90, horizontalJunctions, 8.5, undefined, 4.4
    );
    addStraightSegments(
      (x, z, w, d) => addCurb(scene, x, z, w, d),
      'x', side * 11.45, -90, 90, horizontalJunctions, 10.8, undefined, 0.30
    );
    addStraightSegments(
      (x, z, w, d) => addSidewalk(scene, x, z, w, d),
      'x', side * 13.0, -90, 90, horizontalJunctions, 12.2, undefined, 2.7
    );

    addStraightSegments(
      (x, z, w, d) => addCurb(scene, x, z, w, d),
      'z', side * 6.65, -90, 90, verticalJunctions, 6.5, 0.30, undefined
    );
    addStraightSegments(
      (x, z, w, d) => addParkingLane(scene, x, z, w, d),
      'z', side * 9.15, -90, 90, verticalJunctions, 8.5, 4.4, undefined
    );
    addStraightSegments(
      (x, z, w, d) => addCurb(scene, x, z, w, d),
      'z', side * 11.45, -90, 90, verticalJunctions, 10.8, 0.30, undefined
    );
    addStraightSegments(
      (x, z, w, d) => addSidewalk(scene, x, z, w, d),
      'z', side * 13.0, -90, 90, verticalJunctions, 12.2, 2.7, undefined
    );
  }

  // Curbs, parking strips and sidewalks for the new eastern streets.
  // Keep the same section as the main avenue: 13 m asphalt, curb, parking, curb, sidewalk.
  for (const side of [-1, 1]) {
    addStraightSegments((x,z,w,d)=>addCurb(scene,x,z,w,d), 'z', 130 + side*6.65, -180, 180, [85], 6.5, 0.30, undefined);
    addStraightSegments((x,z,w,d)=>addParkingLane(scene,x,z,w,d), 'z', 130 + side*9.15, -180, 180, [85], 8.5, 4.4, undefined);
    addStraightSegments((x,z,w,d)=>addCurb(scene,x,z,w,d), 'z', 130 + side*11.45, -180, 180, [85], 10.8, 0.30, undefined);
    addStraightSegments((x,z,w,d)=>addSidewalk(scene,x,z,w,d), 'z', 130 + side*13.0, -180, 180, [85], 12.2, 2.7, undefined);

    addStraightSegments((x,z,w,d)=>addCurb(scene,x,z,w,d), 'x', 85 + side*6.65, -90, 165, [-85,130], 6.5, undefined, 0.30);
    addStraightSegments((x,z,w,d)=>addParkingLane(scene,x,z,w,d), 'x', 85 + side*9.15, -90, 165, [-85,130], 8.5, undefined, 4.4);
    addStraightSegments((x,z,w,d)=>addCurb(scene,x,z,w,d), 'x', 85 + side*11.45, -90, 165, [-85,130], 10.8, undefined, 0.30);
    addStraightSegments((x,z,w,d)=>addSidewalk(scene,x,z,w,d), 'x', 85 + side*13.0, -90, 165, [-85,130], 12.2, undefined, 2.7);
  }

  // Place the playground in the courtyard behind the western block row, away from the road.
  addPlayground01(scene, colliders, -48, 76);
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
  // Matching shelter on the opposite side of the main street, facing the kiosk.
  addBusStop01(scene, colliders, 22, -13.15, 0);

  // Keep the butcher between the grocery and greengrocer, clear of the north-south road.
  const shops = [
    { x: -48, color: 0xb7a58a, sign: 'SPOŻYWCZY' },
    { x: -36, color: 0xb5b0a1, sign: 'MIĘSNY' },
    { x: -24, color: 0x9caa9a, sign: 'WARZYWA' },
    { x: 24, color: 0xa89b8c, sign: 'PRASA' },
    { x: 48, color: 0xb9b39f, sign: 'USŁUGI' }
  ];
  shops.forEach(({ x, color, sign }) => {
    addShop01(scene, colliders, x, -72, Math.PI, color, sign);
  });

  // Two facing rows of garages with a shared drive-through lane.
  const garageColors = [0x858b88, 0x9b9b91, 0x6f7778, 0x9a8d7e, 0x777d78];
  for (let i = 0; i < 5; i++) {
    const gz = -112 + i * 7.2;
    addGarage01(scene, colliders, 111, gz, Math.PI / 2, garageColors[i]);
    addGarage01(scene, colliders, 149, gz, -Math.PI / 2, garageColors[(i + 2) % garageColors.length]);
  }
  // New late-1990s estate props: lamps, phone booth, communal dumpster,
  // street plates, trees, a parked Maluch and the wooden notice board.
  for (const [lx,lz] of [[-70,15.8],[-25,15.8],[25,15.8],[70,15.8],[-70,-15.8],[70,-15.8]]) {
    addStreetLamp01(scene, colliders, lx, lz);
  }
  addPhoneBooth01(scene, colliders, 32, 15.9, Math.PI);
  addDumpster01(scene, colliders, 63, -70, Math.PI);
  addStreetSigns01(scene, colliders, 7.7, 15.0, Math.PI, 'PÓŁNOCNA', 'KOLEJOWA');
  addTree01(scene, colliders, -70, 68, 'birch', 1.0);
  addTree01(scene, colliders, 70, 68, 'pine', 1.05);
  addTree01(scene, colliders, -70, -50, 'pine', 0.9);
  addTree01(scene, colliders, 70, -50, 'birch', 1.0);
  addFiat126p01(scene, colliders, -25, 9.15, 0, 0xc7a64b);
  addNoticeBoard01(scene, colliders, 62, -56, Math.PI);

  // Supermarket and parking forecourt on the new cross street.
  addSupermarket01(scene, colliders, 155, 119, Math.PI);
  addParkingLane(scene, 155, 105, 42, 7);
  for (let i = 0; i < 5; i++) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.025, 5.4), new THREE.MeshLambertMaterial({ color: 0xd8d4c7 }));
    stripe.position.set(136 + i * 9.2, 0.03, 105);
    scene.add(stripe);
  }
  return { colliders };
}
