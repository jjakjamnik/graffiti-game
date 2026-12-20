import * as THREE from 'three';
export function addSupermarket01(scene, colliders, x, z, rotation = 0) {
  const group=new THREE.Group();
  const wall=new THREE.MeshLambertMaterial({color:0xb8b3a5});
  const trim=new THREE.MeshLambertMaterial({color:0x777a75});
  const glass=new THREE.MeshLambertMaterial({color:0x526b72});
  const sign=new THREE.MeshLambertMaterial({color:0x9b3d2c});
  const add=(w,h,d,px,py,pz,mat)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(px,py,pz);group.add(m);};
  const width=28,depth=18,height=4.2;
  add(width,height,depth,0,height/2,0,wall);
  add(width+0.35,0.22,depth+0.35,0,height+0.12,0,trim);
  for(const px of [-9,-3,3,9]) { add(5.1,2.15,0.12,px,1.75,depth/2+0.08,trim); add(4.82,1.88,0.06,px,1.75,depth/2+0.16,glass); }
  add(2.2,2.35,0.18,0,1.75,depth/2+0.1,trim);
  add(1.92,2.12,0.07,0,1.75,depth/2+0.2,glass);
  add(18,0.72,0.22,0,3.55,depth/2+0.18,sign);
  group.position.set(x,0,z); group.rotation.y=rotation; scene.add(group);
  colliders.push({min:new THREE.Vector3(x-width/2-0.2,0,z-depth/2-0.2),max:new THREE.Vector3(x+width/2+0.2,height+0.3,z+depth/2+0.2)});
  return group;
}