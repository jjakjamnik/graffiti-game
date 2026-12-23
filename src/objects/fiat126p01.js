import * as THREE from 'three';

// Procedural late-1990s Polish Fiat 126p. Local X axis: front +X, rear -X.
export function addFiat126p01(scene, colliders, x, z, rotation = 0, color = 0xc7a64b) {
  const g = new THREE.Group();
  const material = c => new THREE.MeshLambertMaterial({color:c});
  const bodyMat=material(color), trim=material(0x252825), rubber=material(0x191b1a);
  const chrome=material(0xbfc0b8), glass=new THREE.MeshLambertMaterial({color:0x263b40,side:THREE.DoubleSide});
  const head=material(0xf0e6c9), tail=material(0x9d302b), amber=material(0xd58b32), cabin=material(0x30332f);
  const add=(geo,mat,px=0,py=0,pz=0)=>{const o=new THREE.Mesh(geo,mat);o.position.set(px,py,pz);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;};
  const box=(w,h,d,px,py,pz,mat)=>add(new THREE.BoxGeometry(w,h,d),mat,px,py,pz);
  const line=(pts,s,mat,r=.014)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[1],s*.714))),32,r,5,false),mat);

  // Rounded lower shell with a short sloping nose and upright rear engine end.
  const shell=new THREE.Shape();
  shell.moveTo(-1.48,.46); shell.lineTo(1.34,.46); shell.quadraticCurveTo(1.53,.50,1.50,.70);
  shell.lineTo(1.34,.91); shell.quadraticCurveTo(1.22,1.00,.92,1.02);
  shell.lineTo(-.98,1.02); shell.quadraticCurveTo(-1.28,1.00,-1.45,.84);
  shell.lineTo(-1.51,.64); shell.quadraticCurveTo(-1.54,.50,-1.48,.46);
  const shellGeo=new THREE.ExtrudeGeometry(shell,{depth:1.38,bevelEnabled:true,bevelSegments:3,bevelSize:.045,bevelThickness:.045,curveSegments:8});
  shellGeo.translate(0,0,-.69); add(shellGeo,bodyMat);

  // Raised cabin: characteristic short, rounded roof and steep windscreen.
  const cab=new THREE.Shape();
  cab.moveTo(-1.20,.98); cab.lineTo(-.91,1.54); cab.quadraticCurveTo(-.82,1.69,-.64,1.70);
  cab.lineTo(.40,1.70); cab.quadraticCurveTo(.57,1.68,.66,1.53); cab.lineTo(1.02,1.00); cab.closePath();
  const cabGeo=new THREE.ExtrudeGeometry(cab,{depth:1.19,bevelEnabled:true,bevelSegments:3,bevelSize:.025,bevelThickness:.025,curveSegments:8});
  cabGeo.translate(0,0,-.595); add(cabGeo,bodyMat);
  box(1.02,.055,1.18,-.12,1.715,0,bodyMat);

  // Two side panes, B-pillar, black rubber seals and door details.
  for(const s of [-1,1]){
    const a=new THREE.Shape(); a.moveTo(-.91,1.13);a.lineTo(-.73,1.56);a.quadraticCurveTo(-.70,1.60,-.62,1.60);a.lineTo(-.13,1.60);a.lineTo(-.13,1.13);a.closePath();
    const b=new THREE.Shape(); b.moveTo(-.04,1.13);b.lineTo(-.04,1.60);b.lineTo(.39,1.60);b.quadraticCurveTo(.48,1.58,.51,1.51);b.lineTo(.76,1.13);b.closePath();
    add(new THREE.ShapeGeometry(a),glass,0,0,s*.608); add(new THREE.ShapeGeometry(b),glass,0,0,s*.608);
    line([[-.94,1.10],[-.75,1.59],[-.61,1.63],[.39,1.63],[.53,1.55],[.82,1.10]],s,trim,.022);
    line([[-.08,1.12],[-.08,1.61]],s,bodyMat,.027);
    line([[-.98,1.08],[.86,1.08]],s,trim,.016);
    line([[-.86,.99],[-.83,.72],[-.78,.64],[.45,.64],[.54,.74],[.52,1.12]],s,material(0x8e7438),.012);
    box(.16,.035,.025,.24,1.015,s*.724,chrome);
    box(.09,.045,.07,.79,1.28,s*.66,trim); box(.16,.12,.11,.78,1.34,s*.70,bodyMat);
    box(.12,.055,.025,1.13,.91,s*.71,amber);
    box(1.72,.05,.025,-.02,.83,s*.716,trim);
  }

  // Windscreen and rear glass planes; black rubber frame.
  const windshield=add(new THREE.PlaneGeometry(.96,.48),glass,.77,1.36,0); windshield.rotation.y=-.55;
  const rearGlass=add(new THREE.PlaneGeometry(.92,.46),glass,-1.02,1.35,0); rearGlass.rotation.y=.45;
  for(const s of [-1,1]){box(.045,.50,.035,.73,1.36,s*.51,trim);box(.045,.50,.035,-1.00,1.36,s*.50,trim);}

  // Front fascia, paired round headlamps, indicators and chrome bumpers.
  box(.055,.22,.68,1.485,.76,0,material(0x8e7438)); box(.045,.12,.30,1.52,.74,0,trim);
  for(const s of [-1,1]){
    const h=add(new THREE.CylinderGeometry(.125,.125,.055,16),head,1.525,.82,s*.48);h.rotation.z=Math.PI/2;
    const ring=add(new THREE.TorusGeometry(.13,.018,6,16),chrome,1.555,.82,s*.48);ring.rotation.y=Math.PI/2;
    box(.06,.10,.16,1.53,.62,s*.58,amber);
  }
  box(.13,.105,1.48,1.53,.52,0,chrome);box(.13,.105,1.48,-1.53,.52,0,chrome);
  for(const s of [-1,1]){box(.15,.15,.09,1.60,.53,s*.47,trim);box(.15,.15,.09,-1.60,.53,s*.47,trim);}

  // Rear engine lid with cooling slots and tall rectangular rear lamps.
  box(.045,.25,.74,-1.49,.79,0,material(0x8e7438));
  for(let i=0;i<5;i++)box(.018,.025,.48,-1.518,.72+i*.045,0,trim);
  for(const s of [-1,1]){box(.075,.24,.20,-1.535,.78,s*.49,tail);box(.08,.07,.20,-1.54,.64,s*.49,amber);box(.025,.16,.22,-1.58,.78,s*.49,chrome);}
  box(.025,.12,.42,1.57,.60,0,trim);box(.025,.12,.42,-1.57,.60,0,trim);

  // Four small wheels, steel rims, central caps and half-round wheel-arch trim.
  for(const px of [-.96,.96])for(const s of [-1,1]){
    const w=add(new THREE.CylinderGeometry(.315,.315,.17,20),rubber,px,.47,s*.68);w.rotation.x=Math.PI/2;
    const side=s*.775;
    const rim=add(new THREE.CylinderGeometry(.205,.205,.018,16),chrome,px,.47,side);rim.rotation.x=Math.PI/2;
    const cap=add(new THREE.CylinderGeometry(.085,.085,.025,12),trim,px,.47,side+s*.015);cap.rotation.x=Math.PI/2;
    const arch=add(new THREE.TorusGeometry(.385,.032,6,24,Math.PI),trim,px,.48,s*.70);
    arch.rotation.z=0;
  }

  // Wipers, door mirrors and modest interior glimpses through the glass.
  for(const s of [-1,1]){
    const w=box(.34,.018,.018,.73,1.12,s*.25,trim);w.rotation.z=-.16;
    box(.18,.13,.12,.78,1.34,s*.70,bodyMat);
    box(.14,.07,.035,.79,1.35,s*.765,chrome);
    box(.34,.38,.28,-.28,1.17,s*.31,cabin);box(.34,.34,.28,.28,1.16,s*.31,cabin);
  }

  g.position.set(x,0,z); g.rotation.y=rotation; scene.add(g);
  const c=Math.abs(Math.cos(rotation)),s=Math.abs(Math.sin(rotation));
  const hx=(3.45*c+1.85*s)/2,hz=(1.85*c+3.45*s)/2;
  colliders.push({min:new THREE.Vector3(x-hx,0,z-hz),max:new THREE.Vector3(x+hx,1.95,z+hz)});
  return g;
}
