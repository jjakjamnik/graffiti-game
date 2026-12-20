import * as THREE from 'three';

// Wooden neighborhood notice board. One paper is deliberately reserved for a future easter egg.
export function addNoticeBoard01(scene, colliders, x, z, rotation = 0) {
  const group=new THREE.Group();
  const wood=new THREE.MeshLambertMaterial({color:0x76543a});
  const edge=new THREE.MeshLambertMaterial({color:0x493728});
  const paper=new THREE.MeshLambertMaterial({color:0xe6dfc9});
  const box=(w,h,d,px,py,pz,mat)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(px,py,pz);group.add(m);return m;};
  // Two timber posts and a framed wooden board.
  for(const px of [-1.0,1.0]) box(0.13,2.45,0.14,px,1.22,0,edge);
  box(2.35,1.38,0.16,0,1.85,0,wood);
  box(2.13,1.16,0.035,0,1.85,0.105,edge);
  box(2.02,1.05,0.025,0,1.85,0.13,paper);
  // Three notices and one small mystery note reserved for the game's easter egg.
  const makePaper=(w,h,px,py,label,small=false)=>{
    const canvas=document.createElement('canvas');canvas.width=256;canvas.height=small?256:320;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#e8e1ce';ctx.fillRect(0,0,256,canvas.height);
    ctx.fillStyle='#292a25';ctx.textAlign='center';ctx.font='bold 22px Arial';ctx.fillText(label,128,42);
    ctx.font='16px Arial';ctx.fillText(small?'...':'OGŁOSZENIE OSIEDLOWE',128,82);
    ctx.fillStyle='#777064';for(let i=0;i<4;i++)ctx.fillRect(32,112+i*34,192,2);
    const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));
    m.position.set(px,py,0.155);group.add(m);
  };
  makePaper(0.55,0.72,-0.68,1.86,'ZEBRANIE');
  makePaper(0.55,0.72,0.0,1.86,'ODDAM');
  makePaper(0.55,0.72,0.68,1.86,'PRACA');
  makePaper(0.28,0.38,0.78,2.40,'???',true);
  // Small metal pins.
  const pin=new THREE.MeshLambertMaterial({color:0x9b3029});
  for(const px of [-0.88,-0.68,-0.48,-0.1,0.1,0.48,0.68,0.88]) {
    const m=new THREE.Mesh(new THREE.SphereGeometry(0.035,8,6),pin);m.position.set(px,2.17,0.18);group.add(m);
  }
  group.position.set(x,0,z);group.rotation.y=rotation;scene.add(group);
  const c=Math.abs(Math.cos(rotation)),s=Math.abs(Math.sin(rotation));
  const hx=(2.5*c+0.3*s)/2,hz=(0.3*c+2.5*s)/2;
  colliders.push({min:new THREE.Vector3(x-hx,0,z-hz),max:new THREE.Vector3(x+hx,2.5,z+hz)});
  return group;
}
