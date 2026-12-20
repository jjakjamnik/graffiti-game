import * as THREE from 'three';
export function addGarage01(scene, colliders, x, z, rotation = 0, doorColor = 0x858b88) {
  const group = new THREE.Group();
  const wall = new THREE.MeshLambertMaterial({color:0x999b94});
  const roof = new THREE.MeshLambertMaterial({color:0x666b68});
  const door = new THREE.MeshLambertMaterial({color:doorColor});
  const dark = new THREE.MeshLambertMaterial({color:0x454a47});
  const add = (w,h,d,px,py,pz,mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat); m.position.set(px,py,pz); group.add(m); };
  const width=6.2, depth=5.8, height=2.65;
  add(width,height,depth,0,height/2,0,wall);
  add(width+0.18,0.18,depth+0.18,0,height+0.08,0,roof);
  add(4.5,2.05,0.12,0,1.12,depth/2+0.07,door);
  for(let y=0.25;y<2.1;y+=0.28) add(4.42,0.045,0.04,0,y,depth/2+0.16,dark);
  group.position.set(x,0,z); group.rotation.y=rotation; scene.add(group);
  const c=Math.abs(Math.cos(rotation)), s=Math.abs(Math.sin(rotation));
  const hx=(width*c+depth*s)/2+0.12, hz=(depth*c+width*s)/2+0.12;
  colliders.push({min:new THREE.Vector3(x-hx,0,z-hz),max:new THREE.Vector3(x+hx,height,z+hz)});
  return group;
}