import {box,windowUnit} from './geometry.js';
export function facade(g,m,w,d,h,fh,floors){
  box(g,w,h-.35,d,0,h/2+.18,0,m.facade);
  box(g,w+.12,.55,d+.12,0,.28,0,m.base);
  for(let f=0;f<floors;f++){
    const y=f*fh;
    box(g,w+.18,.10,d+.18,0,y,0,m.dark);
    box(g,w+.12,.055,d+.12,0,y+.075,0,m.concrete);
  }
  // Front and rear: panel joints and subtle edge highlights.
  for(const side of [-1,1]){
    const z=side*(d/2+.055);
    for(let x=-w/2+3.6;x<w/2;x+=3.6){
      box(g,.045,h-.7,.05,x,h/2,z,m.dark);
      box(g,.018,h-.7,.055,x+.06,h/2,z,m.light);
    }
    for(let y=1.4;y<h-1;y+=fh)box(g,w-.2,.025,.025,0,y,z+side*.012,m.dark);
  }
  // End walls: show the same prefabricated concrete-panel construction.
  for(const side of [-1,1]){
    const x=side*(w/2+.055);
    for(let zz=-d/2+2.5;zz<d/2;zz+=2.5){
      box(g,.05,h-.7,.045,x,h/2,zz,m.dark);
      box(g,.055,h-.7,.018,x+side*.012,h/2,zz+.055,m.light);
    }
    for(let y=1.4;y<h-1;y+=fh){
      box(g,.05,.035,d-.2,x,y,0,m.dark);
      box(g,.055,.018,d-.2,x+side*.012,y+.055,0,m.light);
    }
    // A few shorter panel joints add scale to the exposed gable wall.
    for(let zz=-d/2+1.25;zz<d/2;zz+=2.5){
      for(let y=fh*.5;y<h;y+=fh)box(g,.025,.025,.025,x+side*.018,y,zz,m.concrete);
    }
  }
  const mods=[-22.5,-7.5,7.5,22.5];
  for(let f=1;f<floors;f++){
    const y=f*fh+1.48;
    for(const c of mods)for(const off of [-5.25,-1.75,1.75,5.25]){
      windowUnit(g,m,c+off,y,d/2+.075);
      windowUnit(g,m,c+off,y,-d/2-.075,1.38,1.48,-1);
    }
  }
  return mods;
}