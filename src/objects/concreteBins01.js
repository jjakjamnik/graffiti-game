import * as THREE from 'three';
export function addConcreteBins01(scene, colliders, x, z, rotation=0, count=2) {
 const g=new THREE.Group(), concrete=new THREE.MeshLambertMaterial({color:0x888a82}), dark=new THREE.MeshLambertMaterial({color:0x555b56});
 for(let i=0;i<count;i++){const bx=(i-(count-1)/2)*1.25;
  const body=new THREE.Mesh(new THREE.BoxGeometry(1.05,0.95,0.95),concrete);body.position.set(bx,0.48,0);g.add(body);
  const lip=new THREE.Mesh(new THREE.BoxGeometry(1.12,0.12,1.02),dark);lip.position.set(bx,1.0,0);g.add(lip);
  const hole=new THREE.Mesh(new THREE.BoxGeometry(0.65,0.035,0.55),new THREE.MeshLambertMaterial({color:0x303632}));hole.position.set(bx,1.07,0);g.add(hole);
 }
 g.position.set(x,0,z);g.rotation.y=rotation;scene.add(g);
 const width=count*1.25, c=Math.abs(Math.cos(rotation)),s=Math.abs(Math.sin(rotation));
 colliders.push({min:new THREE.Vector3(x-(width*c+1.1*s)/2,0,z-(1.1*c+width*s)/2),max:new THREE.Vector3(x+(width*c+1.1*s)/2,1.2,z+(1.1*c+width*s)/2)});
 return g;
}
