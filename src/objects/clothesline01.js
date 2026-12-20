import * as THREE from 'three';
export function addClothesline01(scene, colliders, x, z, rotation=0) {
 const g=new THREE.Group(), metal=new THREE.MeshLambertMaterial({color:0x65736d}), rust=new THREE.MeshLambertMaterial({color:0x76513a});
 const rod=(a,b,r=0.045)=>{const d=new THREE.Vector3().subVectors(b,a),m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),8),metal);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());g.add(m);};
 for(const px of [-2.0,2.0]) {rod(new THREE.Vector3(px,0.08,-1.3),new THREE.Vector3(px,2.25,-1.3));rod(new THREE.Vector3(px,2.25,-1.3),new THREE.Vector3(px,2.25,1.3));rod(new THREE.Vector3(px,0.08,1.3),new THREE.Vector3(px,2.25,1.3));}
 for(let i=0;i<7;i++) rod(new THREE.Vector3(-2,2.25,-1.3+i*.43),new THREE.Vector3(2,2.25,-1.3+i*.43),0.025);
 rod(new THREE.Vector3(-2,2.25,-1.3),new THREE.Vector3(2,2.25,-1.3),0.04);
 // Small rusty collars give the frame a used, old-estate feel.
 for(const px of [-2,2]){const m=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.09,8),rust);m.position.set(px,2.25,-1.3);g.add(m);}
 g.position.set(x,0,z);g.rotation.y=rotation;scene.add(g);
 colliders.push({min:new THREE.Vector3(x-2.2,0,z-1.5),max:new THREE.Vector3(x+2.2,2.4,z+1.5)});
 return g;
}
