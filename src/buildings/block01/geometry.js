import * as THREE from 'three';
export function box(g,w,h,d,x,y,z,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o}
export function windowUnit(g,m,x,y,z,w=1.55,h=1.27,out=1){
  // Recessed dark reveal behind the real two-leaf PVC window texture.
  box(g,w+.10,h+.10,.14,x,y,z,m.dark);
  const pane=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m.window);
  pane.position.set(x,y,z+out*.085);
  pane.rotation.y=out<0?Math.PI:0;
  pane.renderOrder=2;
  g.add(pane);
  box(g,w+.12,.10,.24,x,y-h/2-.055,z+out*.045,m.sill);
  box(g,w+.08,.075,.08,x,y+h/2+.035,z+out*.035,m.concrete);
}
