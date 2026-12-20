import * as THREE from 'three';

// Blue street-name plates and a small set of period-style traffic signs.
export function addStreetSigns01(scene, colliders, x, z, rotation = 0, streetA = 'PÓŁNOCNA', streetB = 'KOLEJOWA') {
  const group = new THREE.Group();
  const pole = new THREE.MeshLambertMaterial({color:0x555c58});
  const blue = new THREE.MeshLambertMaterial({color:0x244f78});
  const white = new THREE.MeshLambertMaterial({color:0xf0eee4});
  const red = new THREE.MeshLambertMaterial({color:0xb8322d});
  const box=(w,h,d,px,py,pz,mat)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(px,py,pz);group.add(m);return m;};
  const cylinder=(r,h,px,py,pz,mat)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,8),mat);m.position.set(px,py,pz);group.add(m);return m;};
  cylinder(0.055,2.8,0,1.4,0,pole);
  const makeNamePlate=(label,px,py,pz,rot=0)=>{
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=112;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#244f78';ctx.fillRect(0,0,512,112);
    ctx.strokeStyle='#f0eee4';ctx.lineWidth=7;ctx.strokeRect(5,5,502,102);
    ctx.fillStyle='#fff';ctx.font='bold 54px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('ul. '+label,256,57);
    const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
    const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.75,0.38),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));
    sign.position.set(px,py,pz);sign.rotation.y=rot;group.add(sign);
    box(1.82,0.045,0.045,px,py-0.22,pz,white);
  };
  makeNamePlate(streetA,0,2.35,0.10,0);
  makeNamePlate(streetB,0,1.90,0.10,0);
  // A small red-bordered circular 30 km/h sign on the side of the pole.
  const signBack=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.34,0.055,24),white);
  signBack.rotation.x=Math.PI/2;signBack.position.set(0.48,1.35,0);group.add(signBack);
  const signFace=new THREE.Mesh(new THREE.CircleGeometry(0.29,24),red);
  signFace.position.set(0.48,1.35,0.034);group.add(signFace);
  const inner=new THREE.Mesh(new THREE.CircleGeometry(0.235,24),white);
  inner.position.set(0.48,1.35,0.039);group.add(inner);
  const numberCanvas=document.createElement('canvas');numberCanvas.width=128;numberCanvas.height=128;
  const nctx=numberCanvas.getContext('2d');nctx.fillStyle='#fff';nctx.fillRect(0,0,128,128);
  nctx.fillStyle='#222';nctx.font='bold 58px Arial';nctx.textAlign='center';nctx.textBaseline='middle';nctx.fillText('30',64,66);
  const numberTex=new THREE.CanvasTexture(numberCanvas);numberTex.colorSpace=THREE.SRGBColorSpace;
  const number=new THREE.Mesh(new THREE.PlaneGeometry(0.38,0.38),new THREE.MeshBasicMaterial({map:numberTex,transparent:true,side:THREE.DoubleSide}));
  number.position.set(0.48,1.35,0.045);group.add(number);
  group.position.set(x,0,z);group.rotation.y=rotation;scene.add(group);
  colliders.push({min:new THREE.Vector3(x-0.14,0,z-0.14),max:new THREE.Vector3(x+0.14,2.8,z+0.14)});
  return group;
}
