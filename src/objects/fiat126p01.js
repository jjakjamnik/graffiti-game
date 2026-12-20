import * as THREE from 'three';

// Parked low-poly Fiat 126p-inspired compact car (original game model).
export function addFiat126p01(scene, colliders, x, z, rotation = 0, color = 0xc7a64b) {
  const group=new THREE.Group();
  const body=new THREE.MeshLambertMaterial({color});
  const dark=new THREE.MeshLambertMaterial({color:0x252b29});
  const glass=new THREE.MeshLambertMaterial({color:0x78949a,transparent:true,opacity:0.58,side:THREE.DoubleSide});
  const chrome=new THREE.MeshLambertMaterial({color:0xb7b9b1});
  const light=new THREE.MeshLambertMaterial({color:0xe9dfbd});
  const red=new THREE.MeshLambertMaterial({color:0x9d302b});
  const box=(w,h,d,px,py,pz,mat)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(px,py,pz);group.add(m);return m;};
  // Rounded-looking compact body made from a few simple low-poly volumes.
  box(3.15,0.72,1.42,0,0.70,0,body);
  box(1.78,0.78,-0.02,0,1.35,-0.10,body);
  box(1.66,0.62,1.16,0,1.39,-0.10,glass);
  box(0.08,0.82,1.5,-1.47,0.78,0,dark);
  box(0.08,0.82,1.5,1.47,0.78,0,dark);
  // Bumpers, lamps and rear/front trim.
  box(0.16,0.18,1.55,0,0.48,0.80,chrome);
  box(0.16,0.18,1.55,0,0.48,-0.80,chrome);
  for(const px of [-1.18,1.18]) { box(0.12,0.22,0.28,px,0.86,0.75,light);box(0.12,0.20,0.25,px,0.84,-0.75,red); }
  // Four dark tires with simple silver hubs.
  for(const px of [-1.0,1.0]) for(const pz of [-0.48,0.48]) {
    const wheel=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.34,0.20,12),dark);
    wheel.rotation.z=Math.PI/2;wheel.position.set(px,0.42,pz);group.add(wheel);
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.15,0.215,10),chrome);
    hub.rotation.z=Math.PI/2;hub.position.set(px+(px<0?-0.11:0.11),0.42,pz);group.add(hub);
  }
  // Simple period-style white registration plates.
  for(const pz of [-0.84,0.84]) {
    const plate=box(0.48,0.16,0.025,0,0.58,pz,light);
    plate.material=light;
  }
  group.position.set(x,0,z);group.rotation.y=rotation;scene.add(group);
  const c=Math.abs(Math.cos(rotation)),s=Math.abs(Math.sin(rotation));
  const hx=(3.4*c+1.75*s)/2,hz=(1.75*c+3.4*s)/2;
  colliders.push({min:new THREE.Vector3(x-hx,0,z-hz),max:new THREE.Vector3(x+hx,1.9,z+hz)});
  return group;
}
