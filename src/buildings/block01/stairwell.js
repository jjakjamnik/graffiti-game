import * as THREE from 'three';
import {box} from './geometry.js';

function entranceSign(streetName, number){
  const canvas=document.createElement('canvas');
  canvas.width=512; canvas.height=160;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#d8d2bd'; ctx.fillRect(0,0,512,160);
  ctx.strokeStyle='#55564f'; ctx.lineWidth=9; ctx.strokeRect(5,5,502,150);
  ctx.fillStyle='#292b28'; ctx.textAlign='center';
  ctx.font='bold 64px Arial'; ctx.fillText('UL. '+streetName.toLocaleUpperCase('pl-PL')+' '+number,256,104);
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({map:texture});
}

export function stairwells(g,m,d,fh,floors,mods,streetName='Północna'){
  for(let i=0;i<mods.length;i++){
    const x=mods[i];
    for(let f=1;f<floors;f++){
      const y=f*fh+fh*.58,z=d/2+.085;
      box(g,1.02,.86,.18,x,y,z,m.dark);
      box(g,.82,.66,.075,x,y,z+.105,m.frame);
      box(g,.68,.52,.035,x,y,z+.155,m.glassDark);
      box(g,.045,.56,.035,x,y,z+.18,m.frame);
      box(g,.72,.045,.035,x,y,z+.18,m.frame);
      box(g,1.08,.10,.24,x,y-.49,z+.05,m.sill);
    }
    const wallZ=d/2+.78;
    box(g,.18,2.55,1.62,x-1.30,1.30,wallZ,m.detailConcrete);
    box(g,.18,2.55,1.62,x+1.30,1.30,wallZ,m.detailConcrete);
    box(g,2.95,.22,1.92,x,2.66,d/2+.80,m.detailConcrete);
    box(g,2.72,.055,1.70,x,2.525,d/2+.80,m.dark);
    box(g,3.02,.12,.12,x,2.49,d/2+1.72,m.detailConcrete);

    // Fully paved vestibule and a short paved approach path.
    box(g,2.78,.12,2.05,x,.015,d/2+1.02,m.detailConcrete);
    box(g,2.95,.10,2.70,x,.012,d/2+3.18,m.sill);
    const pathSurface = new THREE.Mesh(new THREE.PlaneGeometry(2.95, 2.70), m.sidewalk);
    pathSurface.rotation.x = -Math.PI / 2;
    pathSurface.position.set(x, .064, d/2+3.18);
    pathSurface.receiveShadow = true;
    g.add(pathSurface);

    box(g,1.20,2.12,.075,x,1.28,d/2+.18,m.dark);
    box(g,1.10,2.02,.045,x,1.28,d/2+.235,m.door);
    box(g,2.35,.16,.68,x,.10,d/2+1.20,m.detailConcrete);
    box(g,1.48,.10,.34,x,.22,d/2+.52,m.sill);

    // Intercom directly beside the door, facing the approach.
    box(g,.28,.46,.045,x+.79,1.47,d/2+.285,m.dark);
    box(g,.22,.38,.025,x+.79,1.47,d/2+.32,m.intercom);

    // Centered combined stairwell number and street-name sign.
    box(g,1.82,.48,.07,x,2.28,d/2+1.795,m.dark);
    box(g,1.70,.38,.025,x,2.28,d/2+1.845,entranceSign(streetName,i+1));

    // Mailboxes on the sheltered inside face of the left wall.
    box(g,.08,.92,1.02,x-1.19,1.48,d/2+.80,m.dark);
    for(let r=0;r<3;r++)for(let c=0;c<2;c++){
      box(g,.055,.235,.40,x-1.13,1.76-r*.27,d/2+.55+c*.50,m.mailbox);
    }
  }
}
