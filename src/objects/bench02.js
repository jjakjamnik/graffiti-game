import * as THREE from 'three';
export function addBench02(scene, colliders, x, z, rotation=0) {
 const g=new THREE.Group(), wood=new THREE.MeshLambertMaterial({color:0x66513a}), metal=new THREE.MeshLambertMaterial({color:0x34433d});
 const b=(w,h,d,px,py,pz,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(px,py,pz);g.add(o);};
 for(let i=0;i<4;i++) b(2.0,0.09,0.16,0,0.52, -0.24+i*0.16,wood);
 for(const x0 of [-0.78,0.78]) { b(0.12,0.48,0.62,x0,0.27,0,metal); b(0.12,0.58,0.10,x0,0.80,-0.23,metal); b(0.12,0.58,0.10,x0,0.80,0.23,metal); b(0.12,0.10,0.55,x0,1.02,0,metal); }
 g.position.set(x,0,z);g.rotation.y=rotation;scene.add(g);
 const c=Math.abs(Math.cos(rotation)),s=Math.abs(Math.sin(rotation));
 colliders.push({min:new THREE.Vector3(x-(1.15*c+0.8*s)/2,0,z-(0.8*c+1.15*s)/2),max:new THREE.Vector3(x+(1.15*c+0.8*s)/2,1.15,z+(0.8*c+1.15*s)/2)});
 return g;
}
