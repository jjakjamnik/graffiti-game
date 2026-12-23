import {box,windowUnit} from './geometry.js';
export function facade(g,m,w,d,h,fh,floors){
  box(g,w,h-.35,d,0,h/2+.18,0,m.facade);
  box(g,w+.12,.55,d+.12,0,.28,0,m.base);
  // Subtle floor joints: one restrained seam at each structural level.
  for(let f=1;f<floors;f++){
    const y=f*fh;
    box(g,w+.10,.045,d+.10,0,y,0,m.dark);
  }
  // Front and rear: fewer, wider prefab panels; no doubled highlight stripes.
  for(const side of [-1,1]){
    const z=side*(d/2+.055);
    for(let x=-w/2+7.2;x<w/2;x+=7.2){
      box(g,.025,h-.7,.035,x,h/2,z,m.concrete);
    }
  }
  // End walls: restrained vertical panel joints only.
  for(const side of [-1,1]){
    const x=side*(w/2+.055);
    for(let zz=-d/2+5;zz<d/2;zz+=5){
      box(g,.035,h-.7,.025,x,h/2,zz,m.concrete);
    }
  }
  const mods=[-22.5,-7.5,7.5,22.5];
  for(let f=1;f<floors;f++){
    const y=f*fh+1.48;
    for(const c of mods)for(const off of [-5.25,-1.75,1.75,5.25]){
      windowUnit(g,m,c+off,y,d/2+.075);
      windowUnit(g,m,c+off,y,-d/2-.075,1.48,1.08,-1);
    }
  }
  return mods;
}