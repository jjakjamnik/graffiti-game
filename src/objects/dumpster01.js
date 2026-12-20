import * as THREE from 'three';

// Large old green communal metal dumpster with several separate top lids.
export function addDumpster01(scene, colliders, x, z, rotation = 0) {
  const group = new THREE.Group();
  const green = new THREE.MeshLambertMaterial({color:0x315b3c});
  const faded = new THREE.MeshLambertMaterial({color:0x52704d});
  const dark = new THREE.MeshLambertMaterial({color:0x28362d});
  const rust = new THREE.MeshLambertMaterial({color:0x76513a});
  const box=(w,h,d,px,py,pz,mat)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(px,py,pz);group.add(m);return m;};
  // Main steel container body and reinforced corners.
  box(3.0,1.48,1.42,0,0.82,0,green);
  box(3.06,0.10,1.48,0,1.60,0,dark);
  for(const px of [-1.43,1.43]) for(const pz of [-0.64,0.64]) box(0.12,1.56,0.12,px,0.82,pz,faded);
  // Four distinct hinged lids, with visible handles.
  for(let i=0;i<4;i++){
    const px=-1.125+i*0.75;
    box(0.70,0.10,1.34,px,1.70,0,faded);
    box(0.22,0.055,0.10,px,1.78,0.50,dark);
  }
  // Front panels, lifting mechanism and a few restrained rust marks.
  for(const px of [-0.72,0,0.72]) box(0.045,0.72,0.025,px,0.78,0.725,dark);
  box(0.50,0.08,0.035,0,0.35,0.75,rust);
  box(0.32,0.05,0.035,1.05,1.10,0.75,rust);
  for(const px of [-1.0,1.0]) box(0.12,0.16,0.10,px,0.16,0,dark);
  group.position.set(x,0,z); group.rotation.y=rotation; scene.add(group);
  const c=Math.abs(Math.cos(rotation)),s=Math.abs(Math.sin(rotation));
  const hx=(3.15*c+1.55*s)/2,hz=(1.55*c+3.15*s)/2;
  colliders.push({min:new THREE.Vector3(x-hx,0,z-hz),max:new THREE.Vector3(x+hx,1.9,z+hz)});
  return group;
}
