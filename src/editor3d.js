import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import defaultMap from '../maps/osiedle-polnoc-mapa.json';
import asphaltUrl from '../assets/textures/asphalt.svg';
import sidewalkUrl from '../assets/textures/sidewalk.svg';
import grassUrl from '../assets/textures/grass.svg';
const surfaceTextureLoader = new THREE.TextureLoader();
const surfaceTextures = {
 grass: surfaceTextureLoader.load(grassUrl),
 asphalt: surfaceTextureLoader.load(asphaltUrl),
 sidewalk: surfaceTextureLoader.load(sidewalkUrl)
};
for (const texture of Object.values(surfaceTextures)) {
 texture.wrapS = THREE.RepeatWrapping; texture.wrapT = THREE.RepeatWrapping;
 texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 8;
}
const GRID=4, view=document.querySelector('#view');
const defs={
 block:{name:'Blok mieszkalny',cat:'buildings',w:60,d:10,h:14,color:0xa8a69a},
 tower:{name:'Wieżowiec Europa',cat:'buildings',w:42,d:12,h:30,color:0x9ca5a5},
 netto:{name:'NETTO',cat:'buildings',w:28,d:20,h:6,color:0xd9d3bd},
 pharmacy:{name:'Apteka',cat:'buildings',w:12,d:9,h:4,color:0xd7d1bd},
 grocery:{name:'Sklep spożywczy',cat:'buildings',w:10,d:8,h:4,color:0xb9a17c},
 greengrocer:{name:'Warzywniak',cat:'buildings',w:9,d:8,h:3.5,color:0xa5ad83},
 liquor:{name:'Monopolowy',cat:'buildings',w:9,d:8,h:3.5,color:0x9b8a78},
 zabka:{name:'Żabka · EASTER EGG',cat:'buildings',w:10,d:8,h:4,color:0x76a65d,unique:true},
 school:{name:'Szkoła',cat:'buildings',w:42,d:28,h:9,color:0xb7b2a1},
 church:{name:'Kościół',cat:'buildings',w:28,d:20,h:16,color:0xb9b09d},
 postoffice:{name:'Poczta',cat:'buildings',w:18,d:12,h:5,color:0xc9bca5},
 shop:{name:'Sklep osiedlowy',cat:'buildings',w:10,d:8,h:4,color:0xb9a17c},
 kiosk:{name:'Kiosk RUCH',cat:'buildings',w:4,d:3,h:3,color:0x477653},
 garage:{name:'Garaż',cat:'buildings',w:10,d:7,h:3,color:0x858b88},
 bridge:{name:'Most',cat:'buildings',w:32,d:10,h:2.5,color:0x777e7a},
 dumpster:{name:'Kontener zielony metalowy',cat:'infrastructure',w:2.6,d:1.4,h:1.5,color:0x315e45},
 concretebin:{name:'Kosz betonowy mały',cat:'infrastructure',w:0.65,d:0.65,h:0.9,color:0x8c8d86},
 mailbox:{name:'Skrzynka Poczty Polskiej',cat:'infrastructure',w:0.55,d:0.45,h:1.25,color:0xb8242e},
 phonebooth:{name:'Budka telefoniczna granatowa',cat:'infrastructure',w:1.3,d:1.2,h:2.5,color:0x172d58},
 electricbox:{name:'Skrzynka elektryczna · UWAGA',cat:'infrastructure',w:0.9,d:0.55,h:1.65,color:0x858984},
 roadSign:{name:'Znak drogowy',cat:'infrastructure',w:0.5,d:0.5,h:2.2,color:0x858b8a},
 streetSign:{name:'Znak z nazwą ulicy',cat:'infrastructure',w:0.6,d:0.6,h:2.7,color:0x244f78},
 lamp:{name:'Latarnia',cat:'props',w:0.5,d:0.5,h:6,color:0x424844},
 bench:{name:'Ławka',cat:'props',w:2,d:0.7,h:0.9,color:0x71543b},
 car:{name:'Samochód',cat:'props',w:1.8,d:4,h:1.5,color:0xa94d3d},
 tree:{name:'Drzewo',cat:'props',w:3,d:3,h:7,color:0x47764b},
 bin:{name:'Śmietnik',cat:'props',w:0.8,d:0.8,h:1,color:0x52615b},
 playground:{name:'Plac zabaw',cat:'props',w:12,d:12,h:2,color:0xc9b17a},
 grass:{name:'Trawnik · pole 4 m',cat:'surfaces',w:4,d:4,h:0.08,color:0x899875,surface:true},
 asphalt:{name:'Asfalt · pole 4 m',cat:'surfaces',w:4,d:4,h:0.08,color:0x666c68,surface:true},
 sidewalk:{name:'Chodnik · pole 4 m',cat:'surfaces',w:4,d:4,h:0.08,color:0xc1bcae,surface:true},
 dirt:{name:'Ziemia · pole 4 m',cat:'surfaces',w:4,d:4,h:0.08,color:0xa48d6a,surface:true}
};
const scene=new THREE.Scene();scene.background=new THREE.Color(0xaeb8b3);scene.fog=new THREE.Fog(0xaeb8b3,180,520);
const camera=new THREE.PerspectiveCamera(55,1,.1,1000);camera.position.set(230,220,260);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;view.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xe8eee6,0x64645b,2));
const sun=new THREE.DirectionalLight(0xffe5c2,2.1);sun.position.set(-80,140,70);sun.castShadow=true;scene.add(sun);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(600,600),new THREE.MeshStandardMaterial({color:0x929b87,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.06;ground.receiveShadow=true;scene.add(ground);
const grid=new THREE.GridHelper(600,150,0x526253,0x788574);grid.position.y=.01;scene.add(grid);
const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,0,0);controls.enableDamping=true;controls.maxPolarAngle=Math.PI*.48;controls.update();
const ray=new THREE.Raycaster(),mouse=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),hitPoint=new THREE.Vector3();
const objects=[],allMeshes=[],surfaceBatchMeshes=[],items=[],undoStack=[];let active='block',selected=null,ghost=null,ghostBox=null,ghostValid=false,ghostX=0,ghostZ=0,ghostRotation=0,drag=null;
function mat(color,roughness=.88){return new THREE.MeshStandardMaterial({color,roughness})}
function box(g,x,y,z,w,h,d,c){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m}
function addWindow(g,x,y,z,w=.75,h=1.05){box(g,x,y,z,w,h,.07,0x526c70);box(g,x,y+.02,z+.045,w*.82,h*.82,.025,0x91a7a5)}
function createModel(type,label='ULICA'){
 const d=defs[type],g=new THREE.Group(),w=d.w,dep=d.d,h=d.h,c=d.color;
 if(d.surface){box(g,0,.01,0,w,.06,dep,c);return g}
 if(['block','tower','netto','pharmacy','grocery','greengrocer','liquor','zabka','school','church','postoffice','shop','kiosk','garage'].includes(type)){
  box(g,0,h/2,0,w,h,dep,c);box(g, h*.0,h+.08,0,w+.2,.16,dep+.2,0x656a64);
  if(type==='church'){const roof= new THREE.Mesh(new THREE.ConeGeometry(4,8,4),mat(0x756b5e));roof.position.set(0,h+4,0);roof.rotation.y=Math.PI/4;g.add(roof);box(g,0,h+2,0,3,4,3,0xaaa18e)}
  if(type==='school'){for(let x=-w/2+3;x<w/2-2;x+=4)for(let y=2;y<h-1;y+=2.6)addWindow(g,x,y,dep/2+.05,1.2,1.2)}
  else if(type==='block'||type==='tower'){for(let x=-w/2+2;x<w/2-1;x+=3.2)for(let y=2;y<h-1;y+=2.7){addWindow(g,x,y,dep/2+.05,1.1,1.3);addWindow(g,x,y,-dep/2-.05,1.1,1.3)}}
  else {for(let x=-w/2+1.5;x<w/2-1;x+=3)addWindow(g,x,Math.min(2.4,h*.58),dep/2+.06,1.5,1.5);box(g,0,h*.45,dep/2+.11,Math.min(w*.65,8),.45,.12,type==='netto'?0x1c4d9a:type==='zabka'?0x238a42:type==='pharmacy'?0x2d9d59:type==='postoffice'?0xb52a30:0xe1d7b8)}
  if(type==='garage')box(g,0,1.3,dep/2+.08,w*.7,2.3,.12,0x464d4b);
  if(type==='zabka')box(g,0,h+.35,0,w*.7,.4,dep*.7,0x1f8a43);
 }else if(type==='dumpster'){box(g,0,h*.48,0,w,h*.9,dep,c);box(g,0,h,0,w+.12,.16,dep+.12,0x234a38);for(let z=-dep/2+.2;z<dep/2;z+=.22)box(g,0,.3,z,w*.94,.035,.025,0x78907d)}
 else if(type==='concretebin'){box(g,0,h/2,0,w,h,dep,c);box(g,0,h-.06,0,w+.08,.12,dep+.08,0x6d706a);box(g,0,h*.78,0,w*.55,.08,dep*.55,0x363a36)}
 else if(type==='mailbox'){box(g,0,h/2,0,w,h,dep,c);box(g,0,h*.72,dep/2+.012,w*.55,.06,.025,0x222222);box(g,0,h*.88,dep/2+.02,w*.65,.05,.025,0xf2e5d6)}
 else if(type==='phonebooth'){box(g,0,h/2,0,w,h,dep,c);for(const x of [-w*.42,w*.42])box(g,x,h/2,dep/2+.04,.07,h*.88,.08,0x9aa9b5);box(g,0,h*.55,dep/2+.06,w*.65,h*.5,.05,0x8da6b1);box(g,0,.1,dep/2+.07,w*.72,.18,.05,0x17233c)}
 else if(type==='electricbox'){box(g,0,h/2,0,w,h,dep,c);box(g,0,h*.48,dep/2+.02,w*.68,.48,.035,0x30332f);const warn=new THREE.Mesh(new THREE.PlaneGeometry(.42,.42),new THREE.MeshBasicMaterial({color:0xf0d42d,side:THREE.DoubleSide}));warn.position.set(0,h*.68,dep/2+.045);g.add(warn);const skull=box(g,0,h*.48,dep/2+.05,.18,.18,.03,0xf0d42d);skull.userData.warning=true}
 else if(type==='roadSign'){box(g,0,h/2,0,.08,h,.08,0x686f6c);const sign=box(g,0,h-.38,0,.72,.72,.08,0xc83b32);box(g,0,h-.38,.05,.54,.54,.025,0xf0eee5)}
 else if(type==='streetSign'){box(g,0,h/2,0,.09,h,.09,0x555c58);box(g,0,2.1,0,2.6,.48,.12,0x244f78);const canvas=document.createElement('canvas');canvas.width=768;canvas.height=144;const ctx=canvas.getContext('2d');ctx.fillStyle='#244f78';ctx.fillRect(0,0,768,144);ctx.strokeStyle='#f0eee4';ctx.lineWidth=8;ctx.strokeRect(5,5,758,134);ctx.fillStyle='#fff';ctx.font='bold 66px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('ul. '+String(label||'ULICA').toUpperCase(),384,74,730);const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;const face=new THREE.Mesh(new THREE.PlaneGeometry(2.48,.44),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));face.position.set(0,2.1,.07);g.add(face)}
 else if(type==='bridge'){box(g,0,.7,0,w,1.4,dep,c);for(const x of [-w*.42,w*.42])box(g,x,1.6,0,.5,1.8,dep,0x777d78);for(let x=-w/2+1;x<w/2;x+=2)box(g,x,2.6,0,.12,.12,dep,0xb7b8ae)}
 else if(type==='lamp'){box(g,0,h/2,0,.12,h,.12,c);box(g,.55,h-.25,0,1.2,.12,.12,c);box(g,1.05,h-.3,0,.35,.2,.3,0xe8d79b)}
 else if(type==='bench'){box(g,0,.48,0,w,.12,dep,c);for(const x of [-w*.38,w*.38])box(g,x,.24,0,.12,.48,dep*.75,0x444941);for(let y=.62;y<1.05;y+=.18)box(g,0,y,-dep*.42,w,.12,.12,c)}
 else if(type==='car'){box(g,0,.65,0,w*.9,.7,dep,c);box(g,0,1.15,-.15,w*.72,.55,dep*.48,0x52696b);for(const x of [-w*.4,w*.4])for(const z of [-dep*.3,dep*.3]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,.16,12),mat(0x222725));wheel.rotation.z=Math.PI/2;wheel.position.set(x,.35,z);g.add(wheel)}}
 else if(type==='tree'){const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,h*.48,7),mat(0x70543a));trunk.position.y=h*.24;g.add(trunk);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(w*.48,1),mat(c));crown.position.y=h*.7;crown.scale.y=1.2;crown.castShadow=true;g.add(crown)}
 else if(type==='bin'){box(g,0,h/2,0,w,h,dep,c);box(g,0,h,0,w+.08,.1,dep+.08,0x343b37)}
 else if(type==='playground'){box(g,0,.08,0,w,.16,dep,0xc9b17a);for(const x of [-3,3])box(g,x,1,0,.15,2,.15,0x66845d);box(g,0,2,0,6,.15,.15,0x66845d)}
 return g;
}
function makeItem(type,x,z,rotation=0,id=null,label=null){
 const d=defs[type],itemId=id||crypto.randomUUID();
 items.push({id:itemId,type,x,z,rotation,...(type==='streetSign'?{label:label||'ULICA'}:{})});
 if(d.surface)return null;
 const g=createModel(type,label);g.position.set(x+d.w/2,0,z+d.d/2);g.rotation.y=-rotation*Math.PI/2;g.userData.type=type;g.userData.itemId=itemId;scene.add(g);allMeshes.push(g);objects.push(g);return g;
}
function clearSurfaceBatches(){for(const mesh of surfaceBatchMeshes)scene.remove(mesh);surfaceBatchMeshes.length=0}
function rebuildSurfaceBatches(){
 clearSurfaceBatches();
 for(const type of ['grass','asphalt','sidewalk','dirt']){
  const d=defs[type],tiles=items.filter(it=>it.type===type);if(!tiles.length)continue;
  const texture=surfaceTextures[type];
  if(texture){const tiled=texture.clone();tiled.wrapS=THREE.RepeatWrapping;tiled.wrapT=THREE.RepeatWrapping;tiled.repeat.set(1,1);tiled.needsUpdate=true;}
  const surfaceMaterial=texture?new THREE.MeshStandardMaterial({map:texture,roughness:1}):mat(d.color);
  const mesh=new THREE.InstancedMesh(new THREE.PlaneGeometry(d.w,d.d),surfaceMaterial,tiles.length);
  const matrix=new THREE.Matrix4(),rotation=new THREE.Matrix4().makeRotationX(-Math.PI/2);
  tiles.forEach((it,i)=>{matrix.makeTranslation(it.x+d.w/2,.045,it.z+d.d/2);matrix.multiply(rotation);mesh.setMatrixAt(i,matrix)});
  mesh.instanceMatrix.needsUpdate=true;mesh.receiveShadow=true;mesh.castShadow=false;mesh.renderOrder=2;scene.add(mesh);surfaceBatchMeshes.push(mesh);
 }
}
function saveUndo(){undoStack.push(items.map(i=>({...i})));if(undoStack.length>100)undoStack.shift();updateUndoButton()}
function updateUndoButton(){const b=document.querySelector('#undo');if(b)b.disabled=!undoStack.length}
function undo(){if(!undoStack.length)return;const previous=undoStack.pop();for(const g of [...allMeshes])scene.remove(g);objects.length=0;allMeshes.length=0;clearSurfaceBatches();items.length=0;for(const it of previous)makeItem(it.type,it.x,it.z,it.rotation,it.id,it.label||null);rebuildSurfaceBatches();select(null);refresh();updateUndoButton();document.querySelector('#state').textContent='COFNIĘTO OSTATNIĄ ZMIANĘ'}
function syncItem(g){const it=items.find(i=>i.id===g.userData.itemId),d=defs[it.type];it.x=g.position.x-d.w/2;it.z=g.position.z-d.d/2;it.rotation=((Math.round(-g.rotation.y/(Math.PI/2))%4)+4)%4}
function select(g){selected=g;document.querySelector('#active-name').textContent=g?defs[g.userData.type].name:'Wybierz obiekt';document.querySelector('#active-size').textContent=g?defs[g.userData.type].w+' × '+defs[g.userData.type].d+' m · wys. '+defs[g.userData.type].h+' m':'—';if(g){const box3=new THREE.BoxHelper(g,0xffd66e);scene.add(box3);if(window.selectionBox)scene.remove(window.selectionBox);window.selectionBox=box3}else if(window.selectionBox){scene.remove(window.selectionBox);window.selectionBox=null}}
function refresh(){document.querySelector('#count').textContent='OBIEKTY: '+items.length}
function footprint(type,rotation){const d=defs[type];return Math.abs(rotation%2)===1?{w:d.d,d:d.w}:{w:d.w,d:d.d}}
function overlaps(type,x,z,rotation,ignore=null){const d=defs[type];if(d.surface)return false;const a=footprint(type,rotation),cx=x+d.w/2,cz=z+d.d/2;return items.some(it=>{if(it.id===ignore||defs[it.type].surface)return false;const b=footprint(it.type,it.rotation||0),bx=it.x+defs[it.type].w/2,bz=it.z+defs[it.type].d/2;return Math.abs(cx-bx)<(a.w+b.w)/2-.02&&Math.abs(cz-bz)<(a.d+b.d)/2-.02})}
function setGhost(type){if(ghost){scene.remove(ghost);ghost=null}if(ghostBox){scene.remove(ghostBox);ghostBox=null}ghost=createModel(type,type==='streetSign'?(document.querySelector('#street-name')?.value||'ULICA'):'ULICA');ghost.traverse(o=>{if(o.isMesh){const ghostMat=m=>{const c=m.clone();c.transparent=true;c.opacity=.42;c.depthWrite=false;return c};o.material=Array.isArray(o.material)?o.material.map(ghostMat):ghostMat(o.material)}});ghost.userData.type=type;scene.add(ghost);ghostBox=new THREE.BoxHelper(ghost,0x55e58a);ghostBox.material.depthTest=false;ghostBox.material.transparent=true;ghostBox.material.opacity=.95;ghostBox.renderOrder=999;scene.add(ghostBox);ghost.visible=false}
function updateGhost(p){if(!ghost||!p)return;const d=defs[active];ghostX=Math.round((p.x-d.w/2)/GRID)*GRID;ghostZ=Math.round((p.z-d.d/2)/GRID)*GRID;ghostRotation=ghostRotation%4;ghost.position.set(ghostX+d.w/2,.025,ghostZ+d.d/2);ghost.rotation.y=-ghostRotation*Math.PI/2;ghost.visible=true;ghostValid=!overlaps(active,ghostX,ghostZ,ghostRotation)&&!(d.unique&&items.some(i=>i.type===active));ghostBox.update();ghostBox.material.color.set(ghostValid?0x55e58a:0xff4b4b);document.querySelector('#coords').textContent='X: '+Math.round(ghostX+d.w/2)+' · Z: '+Math.round(ghostZ+d.d/2)+(ghostValid?'':' · KOLIZJA')}
function placeGhost(){if(!ghost||!ghost.visible)return;if(!ghostValid){document.querySelector('#state').textContent='NIE MOŻNA POSTAWIĆ — KOLIZJA LUB LIMIT OBIEKTU';return}saveUndo();const g=makeItem(active,ghostX,ghostZ,ghostRotation,null,active==='streetSign'?(document.querySelector('#street-name').value||'ULICA'):null);if(defs[active].surface)rebuildSurfaceBatches();select(g);refresh();document.querySelector('#state').textContent='DODANO: '+defs[active].name}
function load(data){undoStack.length=0;updateUndoButton();for(const g of [...allMeshes])scene.remove(g);objects.length=0;allMeshes.length=0;clearSurfaceBatches();items.length=0;selected=null;for(const it of data.items||[]){if(!defs[it.type])continue;makeItem(it.type,it.x,it.z,it.rotation||0,it.id,it.label||null)}rebuildSurfaceBatches();refresh();select(null);document.querySelector('#state').textContent='WCZYTANO '+items.length+' ELEMENTÓW'}
function exportJSON(){const data={name:"OSIEDLE PÓŁNOC 98' — projekt 3D",version:2,grid:GRID,items:items.map(i=>({...i}))};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='osiedle-polnoc-3d.json';a.click();URL.revokeObjectURL(a.href);document.querySelector('#state').textContent='WYEKSPORTOWANO JSON'}
async function loadDefault(){try{load(defaultMap)}catch(e){document.querySelector('#state').textContent='NIE UDAŁO SIĘ WCZYTAĆ MAPY';console.error(e)}}
function buildCatalog(){for(const [type,d] of Object.entries(defs)){const parent=document.querySelector('#'+d.cat),b=document.createElement('button');b.textContent=d.name;b.className=d.unique?'unique':'';b.addEventListener('click',()=>{active=type;ghostRotation=0;document.querySelectorAll('.items button').forEach(x=>x.classList.remove('active'));b.classList.add('active');document.querySelector('#active-name').textContent=d.name;document.querySelector('#active-size').textContent=d.w+' × '+d.d+' m · wys. '+d.h+' m';select(null);setGhost(type)});parent.appendChild(b)}}
buildCatalog();setGhost(active);document.querySelector('#street-name').addEventListener('input',()=>{if(active==='streetSign'){const p=pointFromLast;setGhost(active);if(p)updateGhost(p)}});document.querySelector('#load-map').addEventListener('click',loadDefault);document.querySelector('#export-map').addEventListener('click',exportJSON);document.querySelector('#import-file').addEventListener('change',async e=>{const f=e.target.files[0];if(f)load(JSON.parse(await f.text()))});
document.querySelector('#rotate').addEventListener('click',()=>{if(selected)rotateSelected();else{ghostRotation=(ghostRotation+1)%4;const p=pointFromLast; if(p)updateGhost(p)}});document.querySelector('#delete').addEventListener('click',deleteSelected);document.querySelector('#undo').addEventListener('click',undo);document.querySelector('#clear-selection').addEventListener('click',()=>select(null));
function rotateSelected(){if(selected){saveUndo();selected.rotation.y-=Math.PI/2;syncItem(selected);select(selected)}}
let pointFromLast=null;
function deleteSelected(){if(!selected)return;saveUndo();const id=selected.userData.itemId;scene.remove(selected);objects.splice(objects.indexOf(selected),1);allMeshes.splice(allMeshes.indexOf(selected),1);items.splice(items.findIndex(i=>i.id===id),1);select(null);refresh()}
function point(e){const r=renderer.domElement.getBoundingClientRect();mouse.x=(e.clientX-r.left)/r.width*2-1;mouse.y=-(e.clientY-r.top)/r.height*2+1;ray.setFromCamera(mouse,camera);return ray.intersectObject(ground)[0]?.point||null}
renderer.domElement.addEventListener('pointerdown',e=>{if(e.button!==0)return;const r=renderer.domElement.getBoundingClientRect();mouse.x=(e.clientX-r.left)/r.width*2-1;mouse.y=-(e.clientY-r.top)/r.height*2+1;ray.setFromCamera(mouse,camera);const hits=ray.intersectObjects(objects,true);let root=hits.length?hits[0].object:null;while(root&&!root.userData.itemId)root=root.parent;if(root){select(root);drag={g:root,offset:null,moved:false};controls.enabled=false;const p=point(e);if(p)drag.offset=new THREE.Vector3(root.position.x-p.x,0,root.position.z-p.z)}else{const p=point(e);if(p){updateGhost(p);placeGhost()}}});
renderer.domElement.addEventListener('pointermove',e=>{const p=point(e);pointFromLast=p;if(p&&!drag)updateGhost(p);if(drag&&p){if(!drag.moved){saveUndo();drag.moved=true}drag.g.position.x=p.x+drag.offset.x;drag.g.position.z=p.z+drag.offset.z;syncItem(drag.g);if(window.selectionBox)window.selectionBox.update()}});
window.addEventListener('pointerup',()=>{if(drag){drag=null;controls.enabled=true;document.querySelector('#state').textContent='ZMIANY W PROJEKCIE'}});window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='r'){if(selected)rotateSelected();else{ghostRotation=(ghostRotation+1)%4;if(pointFromLast)updateGhost(pointFromLast)}}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo()}if(e.key==='Delete'||e.key==='Backspace')deleteSelected();if(e.key==='Escape')select(null)});
function resize(){const w=view.clientWidth,h=view.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}new ResizeObserver(resize).observe(view);resize();loadDefault();
function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera)}animate();
