import * as THREE from 'three';
import { GAME_CONFIG } from '../config.js';
import { addGround, addRoad, addGrassPatch, addParkingLane, addSidewalk, addCurb, addSurfaceTiles, setSky } from './terrain.js';
import editorLayout from '../../maps/osiedle-polnoc-mapa.json';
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
import { addBench02 } from '../objects/bench02.js';
import { addClothesline01 } from '../objects/clothesline01.js';
import { addEuroTower01 } from '../buildings/euroTower01.js';
import { addPharmacy01 } from '../buildings/pharmacy01.js';
import { addCatalogBuilding01 } from '../buildings/catalogBuilding01.js';
import { addStreetNameSign01 } from '../objects/streetNameSign01.js';
import { addStreetBin01, addNewspaperStand01, addWoodenCrates01, addBicycleRack01, addMailbox01, addOldBicycle01 } from '../objects/streetClutter01.js';


function addEditorProp(scene,colliders,type,x,z,rotation=0){
  const g=new THREE.Group();
  const box=(w,h,d,px,py,pz,color)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color}));m.position.set(px,py,pz);g.add(m);return m;};
  if(type==='concretebin'){
    box(.72,.9,.72,0,.45,0,0x888a82);box(.78,.12,.78,0,.9,0,0x6d7069);box(.38,.12,.38,0,.83,0,0x343a36);
  }else if(type==='electricbox'){
    box(.9,1.65,.55,0,.825,0,0x858984);box(.72,.5,.035,0,.78,.3,0x30332f);
    const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;const ctx=canvas.getContext('2d');ctx.fillStyle='#f0d42d';ctx.fillRect(0,0,128,128);ctx.fillStyle='#222';ctx.font='bold 92px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('⚡',64,66);
    const tex=new THREE.CanvasTexture(canvas);const warning=new THREE.Mesh(new THREE.PlaneGeometry(.42,.42),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));warning.position.set(0,.82,.33);g.add(warning);
  }else if(type==='roadSign'){
    box(.08,2.2,.08,0,1.1,0,0x686f6c);box(.78,.78,.08,0,1.85,0,0xc83b32);box(.58,.58,.03,0,1.85,.055,0xf0eee5);
  }
  g.position.set(x,0,z);g.rotation.y=rotation;scene.add(g);
  const half=type==='concretebin'?.45:type==='electricbox'?.55:.45;
  colliders.push({min:new THREE.Vector3(x-half,0,z-half),max:new THREE.Vector3(x+half,type==='electricbox'?1.7:2.3,z+half)});
  return g;
}

function createEditorWorld(scene, colliders) {
  scene.background = new THREE.Color(0x9caeb5);
  const hemi = new THREE.HemisphereLight(0xe5eddf, 0x64645b, 1.8);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe4bd, 1.7);
  sun.position.set(-35, 65, 25);
  scene.add(sun);

  addGround(scene, 560);
  addSurfaceTiles(scene, editorLayout.items, editorLayout.grid || 4);

  const facadeColors = [0x969a9a,0xa1a4a2,0x8e9293,0xa8aaa7,0x999d9e,0xb0b1ad];
  const garageColors = [0x858b88,0x9b9b91,0x6f7778,0x9a8d7e,0x777d78];
  const shopColors = [0xb7ad98,0xb5b0a1,0x9caa9a,0xa89b8c];
  let blockIndex = 0, garageIndex = 0, shopIndex = 0;

  for (const item of editorLayout.items) {
    const rotation = -(item.rotation || 0) * Math.PI / 2;
    const dimensions = {
      block:[60,10], tower:[42,12], shop:[10,8], kiosk:[4,3], garage:[10,7], netto:[28,20],
      pharmacy:[12,9], grocery:[10,8], greengrocer:[9,8], liquor:[9,8], zabka:[10,8],
      school:[42,28], church:[28,20], postoffice:[18,12], tree:[3,3], lamp:[0.5,0.5],
      bench:[2,0.7], car:[1.8,4], bin:[0.8,0.8], playground:[12,12], dumpster:[2.6,1.4],
      concretebin:[0.65,0.65], mailbox:[0.55,0.45], phonebooth:[1.3,1.2], electricbox:[0.9,0.55],
      roadSign:[0.5,0.5], streetSign:[0.6,0.6]
    }[item.type];
    if (!dimensions) continue;
    const x = item.x + dimensions[0] / 2;
    const z = item.z + dimensions[1] / 2;

    try {
      switch (item.type) {
      case 'block':
        addBlock01(scene,colliders,x,z,60,10,rotation,facadeColors[blockIndex++ % facadeColors.length]);
        break;
      case 'tower':
        addEuroTower01(scene,colliders,x,z,42,12,rotation,0xa4a6a2,'OSIEDLE EUROPA');
        break;
      case 'shop': case 'grocery': case 'greengrocer': case 'liquor': case 'zabka': case 'school': case 'church': case 'postoffice': case 'netto':
        addCatalogBuilding01(scene,colliders,x,z,rotation,item.type);
        break;
      case 'pharmacy':
        addPharmacy01(scene,colliders,x,z,rotation);
        break;
      case 'kiosk':
        addKioskRuch01(scene,colliders,x,z,rotation);
        break;
      case 'garage':
        addGarage01(scene,colliders,x,z,rotation,garageColors[garageIndex++ % garageColors.length]);
        break;
      case 'lamp':
        addStreetLamp01(scene,colliders,x,z,rotation);
        break;
      case 'dumpster':
        addDumpster01(scene,colliders,x,z,rotation);
        break;
      case 'concretebin': case 'electricbox': case 'roadSign':
        addEditorProp(scene,colliders,item.type,x,z,rotation);
        break;
      case 'mailbox':
        addMailbox01(scene,x,z,rotation);
        break;
      case 'phonebooth':
        addPhoneBooth01(scene,colliders,x,z,rotation);
        break;
      case 'streetSign':
        addStreetNameSign01(scene,colliders,x,z,rotation,item.label||'ULICA');
        break;
      case 'bench':
        addBench02(scene,colliders,x,z,rotation);
        break;
      case 'car':
        // The editor footprint is lengthwise along Z; the Fiat model is lengthwise along X.
        addFiat126p01(scene,colliders,x,z,rotation - Math.PI/2,0xc7a64b);
        break;
      case 'bin':
        addStreetBin01(scene,x,z,rotation);
        break;
      case 'playground': {
        const playground = addPlayground01(scene,colliders,x,z);
        playground.rotation.y = rotation;
        break;
      }
      case 'tree':
        addTree01(scene,colliders,x,z,'birch',1);
        break;
      }
    } catch (error) {
      console.error('Nie udało się utworzyć obiektu mapy:', item.type, item.id, error);
    }
  }
  return { colliders };
}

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
  // The playable world follows the fixed city plan drawn by the M key map.
  // The separate 3D workshop layout remains editable, but does not replace
  // this hand-authored street plan during normal gameplay.
  const size = 560; // Two connected estates plus the woodland edge.

  // Real panoramic sky texture; fog continues to affect distant world geometry.
  setSky(scene);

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
  addRoad(scene, 130, 0, 13, 520, roadY);
  // Szczecińska runs west to Lipowa and east through the avenue junction.
  addRoad(scene, 38, 85, 254, 13, roadY);
  addRoad(scene, 107.5, -72, 55, 8, roadY);
  addRoad(scene, 130, 85, 13, 13, 0.009);
  addRoad(scene, -85, 85, 8, 13, 0.009);
  addRoad(scene, 130, -72, 10, 8, 0.009);
  // Northern extension of Osiedle Północ: four connected streets.
  addRoad(scene, 22.5, 190, 215, 10, roadY); // 9 Kasztanowa
  addRoad(scene, -35, 222.5, 10, 75, roadY); // 10 Brzozowa
  addRoad(scene, 47.5, 250, 175, 10, roadY); // 11 Sosnowa
  addRoad(scene, 85, 167.5, 10, 175, roadY); // 12 Kopernika

  // Beginning of Osiedle Europa, a compact grid of high-rise housing.
  addRoad(scene, 200, 195, 10, 190, roadY); // 13 Holenderska
  addRoad(scene, 270, 195, 10, 190, roadY); // 14 Duńska
  addRoad(scene, 235, 130, 70, 10, roadY); // 15 Francuska
  addRoad(scene, 200, 175, 140, 10, roadY); // 16 Norweska connects Europa to ul. 20 Kwietnia
  addRoad(scene, 235, 220, 70, 10, roadY); // 17 Szwedzka
  addRoad(scene, 235, 265, 70, 10, roadY); // 18 Czeska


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


  const greyFacades = [
    0x969a9a, 0xa1a4a2, 0x8e9293, 0xa8aaa7,
    0x999d9e, 0xb0b1ad, 0x929697, 0xa4a7a5,
    0x8b9091, 0x9da09e, 0xa9aba8, 0x95999a
  ];

  // Osiedle Północ — new lower-rise residential quarter around streets 9–12.
  const northBlocks = [
    [-48,165,Math.PI], [48,165,Math.PI],
    [-48,218,0], [48,218,0],
    [-48,270,Math.PI], [48,270,Math.PI]
  ];
  northBlocks.forEach(([x,z,r],i)=>addBlock01(scene,colliders,x,z,60,10,r,greyFacades[(i+2)%greyFacades.length],z<190?'Kasztanowa':z<245?'Brzozowa':'Sosnowa'));

  // Osiedle Europa — three ten-storey prefabricated towers inspired by the
  // long high-rise slabs of Świnoujście, with open space between buildings.
  addEuroTower01(scene,colliders,235,152,42,12,0,0xaaa99f,'OSIEDLE EUROPA');
  addEuroTower01(scene,colliders,235,197,42,12,0,0x969b9a,'OSIEDLE EUROPA');

  // Small commercial corner of Osiedle Europa: pharmacy, local shops and RUCH.
  // Buildings are spaced along the southern edge, not piled into one courtyard.
  addShop01(scene,colliders,215,112,Math.PI,0xb7ad98,'SPOŻYWCZY');
  addPharmacy01(scene,colliders,238,112,Math.PI);
  addShop01(scene,colliders,260,112,Math.PI,0xa9aaa0,'WARZYWA');
  addKioskRuch01(scene,colliders,184,202,Math.PI/2);
  addDumpster01(scene,colliders,282,236,Math.PI/2);
  addPhoneBooth01(scene,colliders,184,153,Math.PI/2);

  // Loose everyday street furniture, deliberately distributed across corners.
  addStreetBin01(scene,190,137,0);
  addStreetBin01(scene,260,232,Math.PI/2);
  addNewspaperStand01(scene,258,119,Math.PI);
  addWoodenCrates01(scene,224,103,0);
  addBicycleRack01(scene,246,119,Math.PI/2);
  addMailbox01(scene,190,224,Math.PI/2);
  addOldBicycle01(scene,252,238,Math.PI/2);
  addStreetLamp01(scene,colliders,180,158);
  addStreetLamp01(scene,colliders,285,218);
  addStreetLamp01(scene,colliders,180,244);
  addBench02(scene,colliders,190,245,Math.PI/2);
  addBench02(scene,colliders,282,145,Math.PI/2);

  // A second playground and simple estate furniture in Europa.
  addPlayground01(scene,colliders,218,95);
  addBench02(scene,colliders,218,115,Math.PI/2);
  addBench02(scene,colliders,282,150,-Math.PI/2);
  addClothesline01(scene,colliders,282,220,0);

  // Leafy woodland behind the garage complex, with a loose natural tree line.
  const forestTrees = [
    [92,-151],[105,-158],[119,-150],[134,-160],[149,-151],[163,-162],
    [96,-174],[112,-181],[128,-174],[145,-183],[161,-177],[176,-169],
    [86,-190],[105,-198],[125,-194],[146,-201],[166,-194],[184,-187]
  ];
  forestTrees.forEach(([x,z],i)=>addTree01(scene,colliders,x,z,'birch',0.95+(i%3)*0.08));
  for (const [x,z,w,d] of [[132,-174,92,42],[156,-195,72,25]]) addGrassPatch(scene,x,z,w,d);
  // Street-name plates at the new intersections.
  addStreetSigns01(scene,colliders,-35,190,Math.PI,'KASZTANOWA','BRZOZOWA');
  addStreetSigns01(scene,colliders,85,250,Math.PI,'SOSNOWA','KOPERNIKA');
  addStreetSigns01(scene,colliders,200,130,Math.PI,'HOLENDERSKA','FRANCUSKA');
  addStreetSigns01(scene,colliders,270,175,Math.PI,'DUŃSKA','NORWESKA');
  addStreetSigns01(scene,colliders,270,265,Math.PI,'DUŃSKA','CZESKA');
  addStreetSigns01(scene,colliders,200,220,Math.PI,'HOLENDERSKA','SZWEDZKA');
  addStreetSigns01(scene,colliders,200,175,Math.PI,'20 KWIETNIA','NORWESKA');

  // Place the playground in the courtyard behind the western block row, away from the road.
  addPlayground01(scene, colliders, -48, 76);
  addGrassPatch(scene, 0, -42, 16, 12);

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
  // Public-service buildings fill the open plots without changing any road alignment.
  addCatalogBuilding01(scene, colliders, -125, 190, Math.PI, 'school');
  addCatalogBuilding01(scene, colliders, 190, -135, Math.PI, 'church');
  addCatalogBuilding01(scene, colliders, 70, -72, Math.PI, 'postoffice');
  // Small town-centre leisure strip in Osiedle Europa, between Szwedzka and Czeska.
  addCatalogBuilding01(scene, colliders, 215, 242, Math.PI, 'cinema');
  addCatalogBuilding01(scene, colliders, 235, 242, Math.PI, 'restaurant');
  addCatalogBuilding01(scene, colliders, 258, 242, Math.PI, 'cafe');
  addBench02(scene, colliders, 215, 253, Math.PI/2);
  addStreetBin01(scene, 246, 253, 0);
  addParkingLane(scene, 155, 105, 42, 7);
  for (let i = 0; i < 5; i++) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.025, 5.4), new THREE.MeshLambertMaterial({ color: 0xd8d4c7 }));
    stripe.position.set(136 + i * 9.2, 0.03, 105);
    scene.add(stripe);
  }
  return { colliders };
}
