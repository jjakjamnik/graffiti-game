import * as THREE from 'three';

export function addStreetNameSign01(scene, colliders, x, z, rotation = 0, label = 'ULICA') {
  const group = new THREE.Group();
  const metal = new THREE.MeshLambertMaterial({ color: 0x555d59 });
  const blue = new THREE.MeshLambertMaterial({ color: 0x244f78 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055,0.07,2.65,8),metal);
  pole.position.y=1.325; group.add(pole);
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.55,0.48,0.10),blue);
  board.position.set(0,2.12,0); group.add(board);
  const canvas=document.createElement('canvas'); canvas.width=768; canvas.height=144;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#244f78'; ctx.fillRect(0,0,768,144);
  ctx.strokeStyle='#f0eee4'; ctx.lineWidth=8; ctx.strokeRect(5,5,758,134);
  ctx.fillStyle='#fff'; ctx.font='bold 64px Arial'; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText('ul. '+String(label||'ULICA').toUpperCase(),384,74,730);
  const texture=new THREE.CanvasTexture(canvas); texture.colorSpace=THREE.SRGBColorSpace;
  const face=new THREE.Mesh(new THREE.PlaneGeometry(2.48,0.42),new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide}));
  face.position.set(0,2.12,0.057); group.add(face);
  group.position.set(x,0,z); group.rotation.y=rotation; scene.add(group);
  colliders.push({min:new THREE.Vector3(x-0.12,0,z-0.12),max:new THREE.Vector3(x+0.12,2.7,z+0.12)});
  return group;
}
