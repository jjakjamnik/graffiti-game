import * as THREE from 'three';

// Reusable modest Polish neighborhood shop, late-1990s low-poly style.
// Local entrance facade faces +Z.
export function addShop01(scene, colliders, x, z, rotation = 0, facadeColor = 0xb7ad98, label = 'SKLEP') {
  const group = new THREE.Group();
  const wall = new THREE.MeshLambertMaterial({ color: facadeColor });
  const trim = new THREE.MeshLambertMaterial({ color: 0xe0d6bf });
  const dark = new THREE.MeshLambertMaterial({ color: 0x4b514c });
  const glass = new THREE.MeshLambertMaterial({ color: 0x78919a, transparent: true, opacity: 0.72 });
  const roof = new THREE.MeshLambertMaterial({ color: 0x777a72 });
  function box(w,h,d,px,py,pz,mat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
    m.position.set(px,py,pz); group.add(m); return m;
  }
  box(10,3.4,7.5,0,1.7,0,wall);
  box(10.2,0.22,7.7,0,3.42,0,roof);
  box(10.1,0.35,0.16,0,3.13,3.82,trim);
  // Broad shop window, display glass and framed entrance.
  box(5.5,1.75,0.10,-1.85,1.85,3.79,trim);
  box(5.25,1.52,0.045,-1.85,1.85,3.86,glass);
  box(0.07,1.52,0.04,-1.85,1.85,3.9,dark);
  box(1.35,2.25,0.12,2.55,1.15,3.82,trim);
  box(1.12,2.02,0.05,2.55,1.15,3.9,glass);
  box(0.06,2.02,0.04,2.55,1.15,3.94,dark);
  box(0.08,0.08,0.08,2.98,1.05,3.99,dark);
  // Simple signboard with a legible shop type.
  const canvas=document.createElement('canvas'); canvas.width=512; canvas.height=96;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#eee5cf'; ctx.fillRect(0,0,512,96);
  ctx.fillStyle='#6b3027'; ctx.font='bold 54px Arial'; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText(label,256,50);
  const tex=new THREE.CanvasTexture(canvas); tex.colorSpace=THREE.SRGBColorSpace;
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(5.4,0.9),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));
  sign.position.set(-0.2,3.13,3.93); group.add(sign);
  // Awnings and a couple of display shapes add visual variety without heavy detail.
  box(5.7,0.12,0.65,-1.8,2.83,4.05,trim);
  for (let i=0;i<4;i++) box(0.45,0.5,0.04,-3.8+i*1.25,1.8,3.93,new THREE.MeshLambertMaterial({color:[0xb7a36c,0x9b604b,0x6d8990,0x9a9b70][i]}));
  group.position.set(x,0,z); group.rotation.y=rotation; scene.add(group);
  const c=Math.abs(Math.cos(rotation)), s=Math.abs(Math.sin(rotation));
  const hx=(10*c+7.5*s)/2, hz=(7.5*c+10*s)/2;
  colliders.push({min:new THREE.Vector3(x-hx,0,z-hz),max:new THREE.Vector3(x+hx,3.6,z+hz)});
  return group;
}
