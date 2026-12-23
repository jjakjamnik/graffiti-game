import * as THREE from 'three';
export function box(g,w,h,d,x,y,z,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o}

export function windowUnit(g,m,x,y,z,w=1.48,h=1.08,out=1){
  // Deep, dark concrete reveal like the recessed PVC windows in the reference block.
  box(g,w+.16,h+.16,.18,x,y,z,m.dark);
  const face=z+out*.105;
  const pane=new THREE.Mesh(new THREE.PlaneGeometry(w-.16,h-.16),m.glass);
  pane.position.set(x,y,z+out*.102);
  pane.rotation.y=out<0?Math.PI:0;
  pane.renderOrder=2;
  g.add(pane);

  // White PVC outer frame, two opening leaves and a slim horizontal rail.
  const fw=.075, fd=.075;
  box(g,w,fw,fd,x,y+h/2-fw/2,face,m.frame);
  box(g,w,fw,fd,x,y-h/2+fw/2,face,m.frame);
  box(g,fw,h,fd,x-w/2+fw/2,y,face,m.frame);
  box(g,fw,h,fd,x+w/2-fw/2,y,face,m.frame);
  box(g,.055,h-.14,fd,x,y,face+out*.012,m.frame);
  box(g,w-.14,.035,fd,x,y-.08,face+out*.014,m.frame);

  // Subtle inner glazing reflection and concrete sill/cap details.
  const reflection=new THREE.Mesh(new THREE.PlaneGeometry((w-.30)*.42,(h-.30)*.72),new THREE.MeshBasicMaterial({color:0x9ba9a9,transparent:true,opacity:.18,side:THREE.DoubleSide,depthWrite:false}));
  reflection.position.set(x-w*.20,y+h*.04,face+out*.016);
  reflection.rotation.y=out<0?Math.PI:0;
  reflection.renderOrder=3;
  g.add(reflection);
  box(g,w+.18,.105,.25,x,y-h/2-.055,z+out*.045,m.sill);
  box(g,w+.10,.065,.09,x,y+h/2+.035,z+out*.035,m.concrete);
}
