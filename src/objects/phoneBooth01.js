import * as THREE from 'three';

// Compact public telephone booth inspired by Polish street furniture of the 1990s.
export function addPhoneBooth01(scene, colliders, x, z, rotation = 0) {
  const group = new THREE.Group();
  const red = new THREE.MeshLambertMaterial({color:0x9d302b});
  const dark = new THREE.MeshLambertMaterial({color:0x373d3a});
  const glass = new THREE.MeshLambertMaterial({color:0xb8d0ca,transparent:true,opacity:0.30,side:THREE.DoubleSide});
  const phone = new THREE.MeshLambertMaterial({color:0xd6c6a0});
  const box=(w,h,d,px,py,pz,mat)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(px,py,pz);group.add(m);return m;};
  box(1.35,0.12,1.25,0,0.06,0,dark);
  box(1.22,2.28,1.12,0,1.25,0,red);
  // Glazed front and side panels; the front remains visually readable.
  box(0.92,1.82,0.035,0,1.35,0.57,glass);
  box(0.035,1.82,0.88,-0.60,1.35,0,glass);
  box(0.035,1.82,0.88,0.60,1.35,0,glass);
  box(0.88,0.08,0.08,0,2.20,0.60,dark);
  box(0.38,0.62,0.12,-0.30,1.25,0.52,phone);
  box(0.18,0.06,0.04,-0.30,1.49,0.60,dark);
  box(0.09,0.20,0.05,-0.30,1.26,0.61,dark);
  box(0.06,0.28,0.05,-0.30,1.05,0.61,dark);
  // Small roof cap and side service panel.
  box(1.42,0.12,1.32,0,2.47,0,dark);
  box(0.38,0.32,0.035,0.30,1.72,0.59,red);
  group.position.set(x,0,z); group.rotation.y=rotation; scene.add(group);
  const c=Math.abs(Math.cos(rotation)),s=Math.abs(Math.sin(rotation));
  const hx=(1.42*c+1.32*s)/2,hz=(1.32*c+1.42*s)/2;
  colliders.push({min:new THREE.Vector3(x-hx,0,z-hz),max:new THREE.Vector3(x+hx,2.6,z+hz)});
  return group;
}
