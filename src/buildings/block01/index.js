import * as THREE from 'three';
import {materials} from './materials.js';
import {facade} from './facade.js';
import {stairwells} from './stairwell.js';
import {balconies} from './balconies.js';
import {roof} from './roof.js';
export function addBlock01(scene,colliders,x,z,width=15,depth=10,rotation=0,facadeColor=0x9b9d9b,streetName='Północna'){const g=new THREE.Group(),fh=2.8,floors=5,h=fh*floors,m=materials(facadeColor);const mods=facade(g,m,width,depth,h,fh,floors);stairwells(g,m,depth,fh,floors,mods,streetName);balconies(g,m,depth,fh);roof(g,m,width,depth,h);g.position.set(x,0,z);g.rotation.y=rotation;scene.add(g);const c=Math.abs(Math.cos(rotation)),s=Math.abs(Math.sin(rotation)),hx=(width*c+depth*s)/2+.18,hz=(depth*c+width*s)/2+.18;colliders.push({min:new THREE.Vector3(x-hx,0,z-hz),max:new THREE.Vector3(x+hx,h+1.2,z+hz)});return g}
