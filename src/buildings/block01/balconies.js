import {box} from './geometry.js';

// Four continuous balcony stacks, with concrete slabs and dark steel railings.
export function balconies(g,m,d,fh){
  const chosen=[[-22.5,5.25],[-7.5,-5.25],[7.5,5.25],[22.5,-5.25]];
  for(const [c,o] of chosen){
    const x=c+o;
    for(let f=1;f<5;f++){
      const y=f*fh+.18,z=d/2+.72;
      box(g,2.25,.18,1.42,x,y,z,m.concrete);
      // Front railing: top and bottom horizontal bars with evenly spaced uprights.
      box(g,2.25,.075,.075,x,y+1.02,z+.66,m.metal);
      box(g,2.25,.055,.055,x,y+.16,z+.66,m.metal);
      for(const side of [-1,1]){
        const sx=x+side*1.08;
        box(g,.06,.06,1.35,sx,y+1.02,z,m.metal);
        box(g,.05,.05,1.35,sx,y+.16,z,m.metal);
        for(let p=0;p<=3;p++)box(g,.045,.96,.045,sx,y+.52,z-.62+p*.41,m.metal);
      }
      for(let p=-2;p<=2;p++)box(g,.045,.96,.045,x+p*.52,y+.52,z+.66,m.metal);
    }
  }
}
