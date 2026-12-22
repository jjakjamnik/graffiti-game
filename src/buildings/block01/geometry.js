import * as THREE from 'three';
export function box(g,w,h,d,x,y,z,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o}
export function windowUnit(g,m,x,y,z,w=1.38,h=1.48,out=1){box(g,w,h,.14,x,y,z,m.dark);box(g,w-.1,h-.1,.07,x,y,z+out*.045,m.frame);box(g,w-.24,h-.24,.035,x,y,z+out*.085,m.glass);box(g,.045,h-.24,.025,x,y,z+out*.11,m.dark);for(const dx of [-.24,.24])box(g,.035,h-.24,.025,x+dx,y,z+out*.115,m.frame);box(g,w+.12,.1,.24,x,y-h/2-.055,z+out*.045,m.sill);box(g,w+.08,.075,.08,x,y+h/2+.035,z+out*.035,m.concrete)}
