import * as THREE from 'three';

// Small accessible housing-estate playground with sandpit, swings and slide.
export function addPlayground01(scene, colliders, x, z) {
  const group=new THREE.Group();
  const grass=new THREE.MeshLambertMaterial({color:0x71875d});
  const sand=new THREE.MeshLambertMaterial({color:0xc9b27e});
  const wood=new THREE.MeshLambertMaterial({color:0x8c6844});
  const metal=new THREE.MeshLambertMaterial({color:0x52645d});
  const red=new THREE.MeshLambertMaterial({color:0xa94d3d});
  const blue=new THREE.MeshLambertMaterial({color:0x52788a});
  function box(w,h,d,px,py,pz,mat) {
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat); m.position.set(px,py,pz); group.add(m); return m;
  }
  const base=new THREE.Mesh(new THREE.BoxGeometry(16,0.08,12),grass); base.position.set(0,0.03,0); group.add(base);
  // Wooden-framed sandbox.
  box(4,0.22,3,-4,0.18,1,wood); box(3.7,0.12,2.7,-4,0.25,1,sand);
  for (const [px,pz] of [[-6,1],[-2,1]]) box(0.12,0.42,3,px,0.28,1,wood);
  // Swing frame and two hanging seats.
  for (const px of [1.2,5.2]) box(0.14,2.6,0.14,px,1.35,-3,metal);
  box(4.5,0.16,0.16,3.2,2.62,-3,metal);
  for (const px of [2.4,4.0]) {
    box(0.045,1.65,0.045,px,1.72,-3,metal);
    box(0.045,1.65,0.045,px,1.72,-2.55,metal);
    box(0.75,0.12,0.42,px,0.82,-2.78,red);
  }
  // Low slide with ladder and blue chute.
  box(0.14,1.45,0.14,6,0.75,2,metal);
  box(0.14,1.45,0.14,7.2,0.75,2,metal);
  box(1.5,0.12,0.12,6.6,1.5,2,red);
  box(1.2,0.08,2.3,6.6,0.9,3.1,blue);
  // A small climbing frame.
  for (const px of [-6.0,-4.8,-3.6]) box(0.08,1.8,0.08,px,0.9,-3.7,metal);
  for (const py of [0.45,0.9,1.35]) box(2.5,0.07,0.07,-4.8,py,-3.7,metal);
  // Two simple benches.
  for (const bx of [-1.0,8.0]) {
    box(1.7,0.12,0.48,bx,0.55,4.4,wood);
    for (const dx of [-0.6,0.6]) box(0.1,0.55,0.1,bx+dx,0.28,4.4,metal);
  }
  group.position.set(x,0,z); scene.add(group);
  // Keep the whole playground traversable; only the larger equipment gets collision.
  colliders.push({min:new THREE.Vector3(x-6.2,0,z-4.5),max:new THREE.Vector3(x-5.0,2.7,z-2.9)});
  colliders.push({min:new THREE.Vector3(x+1.0,0,z-3.3),max:new THREE.Vector3(x+5.4,2.8,z-2.7)});
  return group;
}
