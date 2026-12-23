import {box} from './geometry.js';

export function stairwells(g,m,d,fh,floors,mods){
  for(const x of mods){
    // Compact horizontal landing windows, repeated consistently on each floor.
    for(let f=1;f<floors;f++){
      const y=f*fh+fh*.58,z=d/2+.085;
      box(g,1.02,.86,.18,x,y,z,m.dark);
      box(g,.82,.66,.075,x,y,z+.105,m.frame);
      box(g,.68,.52,.035,x,y,z+.155,m.glassDark);
      box(g,.045,.56,.035,x,y,z+.18,m.frame);
      box(g,.72,.045,.035,x,y,z+.18,m.frame);
      box(g,1.08,.10,.24,x,y-.49,z+.05,m.sill);
    }

    const z=d/2+.13;
    // Deep entrance recess and broad, worn concrete surround.
    box(g,2.35,2.62,.34,x,1.37,z,m.dark);
    box(g,1.98,2.38,.14,x,1.34,z+.20,m.detailConcrete);

    // Correctly proportioned metal door: the atlas already contains its
    // wired-glass window, handle, lock, hinges and lower protective plate.
    box(g,1.18,2.12,.075,x,1.30,z+.30,m.door);

    // Concrete canopy and two entrance steps.
    box(g,2.62,.20,1.08,x,2.72,z+.48,m.detailConcrete);
    box(g,2.38,.055,.86,x,2.59,z+.48,m.dark);
    box(g,2.18,.16,.78,x,.10,z+.42,m.detailConcrete);
    box(g,1.92,.14,.48,x,.25,z+.28,m.sill);

    // Period analog intercom, using the photographed atlas panel.
    box(g,.33,.46,.075,x-1.10,1.48,z+.30,m.intercom);

    // Faded numbered plaque.
    box(g,.34,.24,.055,x-1.10,2.02,z+.30,m.plaque);

    // Six separate mailboxes; each receives the single-mailbox atlas crop.
    box(g,.72,.58,.09,x+1.12,1.52,z+.30,m.metal);
    for(let r=0;r<3;r++)for(let c=0;c<2;c++){
      const bx=x+.96+c*.32, by=1.70-r*.18;
      box(g,.30,.145,.035,bx,by,z+.37,m.mailbox);
    }
  }
}