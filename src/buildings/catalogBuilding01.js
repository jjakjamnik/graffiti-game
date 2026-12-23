import * as THREE from 'three';

const dimensions={
 netto:[28,20,6],grocery:[10,8,4],greengrocer:[9,8,3.5],liquor:[9,8,3.5],
 zabka:[10,8,4],school:[42,28,9],church:[28,20,11],postoffice:[18,12,5],shop:[10,8,4],
 cinema:[18,10,5.5],restaurant:[14,9,4.2],cafe:[12,8,3.8]
};
const labels={netto:'NETTO',grocery:'SPOŻYWCZY',greengrocer:'WARZYWA',liquor:'MONOPOLOWY',zabka:'ŻABKA',school:'SZKOŁA PODSTAWOWA',church:'KOŚCIÓŁ',postoffice:'POCZTA',shop:'SKLEP',cinema:'KINO',restaurant:'RESTAURACJA',cafe:'KAWIARNIA'};
const colors={netto:0xd5d0c2,grocery:0xb8a88c,greengrocer:0x9ca77f,liquor:0x968577,zabka:0x9aab79,school:0xb9b4a4,church:0xb9b09d,postoffice:0xc9bca5,shop:0xb9a17c,cinema:0x9b8978,restaurant:0xb5a18a,cafe:0xc1b39b};

export function addCatalogBuilding01(scene,colliders,x,z,rotation=0,type='shop'){
 const [w,d,h]=dimensions[type]||dimensions.shop,g=new THREE.Group();
 const wall=new THREE.MeshLambertMaterial({color:colors[type]||0xb9a17c});
 const trim=new THREE.MeshLambertMaterial({color:0x6d7069});
 const glass=new THREE.MeshLambertMaterial({color:0x597176,side:THREE.DoubleSide});
 const dark=new THREE.MeshLambertMaterial({color:0x3e4541});
 const paint=color=>new THREE.MeshLambertMaterial({color});
 const box=(bw,bh,bd,px,py,pz,material)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,bd),material);m.position.set(px,py,pz);g.add(m);return m;};
 box(w,h,d,0,h/2,0,wall);box(w+.35,.18,d+.35,0,h+.08,0,trim);
 // Repeated windows and a clearly visible front entrance.
 const windowCount=type==='school'?9:Math.max(2,Math.floor(w/3.2));
 for(let i=0;i<windowCount;i++){
  const px=-w/2+1.8+i*((w-3.6)/Math.max(1,windowCount-1));
  if(Math.abs(px)<1.2&&type!=='school')continue;
  const wy=type==='school'?5.2:Math.min(2.0,h*.52);
  box(type==='school'?1.5:1.55,type==='school'?1.5:1.45,.08,px,wy,d/2+.05,trim);
  box(type==='school'?1.28:1.34,type==='school'?1.28:1.25,.035,px,wy,d/2+.10,glass);
 }
 if(type!=='school'&&type!=='church'){
  box(1.25,2.25,.12,0,1.15,d/2+.06,dark);
  box(1.0,2.0,.04,0,1.15,d/2+.13,glass);
 }
 // Store fascia / school plaque.
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=144;
 const ctx=canvas.getContext('2d');
 const signColor=type==='netto'?'#174b8b':type==='zabka'?'#238347':type==='postoffice'?'#a52e32':type==='pharmacy'?'#246b49':'#6b4c37';
 ctx.fillStyle=signColor;ctx.fillRect(0,0,768,144);
 ctx.fillStyle='#f5f0df';ctx.font='bold 64px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(labels[type]||'SKLEP',384,74,730);
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w-1,12),Math.min(1.2,h*.22)),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));
 sign.position.set(0,h-.75,d/2+.13);g.add(sign);
 if(type==='church'){
  const roof=new THREE.Mesh(new THREE.ConeGeometry(11,5,4),new THREE.MeshLambertMaterial({color:0x756b5e}));
  roof.position.set(0,h+2.3,0);roof.rotation.y=Math.PI/4;g.add(roof);
  box(4.2,12,4.2,-9,6.0,d/2-3,wall);
  const spire=new THREE.Mesh(new THREE.ConeGeometry(2.3,5,4),new THREE.MeshLambertMaterial({color:0x62584d}));
  spire.position.set(-9,14.5,d/2-3);spire.rotation.y=Math.PI/4;g.add(spire);
  box(.18,2.2,.18,-9,18,d/2-3,trim);box(1.0,.16,.16,-9,18.3,d/2-3,trim);
 }
 if(type==='school'){
  box(5.5,.7,.25,0,h-.9,d/2+.16,paint(0x8c4d35));
 }
 // Distinctive late-1990s town-centre facades.
 if(type==='cinema'){
  box(12,1.35,.42,0,h-.15,d/2+.32,paint(0x6e2928));
  box(10.8,.72,.08,0,h-.12,d/2+.56,new THREE.MeshBasicMaterial({color:0xf2d58a}));
  // Poster cases flanking the entrance (original fictional film artwork, no real titles).
  for(const px of [-7.2,7.2]){
   box(1.45,2.0,.16,px,2.05,d/2+.18,paint(0x302c28));
   box(1.18,1.72,.05,px,2.05,d/2+.28,new THREE.MeshBasicMaterial({color:px<0?0x9a5540:0x496a72}));
  }
  box(2.4,.28,.75,0,.14,d/2+.55,paint(0x77736a));
 }else if(type==='restaurant'){
  box(8,.72,.55,0,h-.55,d/2+.3,paint(0x75452f));
  for(let i=0;i<8;i++) box(.48,.72,.08,-1.68+i*.48,h-.55,d/2+.6,paint(i%2?0xe8d7b6:0x9d4b3b));
  box(1.8,.22,.7,0,.11,d/2+.45,paint(0x77736a));
 }else if(type==='cafe'){
  box(7,.5,.5,0,h-.48,d/2+.3,paint(0x536b67));
  box(1.8,.2,.65,0,.1,d/2+.42,paint(0x77736a));
  // Two small pavement tables and round tops.
  for(const px of [-3.8,3.8]){
   box(.12,.72,.12,px,.36,d/2+1.35,paint(0x51483c));
   const top=new THREE.Mesh(new THREE.CylinderGeometry(.62,.62,.12,12),new THREE.MeshLambertMaterial({color:0xd7c6a5}));
   top.position.set(px,.76,d/2+1.35);g.add(top);
  }
 }
 g.position.set(x,0,z);g.rotation.y=rotation;scene.add(g);
 const c=Math.abs(Math.cos(rotation)),s=Math.abs(Math.sin(rotation));
 const hx=(w*c+d*s)/2+.25,hz=(d*c+w*s)/2+.25;
 colliders.push({min:new THREE.Vector3(x-hx,0,z-hz),max:new THREE.Vector3(x+hx,h+7,z+hz)});
 return g;
}
