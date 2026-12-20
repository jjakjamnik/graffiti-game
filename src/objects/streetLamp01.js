import * as THREE from 'three';

// Freestanding late-1990s estate street lamp.
export function addStreetLamp01(scene, colliders, x, z, rotation = 0) {
  const group = new THREE.Group();
  const metal = new THREE.MeshLambertMaterial({ color: 0x555d59 });
  const dark = new THREE.MeshLambertMaterial({ color: 0x343b37 });
  const glass = new THREE.MeshLambertMaterial({ color: 0xf0dfad, emissive: 0x5c4a25, emissiveIntensity: 0.35 });
  const box = (w,h,d,px,py,pz,mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat); m.position.set(px,py,pz); group.add(m); return m; };
  const cylinder = (rt,rb,h,px,py,pz,mat,segments=8) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,segments),mat); m.position.set(px,py,pz); group.add(m); return m; };
  cylinder(0.13,0.19,0.22,0,0.11,0,dark);
  cylinder(0.075,0.12,5.6,0,2.9,0,metal);
  cylinder(0.10,0.075,0.32,0,5.72,0,dark);
  box(0.14,0.12,1.05,0,5.78,0.42,metal);
  box(0.48,0.12,0.72,0,5.68,0.95,dark);
  box(0.40,0.035,0.60,0,5.60,0.95,glass);
  group.position.set(x,0,z); group.rotation.y=rotation; scene.add(group);
  colliders.push({ min:new THREE.Vector3(x-0.2,0,z-0.2), max:new THREE.Vector3(x+0.2,5.9,z+0.2) });
  return group;
}
