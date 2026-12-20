import * as THREE from 'three';

// Small Polish neighborhood pharmacy, late-1990s storefront.
// Entrance and display windows face local +Z.
export function addPharmacy01(scene, colliders, x, z, rotation = 0) {
  const g = new THREE.Group();
  const wall = new THREE.MeshLambertMaterial({ color: 0xc9c5b3 });
  const trim = new THREE.MeshLambertMaterial({ color: 0xeee9d8 });
  const glass = new THREE.MeshLambertMaterial({ color: 0x78949a, transparent: true, opacity: 0.62 });
  const dark = new THREE.MeshLambertMaterial({ color: 0x454d49 });
  const green = new THREE.MeshLambertMaterial({ color: 0x286b4b });
  const box = (w,h,d,px,py,pz,mat) => { const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat); m.position.set(px,py,pz); g.add(m); return m; };
  box(9,3.5,7,0,1.75,0,wall);
  box(9.2,0.2,7.2,0,3.55,0,dark);
  box(9.05,0.25,0.14,0,3.25,3.56,trim);
  // Two display windows and recessed entrance.
  box(2.9,1.9,0.08,-2.55,1.85,3.53,trim);
  box(2.68,1.68,0.035,-2.55,1.85,3.59,glass);
  box(2.9,1.9,0.08,1.65,1.85,3.53,trim);
  box(2.68,1.68,0.035,1.65,1.85,3.59,glass);
  box(1.25,2.25,0.12,0,1.15,3.55,green);
  box(1.02,2.02,0.04,0,1.15,3.63,glass);
  box(0.06,2.02,0.04,0.35,1.15,3.66,dark);
  // Green fascia with a clear pharmacy cross and Polish sign.
  const canvas=document.createElement('canvas'); canvas.width=640; canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#f0ead8'; ctx.fillRect(0,0,640,128);
  ctx.fillStyle='#246b49'; ctx.fillRect(0,0,640,12); ctx.fillRect(0,116,640,12);
  ctx.fillStyle='#238451'; ctx.fillRect(28,26,76,76); ctx.fillRect(52,12,28,104); ctx.fillRect(14,50,104,28);
  ctx.fillStyle='#285b43'; ctx.font='bold 76px Arial'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('APTEKA',390,66);
  const tex=new THREE.CanvasTexture(canvas); tex.colorSpace=THREE.SRGBColorSpace;
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(7.5,1.5),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));
  sign.position.set(0,3.0,3.64); g.add(sign);
  // Small projecting green awning and a wall-mounted lamp.
  box(7.8,0.13,0.72,0,2.75,3.85,green);
  box(0.55,0.16,0.18,3.65,2.95,3.62,dark);
  g.position.set(x,0,z); g.rotation.y=rotation; scene.add(g);
  const c=Math.abs(Math.cos(rotation)),s=Math.abs(Math.sin(rotation));
  const hx=(9*c+7*s)/2,hz=(7*c+9*s)/2;
  colliders.push({min:new THREE.Vector3(x-hx,0,z-hz),max:new THREE.Vector3(x+hx,3.8,z+hz)});
  return g;
}
