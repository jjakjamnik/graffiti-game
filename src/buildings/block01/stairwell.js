import {box} from './geometry.js';

export function stairwells(g,m,d,fh,floors,mods){
  for(const x of mods){
    for(let f=1;f<floors;f++){
      const y=f*fh+fh*.58,z=d/2+.085;
      box(g,1.02,.86,.18,x,y,z,m.dark);
      box(g,.82,.66,.075,x,y,z+.105,m.frame);
      box(g,.68,.52,.035,x,y,z+.155,m.glassDark);
      box(g,.045,.56,.035,x,y,z+.18,m.frame);
      box(g,.72,.045,.035,x,y,z+.18,m.frame);
      box(g,1.08,.10,.24,x,y-.49,z+.05,m.sill);
    }
    // Covered vestibule with side walls and a projecting flat canopy.
    const wallZ=d/2+.78;
    box(g,.18,2.55,1.62,x-1.30,1.30,wallZ,m.detailConcrete);
    box(g,.18,2.55,1.62,x+1.30,1.30,wallZ,m.detailConcrete);
    box(g,2.95,.22,1.92,x,2.66,d/2+.80,m.detailConcrete);
    box(g,2.72,.055,1.70,x,2.525,d/2+.80,m.dark);
    box(g,3.02,.12,.12,x,2.49,d/2+1.72,m.detailConcrete);

    // Recessed entrance door at the back of the sheltered vestibule.
    box(g,1.20,2.12,.075,x,1.28,d/2+.18,m.dark);
    box(g,1.10,2.02,.045,x,1.28,d/2+.235,m.door);
    box(g,2.35,.16,.68,x,.10,d/2+1.20,m.detailConcrete);
    box(g,1.48,.10,.34,x,.22,d/2+.52,m.sill);

    // Intercom on the inner face of the right-hand wall.
    box(g,.045,.48,.30,x+.98,1.48,d/2+.32,m.dark);
    box(g,.045,.405,.235,x+.94,1.48,d/2+.32,m.intercom);

    // Stairwell number moved down to eye level on the outside-facing
    // surface of the left entrance cheek.
    box(g,.045,.25,.48,x-1.405,1.78,d/2+1.36,m.dark);
    box(g,.035,.18,.39,x-1.435,1.78,d/2+1.36,m.plaque);

    // Six mailboxes mounted on the sheltered inside face of the left wall.
    box(g,.08,.92,1.02,x-1.19,1.48,d/2+.80,m.dark);
    for(let r=0;r<3;r++)for(let c=0;c<2;c++){
      box(g,.055,.235,.40,x-1.13,1.76-r*.27,d/2+.55+c*.50,m.mailbox);
    }
  }
}
