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

    const z=d/2+.13;
    box(g,2.35,2.62,.34,x,1.37,z,m.dark);
    box(g,1.98,2.38,.14,x,1.34,z+.20,m.detailConcrete);

    // Single metal entrance door, set slightly back into the concrete portal.
    box(g,1.18,2.12,.075,x,1.30,z+.30,m.door);

    box(g,2.62,.20,1.08,x,2.72,z+.48,m.detailConcrete);
    box(g,2.38,.055,.86,x,2.59,z+.48,m.dark);
    box(g,2.18,.16,.78,x,.10,z+.42,m.detailConcrete);
    box(g,1.92,.14,.48,x,.25,z+.28,m.sill);

    // Intercom is mounted beside the door, close to the wall rather than
    // standing out as a large separate block. Small backing plate + panel.
    box(g,.30,.48,.035,x+.79,1.48,z+.285,m.dark);
    box(g,.235,.405,.035,x+.79,1.48,z+.325,m.intercom);

    // Number plaque centered above the entrance.
    box(g,.42,.20,.045,x,2.57,z+.34,m.dark);
    box(g,.34,.135,.025,x,2.57,z+.375,m.plaque);

    // Mailboxes moved onto the side wall of the stairwell, facing outward.
    // A single mounting board makes them read as a wall-mounted installation.
    const sideX=x+1.19, sideZ=d/2-.18;
    const board=box(g,.075,.88,.92,sideX,1.48,sideZ,m.dark);
    board.rotation.y=Math.PI/2;
    for(let r=0;r<3;r++)for(let c=0;c<2;c++){
      const bx=sideX+.045, by=1.76-r*.27, bz=sideZ-.22+c*.44;
      const mailbox=box(g,.31,.235,.035,bx,by,bz,m.mailbox);
      mailbox.rotation.y=Math.PI/2;
    }
  }
}