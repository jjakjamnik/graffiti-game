import * as THREE from 'three';
import { GAME_CONFIG } from '../config.js';
import { addGround, addRoad, addGrassPatch, addParkingLane, addSidewalk, addCurb } from './terrain.js';
import { addBlock01 } from '../buildings/block01.js';
import { addBusStop01 } from '../objects/busStop01.js';
import { addKioskRuch01 } from '../objects/kioskRuch01.js';
import { addGaragePlaceholder } from './placeholders.js';
import { addShop01 } from '../objects/shop01.js';
import { addPlayground01 } from '../objects/playground01.js';

function addStraightSegments(fn, axis, fixed, start, end, gapCenters, gapHalfWidth, width, depth) {
  const cuts = gapCenters.map(c => [c-gapHalfWidth,c+gapHalfWidth]).sort((a,b)=>a[0]-b[0]);
  let cursor=start;
  for (const [a,b] of cuts) {
    if (a>cursor) {
      const length=a-cursor;
      const center=(cursor+a)/2;
      if(axis==='x') fn(center,fixed,width ?? length,depth ?? 2.4);
      else fn(fixed,center,width ?? 2.4,depth ?? length);
    }
    cursor=Math.max(cursor,b);
  }
  if(cursor<end) {
    const length=end-cursor;
    const center=(cursor+end)/2;
    if(axis==='x') fn(center,fixed,width ?? length,depth ?? 2.4);
    else fn(fixed,center,width ?? 2.4,depth ?? length);
  }
}

export function createWorld(scene) {
  const colliders = [];
  const size = GAME_CONFIG.world.size;

  // No enclosing sky sphere: a flat sky background cannot appear as a giant dome.
  scene.background = new THREE.Color(0x9caeb5);

  const hemi = new THREE.HemisphereLight(0xe5eddf, 0x64645b, 1.8);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe4bd, 1.7);
  sun.position.set(-35, 65, 25);
  scene.add(sun);

  addGround(scene, size);

  // Four connected street arms. The asphalt intersections are single, clean overlays.
  const roadY = 0.006;
  addRoad(scene, 0, 0, 180, 13, roadY);
  addRoad(scene, 0, 0, 13, 180, roadY);
  addRoad(scene, -85, 0, 8, 180, roadY);
  addRoad(scene, 85, 0, 8, 180, roadY);
  addRoad(scene, 0, -82, 180, 10, roadY);

  // Explicit asphalt junction patches cover every road crossing without sidewalk paint-through.
  addRoad(scene, 0, 0, 13, 13, 0.009);
  addRoad(scene, -85, -82, 10, 10, 0.009);
  addRoad(scene, 85, -82, 10, 10, 0.009);
  addRoad(scene, 0, -82, 13, 10, 0.009);

  // Central road edges: curb, parking bay, curb, then sidewalk.
  // Each strip is split at every crossing so it never runs across an intersecting road.
  const roadLength=180;
  const centralCuts=[0,-85,85];
  for (const side of [-1,1]) {
    const zRoad=side*6.65;
    addStraightSegments((x,z,w,d)=>addCurb(scene,x,z,w,d),'x',zRoad,-90,90,centralCuts,6.5,undefined,0.30);
    addStraightSegments((x,z,w,d)=>addParkingLane(scene,x,z,w,d),'x',side*9.15,-90,90,centralCuts,8.5,undefined,4.4);
    addStraightSegments((x,z,w,d)=>addCurb(scene,x,z,w,d),'x',side*11.45,-90,90,centralCuts,10.8,undefined,0.30);
    addStraightSegments((x,z,w,d)=>addSidewalk(scene,x,z,w,d),'x',side*13.0,-90,90,centralCuts,12.2,undefined,2.7);

    const xRoad=side*6.65;
    addStraightSegments((x,z,w,d)=>addCurb(scene,x,z,w,d),'z',xRoad,-90,90,[0,-82],6.5,0.30,undefined);
    addStraightSegments((x,z,w,d)=>addParkingLane(scene,x,z,w,d),'z',side*9.15,-90,90,[0,-82],8.5,4.4,undefined);
    addStraightSegments((x,z,w,d)=>addCurb(scene,x,z,w,d),'z',side*11.45,-90,90,[0,-82],10.8,0.30,undefined);
    addStraightSegments((x,z,w,d)=>addSidewalk(scene,x,z,w,d),'z',side*13.0,-90,90,[0,-82],12.2,2.7,undefined);
  }

  // Secondary streets keep simple grass verges rather than crossing the main sidewalks.
  addPlayground01(scene, colliders, 0, 42);
  addGrassPatch(scene, 0, -42, 16, 12);

  const greyFacades = [0x969a9a,0xa1a4a2,0x8e9293,0xa8aaa7,0x999d9e,0xb0b1ad,0x929697,0xa4a7a5,0x8b9091,0x9da09e,0xa9aba8,0x95999a];
  const blockSpots = [
    [-48,24,Math.PI],[48,24,Math.PI],[-48,42,Math.PI],[48,42,Math.PI],[-48,60,Math.PI],[48,60,Math.PI],
    [-48,-24,0],[48,-24,0],[-48,-42,0],[48,-42,0],[-48,-60,0],[48,-60,0]
  ];
  blockSpots.forEach(([bx,bz,rotation],index)=>addBlock01(scene,colliders,bx,bz,60,10,rotation,greyFacades[index]));

  addBusStop01(scene,colliders,-22,13.15,Math.PI);
  addKioskRuch01(scene,colliders,22,15.0,Math.PI);

  [-48,-24,0,24,48].forEach((sx,index)=>{
    const colors=[0xb7a58a,0x9caa9a,0xb5b0a1,0xa89b8c,0xb9b39f];
    addShop01(scene,colliders,sx,-72,Math.PI,colors[index],['SPOŻYWCZY','WARZYWA','MIĘSNY','PRASA','USŁUGI'][index]);
  });

  // Garages temporarily removed from the playable street layout until their access lane is designed.
  return { colliders };
}
