import * as THREE from 'three';

// Reusable low-poly birch or pine for the estate courtyards.
export function addTree01(scene, colliders, x, z, type = 'birch', scale = 1) {
  const group=new THREE.Group();
  const trunk=new THREE.MeshLambertMaterial({color:type==='birch'?0xd2cbb8:0x66503b});
  const darkTrunk=new THREE.MeshLambertMaterial({color:0x49483b});
  const leaves=type==='pine'?new THREE.MeshLambertMaterial({color:0x294b37}):new THREE.MeshLambertMaterial({color:0x54734c});
  const leaves2=new THREE.MeshLambertMaterial({color:type==='pine'?0x365b40:0x6d8959});
  const cylinder=(rt,rb,h,px,py,pz,mat,seg=7)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),mat);m.position.set(px,py,pz);group.add(m);return m;};
  const cone=(r,h,px,py,pz,mat,seg=7)=>{const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,seg),mat);m.position.set(px,py,pz);group.add(m);return m;};
  const ball=(r,px,py,pz,mat)=>{const m=new THREE.Mesh(new THREE.IcosahedronGeometry(r,1),mat);m.position.set(px,py,pz);group.add(m);return m;};
  cylinder(0.20,0.27,3.8,0,1.9,0,trunk);
  if(type==='pine'){
    cone(1.45,2.7,0,4.0,0,leaves);
    cone(1.18,2.5,0,5.35,0,leaves2);
    cone(0.86,2.1,0,6.45,0,leaves);
  } else {
    for(const [px,py,pz,r] of [[0,4.0,0,1.35],[-0.65,4.35,0.15,0.95],[0.65,4.45,-0.1,1.0],[0,4.95,-0.25,0.95]]) ball(r,px,py,pz,leaves);
    for(const [px,py,pz] of [[-0.35,4.3,0.2],[0.45,4.55,-0.2]]) ball(0.62,px,py,pz,leaves2);
    // Distinct pale bark marks help the birch read from a distance.
    for(const py of [0.8,1.55,2.3,3.05]) boxBark(group,py,darkTrunk);
  }
  group.scale.setScalar(scale);group.position.set(x,0,z);scene.add(group);
  const radius=0.28*scale;
  colliders.push({min:new THREE.Vector3(x-radius,0,z-radius),max:new THREE.Vector3(x+radius,4.2*scale,z+radius)});
  return group;
}
function boxBark(group,y,material){
  const m=new THREE.Mesh(new THREE.BoxGeometry(0.205,0.055,0.025),material);m.position.set(0,y,0.14);group.add(m);
}
