import {box} from './geometry.js';

export function stairwells(g,m,d,fh,floors,mods){
  for(const x of mods){
    // Small, horizontal landing windows with a deep, shadowed reveal.
    for(let f=1;f<floors;f++){
      const y=f*fh+fh*.58,z=d/2+.085;
      box(g,1.02,.86,.18,x,y,z,m.dark);
      box(g,.82,.66,.075,x,y,z+.105,m.frame);
      box(g,.68,.52,.035,x,y,z+.155,m.glassDark);
      // Simple period-appropriate frame divisions.
      box(g,.045,.56,.035,x,y,z+.18,m.frame);
      box(g,.72,.045,.035,x,y,z+.18,m.frame);
      box(g,1.08,.10,.24,x,y-.49,z+.05,m.sill);
    }

    const z=d/2+.13;
    // Recessed entrance with a thick, worn concrete surround.
    box(g,2.35,2.62,.34,x,1.37,z,m.dark);
    box(g,1.98,2.38,.14,x,1.34,z+.20,m.detailConcrete);
    box(g,1.68,2.16,.075,x,1.30,z+.30,m.door);
    // Narrow wired-glass vision panel in the old metal door.
    box(g,.42,1.48,.035,x-.48,1.34,z+.36,m.glassDark);
    box(g,.045,1.55,.035,x-.48,1.34,z+.39,m.frame);
    box(g,.045,1.55,.035,x-.06,1.34,z+.39,m.frame);
    box(g,.46,.045,.035,x-.27,1.34,z+.39,m.frame);
    // Door lower metal kick plate and handle.
    box(g,.48,.30,.035,x+.48,.48,z+.36,m.metal);
    box(g,.045,.28,.055,x+.53,1.12,z+.40,m.concrete);
    box(g,.055,.18,.07,x+.57,1.13,z+.45,m.metal);

    // Flat concrete canopy, underside and two worn entrance steps.
    box(g,2.62,.20,1.08,x,2.72,z+.48,m.detailConcrete);
    box(g,2.38,.055,.86,x,2.59,z+.48,m.dark);
    box(g,2.18,.16,.78,x,.10,z+.42,m.detailConcrete);
    box(g,1.92,.14,.48,x,.25,z+.28,m.sill);

    // Old intercom panel on the left side of the entrance.
    box(g,.22,.46,.075,x-1.10,1.48,z+.30,m.intercom);
    box(g,.13,.10,.025,x-1.10,1.62,z+.35,m.glassDark);
    for(let i=0;i<6;i++){
      box(g,.035,.035,.025,x-1.14+(i%2)*.08,1.48-Math.floor(i/2)*.09,z+.36,m.frame);
    }
    box(g,.07,.07,.025,x-1.10,1.25,z+.36,m.concrete);

    // Faded stairwell number plaque above the intercom.
    box(g,.34,.22,.055,x-1.10,2.02,z+.30,m.plaque);
    box(g,.26,.13,.025,x-1.10,2.02,z+.34,m.plaque);

    // Six individual old metal mailboxes mounted beside the door.
    box(g,.58,.82,.09,x+1.12,1.42,z+.30,m.metal);
    for(let r=0;r<3;r++)for(let c=0;c<2;c++){
      const bx=x+.98+c*.28, by=1.68-r*.25;
      box(g,.245,.21,.035,bx,by,z+.37,m.mailbox);
      box(g,.17,.025,.02,bx,by+.045,z+.395,m.concrete);
      box(g,.035,.025,.02,bx+.065,by-.045,z+.395,m.frame);
    }
  }
}