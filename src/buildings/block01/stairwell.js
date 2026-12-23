import {box} from './geometry.js';
export function stairwells(g,m,d,fh,floors,mods){
  for(const x of mods){
    // Compact horizontal landing windows start above the entrance level.
    // The ground-floor opening is occupied by the stairwell entrance.
    for(let f=1;f<floors;f++){
      const y=f*fh+fh*.58,z=d/2+.085;
      box(g,.92,.78,.16,x,y,z,m.dark);
      box(g,.72,.58,.07,x,y,z+.095,m.glassDark);
      box(g,.78,.055,.04,x,y,z+.145,m.frame);
      box(g,.055,.62,.04,x,y,z+.145,m.frame);
      box(g,.035,.58,.035,x-.18,y,z+.15,m.concrete);
      box(g,.035,.58,.035,x+.18,y,z+.15,m.concrete);
      box(g,1.02,.09,.22,x,y-.45,z+.04,m.sill);
    }
    const z=d/2+.13;
    // Recessed entrance surround, heavy concrete portal and glazed door.
    box(g,2.25,2.55,.30,x,1.35,z,m.dark);
    box(g,1.82,2.30,.12,x,1.30,z+.19,m.concrete);
    box(g,1.55,2.08,.07,x,1.27,z+.27,m.door);
    box(g,.48,1.72,.035,x-.46,1.30,z+.32,m.glassDark);
    box(g,.045,1.72,.03,x-.46,1.30,z+.35,m.frame);
    // Flat concrete canopy and entrance step.
    box(g,2.5,.18,1,x,2.68,z+.48,m.concrete);
    box(g,2.15,.18,.72,x,.12,z+.4,m.concrete);
    // Small stairwell number plaque and old-style intercom.
    box(g,.28,.48,.07,x+1.18,1.55,z+.28,m.base);
    for(let i=0;i<4;i++)box(g,.16,.045,.025,x+1.18,1.68-i*.09,z+.33,m.frame);
    box(g,.1,.1,.05,x+.55,1.22,z+.38,m.metal);
  }
}