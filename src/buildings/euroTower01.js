import * as THREE from 'three';

// Ten-storey prefabricated slab tower inspired by late-20th-century coastal estates.
export function addEuroTower01(scene,colliders,x,z,width=42,depth=12,rotation=0,facadeColor=0xa4a6a2,estateName='OSIEDLE EUROPA') {
  const group=new THREE.Group();
  const floorH=2.8, floors=10, height=floorH*floors;
  const facade=new THREE.MeshLambertMaterial({color:facadeColor});
  const pale=new THREE.MeshLambertMaterial({color:0xc2c0b4});
  const concrete=new THREE.MeshLambertMaterial({color:0x858982});
  const glass=new THREE.MeshLambertMaterial({color:0x526a72});
  const darkGlass=new THREE.MeshLambertMaterial({color:0x344c53});
  const metal=new THREE.MeshLambertMaterial({color:0x444b49});
  const door=new THREE.MeshLambertMaterial({color:0x46534e});
  const box=(w,h,d,px,py,pz,mat)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(px,py,pz);group.add(m);return m;};
  box(width,height-0.35,depth,0,height/2+0.18,0,facade);
  box(width+0.15,0.6,depth+0.15,0,0.3,0,concrete);
  for(let f=1;f<floors;f++) box(width+0.12,0.1,depth+0.12,0,f*floorH,0,pale);
  // Repeated narrow window rhythm on both long facades.
  for(let f=0;f<floors;f++) {
    const y=f*floorH+1.55;
    for(let i=0;i<12;i++) {
      const px=-width/2+2.1+i*3.45;
      box(1.45,1.65,0.09,px,y,depth/2+0.055,pale);
      box(1.25,1.45,0.035,px,y,depth/2+0.11,glass);
      box(1.45,1.65,0.09,px,y,-depth/2-0.055,pale);
      box(1.25,1.45,0.035,px,y,-depth/2-0.11,glass);
      if(f>0 && i%3===0) {
        box(1.65,0.12,0.95,px,y-0.77,depth/2+0.55,concrete);
        box(1.65,0.07,0.07,px,y+0.18,depth/2+0.98,metal);
        for(let p=-1;p<=1;p++) box(0.045,0.9,0.045,px+p*0.72,y-0.25,depth/2+0.98,metal);
      }
    }
  }
  // Stairwell strip and a distinctive entry portal.
  box(2.2,height-0.8,0.16,-width/2+1.4,height/2,depth/2+0.1,concrete);
  box(1.55,2.25,0.1,-width/2+1.4,1.35,depth/2+0.18,door);
  box(2.0,0.16,1.0,-width/2+1.4,2.6,depth/2+0.45,concrete);
  // Estate-name board above the entrance.
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#244f78';ctx.fillRect(0,0,512,96);
  ctx.strokeStyle='#e8e4d7';ctx.lineWidth=6;ctx.strokeRect(4,4,504,88);
  ctx.fillStyle='#fff';ctx.font='bold 43px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(estateName,256,49);
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
  const plate=new THREE.Mesh(new THREE.PlaneGeometry(5.2,0.98),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));
  plate.position.set(-width/2+1.4,3.35,depth/2+0.19);group.add(plate);
  box(width+0.35,0.25,depth+0.35,0,height+0.05,0,concrete);
  box(width+0.2,0.55,0.22,0,height+0.42,depth/2-0.08,pale);
  box(width+0.2,0.55,0.22,0,height+0.42,-depth/2+0.08,pale);
  group.position.set(x,0,z);group.rotation.y=rotation;scene.add(group);
  const c=Math.abs(Math.cos(rotation)),s=Math.abs(Math.sin(rotation));
  const halfX=(width*c+depth*s)/2+0.2,halfZ=(depth*c+width*s)/2+0.2;
  colliders.push({min:new THREE.Vector3(x-halfX,0,z-halfZ),max:new THREE.Vector3(x+halfX,height+1,z+halfZ)});
  return group;
}
