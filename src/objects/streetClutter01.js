import * as THREE from 'three';

// Small reusable street furniture and loose props for the 1990s estate.
function addBox(g,w,h,d,x,y,z,material) {
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material); m.position.set(x,y,z); g.add(m); return m;
}
function place(scene,g,x,z,rotation=0) { g.position.set(x,0,z); g.rotation.y=rotation; scene.add(g); return g; }

export function addStreetBin01(scene,x,z,rotation=0) {
  const g=new THREE.Group();
  const metal=new THREE.MeshLambertMaterial({color:0x53615a});
  const dark=new THREE.MeshLambertMaterial({color:0x303a35});
  const rim=new THREE.MeshLambertMaterial({color:0x747c72});
  addBox(g,0.62,0.95,0.62,0,0.52,0,metal);
  addBox(g,0.70,0.10,0.70,0,1.02,0,rim);
  addBox(g,0.34,0.06,0.34,0,1.10,0,dark);
  addBox(g,0.40,0.10,0.04,0,0.78,0.32,dark);
  return place(scene,g,x,z,rotation);
}

export function addNewspaperStand01(scene,x,z,rotation=0) {
  const g=new THREE.Group();
  const green=new THREE.MeshLambertMaterial({color:0x315b45});
  const cream=new THREE.MeshLambertMaterial({color:0xd9d0b9});
  const glass=new THREE.MeshLambertMaterial({color:0x9eb7b4,transparent:true,opacity:0.45});
  addBox(g,1.35,1.35,0.62,0,0.82,0,green);
  addBox(g,1.18,0.78,0.035,0,0.88,0.33,glass);
  addBox(g,1.42,0.12,0.72,0,1.55,0,cream);
  for(let i=0;i<4;i++) addBox(g,0.18,0.48,0.05,-0.43+i*0.28,0.88,0.37,
    new THREE.MeshLambertMaterial({color:[0xb45b45,0xd1b96d,0x71899a,0x9b9b80][i]}));
  return place(scene,g,x,z,rotation);
}

export function addWoodenCrates01(scene,x,z,rotation=0) {
  const g=new THREE.Group();
  const wood=new THREE.MeshLambertMaterial({color:0x806344});
  const dark=new THREE.MeshLambertMaterial({color:0x4c3b2b});
  for(let i=0;i<3;i++) {
    const px=(i-1)*0.58, py=i===1?0.34:0.18;
    addBox(g,0.55,0.36,0.48,px,py,0,wood);
    for(let j=0;j<3;j++) addBox(g,0.04,0.30,0.025,px-0.18+j*0.18,py,0.25,dark);
  }
  return place(scene,g,x,z,rotation);
}

export function addBicycleRack01(scene,x,z,rotation=0) {
  const g=new THREE.Group();
  const metal=new THREE.MeshLambertMaterial({color:0x555d59});
  for(let i=0;i<3;i++) {
    const arch=new THREE.Mesh(new THREE.TorusGeometry(0.38,0.045,6,12,Math.PI),metal);
    arch.rotation.z=Math.PI; arch.position.set((i-1)*0.9,0.42,0); g.add(arch);
  }
  return place(scene,g,x,z,rotation);
}

export function addMailbox01(scene,x,z,rotation=0) {
  const g=new THREE.Group();
  const red=new THREE.MeshLambertMaterial({color:0x9b332e});
  const dark=new THREE.MeshLambertMaterial({color:0x343b37});
  const brass=new THREE.MeshLambertMaterial({color:0xb39b62});
  addBox(g,0.72,0.86,0.38,0,1.35,0,red);
  addBox(g,0.42,0.045,0.035,0,1.56,0.205,dark);
  addBox(g,0.20,0.05,0.035,0,1.15,0.205,brass);
  addBox(g,0.12,1.0,0.12,0,0.50,0,dark);
  addBox(g,0.50,0.10,0.42,0,0.06,0,dark);
  return place(scene,g,x,z,rotation);
}

export function addOldBicycle01(scene,x,z,rotation=0) {
  const g=new THREE.Group();
  const rubber=new THREE.MeshLambertMaterial({color:0x242927});
  const frame=new THREE.MeshLambertMaterial({color:0x6a7770});
  const metal=new THREE.MeshLambertMaterial({color:0x969b91});
  for(const px of [-0.62,0.62]) {
    const wheel=new THREE.Mesh(new THREE.TorusGeometry(0.43,0.045,6,18),rubber);
    wheel.rotation.y=Math.PI/2; wheel.position.set(px,0.48,0); g.add(wheel);
    const hub=new THREE.Mesh(new THREE.SphereGeometry(0.075,7,5),metal);
    hub.position.set(px,0.48,0); g.add(hub);
  }
  const rod=(a,b,r=0.035,mat=frame)=>{
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);
    const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,delta.length(),6),mat);
    m.position.copy(start).add(end).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize()); g.add(m);
  };
  rod([-0.62,0.48,0],[0,0.48,0]);
  rod([0,0.48,0],[0.35,0.88,0]);
  rod([0.35,0.88,0],[-0.25,0.88,0]);
  rod([-0.25,0.88,0],[-0.62,0.48,0]);
  rod([0.35,0.88,0],[0.62,0.48,0]);
  rod([0.35,0.88,0],[0.34,1.02,0],0.045,metal);
  rod([-0.25,0.88,0],[-0.38,0.98,0],0.045,metal);
  addBox(g,0.28,0.06,0.20,-0.38,1.04,0,frame);
  return place(scene,g,x,z,rotation);
}
