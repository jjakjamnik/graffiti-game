import * as THREE from 'three';

function material(color, extra = {}) {
  return new THREE.MeshLambertMaterial({ color, ...extra });
}
function part(group, w, h, d, x, y, z, mat) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
}
function finish(scene, colliders, group, x, z, rotation, width, depth, height) {
  group.position.set(x, 0, z);
  group.rotation.y = rotation;
  scene.add(group);
  const c=Math.abs(Math.cos(rotation)), s=Math.abs(Math.sin(rotation));
  const hx=(width*c+depth*s)/2, hz=(depth*c+width*s)/2;
  colliders.push({min:new THREE.Vector3(x-hx,0,z-hz),max:new THREE.Vector3(x+hx,height,z+hz)});
  return group;
}

// Small classic RUCH kiosk, with display windows and a red/blue sign band.
export function addRuchKiosk(scene, colliders, x, z, rotation=0) {
  const g=new THREE.Group(), wall=material(0xd8d1b8), red=material(0xc52c32), blue=material(0x244d78);
  const glass=material(0xc5e0dc,{transparent:true,opacity:0.42,side:THREE.DoubleSide});
  part(g,3.8,2.5,2.8,0,1.25,0,wall);
  part(g,3.9,.35,2.9,0,2.55,0,red);
  part(g,3.92,.12,2.92,0,2.78,0,blue);
  // Large front and side display windows.
  part(g,2.8,1.35,.035,0,1.48,1.42,glass);
  part(g,.035,1.35,1.9,-1.92,1.48,0,glass);
  part(g,.035,1.35,1.9,1.92,1.48,0,glass);
  part(g,.72,1.95,.08,1.42,.98,1.43,material(0x746b5c));
  part(g,4.15,.12,3.1,0,2.88,0,material(0x5b5c58));
  finish(scene,colliders,g,x,z,rotation,4.2,3.1,3);
}

// Small neighborhood grocery shop.
export function addNeighborhoodShop(scene,colliders,x,z,rotation=0) {
  const g=new THREE.Group(), wall=material(0xc9c1ad), trim=material(0x766e5e);
  const glass=material(0xc4dedb,{transparent:true,opacity:.38,side:THREE.DoubleSide});
  part(g,10,3.6,7,0,1.8,0,wall);
  part(g,10.1,.55,7.1,0,3.55,0,material(0x9b3d32));
  part(g,3.4,1.75,.05,-2.35,2,3.53,glass);
  part(g,3.4,1.75,.05,1.75,2,3.53,glass);
  part(g,1.25,2.35,.12,0,1.18,3.55,trim);
  part(g,10.4,.18,7.4,0,3.72,0,material(0x5c5b55));
  finish(scene,colliders,g,x,z,rotation,10.5,7.5,3.9);
}

// Larger, late-1990s single-storey supermarket.
export function addSupermarket(scene,colliders,x,z,rotation=0) {
  const g=new THREE.Group(), wall=material(0xc8c5b8), glass=material(0xc5e0df,{transparent:true,opacity:.4,side:THREE.DoubleSide});
  part(g,22,4.2,13,0,2.1,0,wall);
  part(g,22.2,.65,13.2,0,4.05,0,material(0x315b69));
  part(g,8,2.25,.06,-5.5,2.1,6.53,glass);
  part(g,8,2.25,.06,4.8,2.1,6.53,glass);
  part(g,2.1,2.5,.1,0,1.35,6.55,material(0x6d6659));
  part(g,22.5,.2,13.5,0,4.35,0,material(0x555a57));
  finish(scene,colliders,g,x,z,rotation,23,14,4.5);
}

// Goleniów-inspired small regional station: two-storey central volume and low wings.
export function addRailwayStation(scene,colliders,x,z,rotation=0) {
  const g=new THREE.Group(), plaster=material(0xc6b18c), roof=material(0x594e43);
  const glass=material(0xc5dfdc,{transparent:true,opacity:.4,side:THREE.DoubleSide});
  part(g,13,6.8,8,0,3.4,0,plaster);
  part(g,7,5.1,8.2,0,2.55,4.8,material(0xb9a47e));
  part(g,9,2.1,.05,0,3.8,8.92,glass);
  part(g,2.2,2.7,.1,-3.6,1.55,4.95,material(0x65594b));
  part(g,2.2,2.7,.1,3.6,1.55,4.95,material(0x65594b));
  part(g,14,.25,9,0,6.9,0,roof);
  part(g,10,.2,9,0,5.25,4.8,roof);
  // Low side wings.
  for(const side of [-1,1]) {
    part(g,8,3.2,7,side*10.2,1.6,0,plaster);
    part(g,8.2,.2,7.2,side*10.2,3.25,0,roof);
    part(g,3.2,1.55,.05,side*10.2,1.8,3.53,glass);
  }
  finish(scene,colliders,g,x,z,rotation,29,17,7.2);
}

// Track section: timber sleepers, two steel rails and a remote siding.
export function addRailwayTracks(scene,x,z,length=170,rotation=0) {
  const g=new THREE.Group(), sleeper=material(0x55483b), steel=material(0x555b5d);
  for(let px=-length/2;px<=length/2;px+=2.1) part(g,.22,.14,3.4,px,.08,0,sleeper);
  for(const rz of [-.72,.72]) part(g,length,.2,.16,0,.2,rz,steel);
  g.position.set(x,0,z); g.rotation.y=rotation; scene.add(g);
  return g;
}

// Simple walkable bridge over a narrow drainage channel.
export function addSmallBridge(scene,colliders,x,z,rotation=0) {
  const g=new THREE.Group(), concrete=material(0x8e918d), rail=material(0x686f6c);
  part(g,18,.22,5.5,0,.12,0,concrete);
  for(const side of [-1,1]) {
    part(g,18,.12,.14,0,.95,side*2.55,rail);
    for(let px=-8;px<=8;px+=2) part(g,.12,.95,.12,px,.52,side*2.55,rail);
  }
  for(const px of [-7,7]) part(g,1.2,1.1,5.7,px,-.45,0,concrete);
  // The deck is level with the ground so the player can walk across it.
  g.position.set(x,0,z);
  g.rotation.y=rotation;
  scene.add(g);
}

// Walkable wooded edge: varied pines and birches with simple trunk collision.
export function addForestPatch(scene,colliders,x,z) {
  const ground=material(0x657a50), trunk=material(0x66513b), pine=material(0x355a3b), birch=material(0xd0cbb7);
  const patch=new THREE.Mesh(new THREE.PlaneGeometry(34,28),ground);
  patch.rotation.x=-Math.PI/2; patch.position.set(x,.004,z); scene.add(patch);
  const trees=[[-13,-9,7],[-7,-10,9],[1,-10,8],[10,-9,7],[14,-1,9],[-14,2,8],[-8,8,7],[2,9,10],[11,8,8],[-1,0,6]];
  for(let i=0;i<trees.length;i++) {
    const [dx,dz,h]=trees[i], isBirch=i%3===1;
    const t=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,h*.48,6),isBirch?birch:trunk);
    t.position.set(x+dx,h*.24,z+dz); scene.add(t);
    const crown=new THREE.Mesh(isBirch?new THREE.SphereGeometry(2.2,6,5):new THREE.ConeGeometry(2.1,h*.5,6),pine);
    crown.position.set(x+dx,h*.68,z+dz); scene.add(crown);
    colliders.push({min:new THREE.Vector3(x+dx-.32,0,z+dz-.32),max:new THREE.Vector3(x+dx+.32,h*.5,z+dz+.32)});
  }
  // Dirt path through the trees.
  const path=new THREE.Mesh(new THREE.PlaneGeometry(2.6,27),material(0x8a795e));
  path.rotation.x=-Math.PI/2; path.position.set(x+4,.012,z); scene.add(path);
}
