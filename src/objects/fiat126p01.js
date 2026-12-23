import * as THREE from 'three';

// Custom procedural Polski Fiat 126p FL (1988 reference).
// Local +X = front, -X = rear. Dimensions are kept compact and car-like.
export function addFiat126p01(scene, colliders, x, z, rotation = 0, color = 0xc7a64b) {
  const g = new THREE.Group();
  const mat = (c, roughness=.82) => new THREE.MeshLambertMaterial({color:c});
  const paint=mat(color), paintShadow=mat(0x806a35), black=mat(0x202321);
  const rubber=mat(0x171918), glass=new THREE.MeshLambertMaterial({color:0x263b40,side:THREE.DoubleSide});
  const chrome=mat(0xb9b9b1), lamp=mat(0xe9e5d6), amber=mat(0xc77b32);
  const red=mat(0x9b302b), white=mat(0xd8d4c5), inside=mat(0x292b28);
  const add=(geo,m,px=0,py=0,pz=0)=>{
    const o=new THREE.Mesh(geo,m);o.position.set(px,py,pz);
    o.castShadow=true;o.receiveShadow=true;g.add(o);return o;
  };
  const box=(w,h,d,px,py,pz,m)=>add(new THREE.BoxGeometry(w,h,d),m,px,py,pz);
  const tube=(pts,side,m,r=.012)=>{
    const curve=new THREE.CatmullRomCurve3(pts.map(([a,b])=>new THREE.Vector3(a,b,side*.704)));
    return add(new THREE.TubeGeometry(curve,32,r,5,false),m);
  };
  const sidePane=(pts,side)=>{
    const sh=new THREE.Shape();sh.moveTo(pts[0][0],pts[0][1]);
    for(let i=1;i<pts.length;i++) sh.lineTo(pts[i][0],pts[i][1]);
    sh.closePath();return add(new THREE.ShapeGeometry(sh),glass,0,0,side*.611);
  };

  // Pressed-steel lower body: high rounded shoulders, short bonnet and upright tail.
  const body=new THREE.Shape();
  body.moveTo(-1.43,.43); body.lineTo(1.28,.43);
  body.quadraticCurveTo(1.48,.46,1.49,.62);
  body.lineTo(1.39,.86); body.quadraticCurveTo(1.31,.98,1.08,1.00);
  body.lineTo(-1.08,1.00); body.quadraticCurveTo(-1.34,.97,-1.47,.80);
  body.lineTo(-1.51,.59); body.quadraticCurveTo(-1.52,.47,-1.43,.43);
  const bodyGeo=new THREE.ExtrudeGeometry(body,{depth:1.36,bevelEnabled:true,bevelSegments:4,bevelSize:.055,bevelThickness:.045,curveSegments:10});
  bodyGeo.translate(0,0,-.68);add(bodyGeo,paint);

  // The unmistakable compact 126p cabin: rounded roof, sloped front and rear hatch.
  const cabinShape=new THREE.Shape();
  cabinShape.moveTo(-1.22,.96);
  cabinShape.lineTo(-.91,1.43);
  cabinShape.quadraticCurveTo(-.79,1.59,-.57,1.61);
  cabinShape.lineTo(.22,1.61);
  cabinShape.quadraticCurveTo(.43,1.59,.55,1.43);
  cabinShape.lineTo(.98,.99);
  cabinShape.closePath();
  // Actual cut-outs in the extruded cabin shell. The earlier version put
  // glass planes over a solid painted wall, so the windows could not read
  // as openings. These holes pass through the cabin on both sides.
  const rearSideWindow=new THREE.Path();
  rearSideWindow.moveTo(-1.00,1.12); rearSideWindow.lineTo(-.80,1.45);
  rearSideWindow.quadraticCurveTo(-.75,1.51,-.66,1.51);
  rearSideWindow.lineTo(-.40,1.50); rearSideWindow.lineTo(-.40,1.12);
  rearSideWindow.closePath();
  const frontSideWindow=new THREE.Path();
  frontSideWindow.moveTo(-.31,1.12); frontSideWindow.lineTo(-.31,1.51);
  frontSideWindow.lineTo(.17,1.51); frontSideWindow.quadraticCurveTo(.29,1.50,.36,1.43);
  frontSideWindow.lineTo(.69,1.12); frontSideWindow.closePath();
  cabinShape.holes.push(rearSideWindow,frontSideWindow);
  const cabinGeo=new THREE.ExtrudeGeometry(cabinShape,{depth:1.17,bevelEnabled:true,bevelSegments:4,bevelSize:.035,bevelThickness:.03,curveSegments:10});
  cabinGeo.translate(0,0,-.585);add(cabinGeo,paint);
  // Slightly crowned roof panel.
  box(.82,.045,1.13,-.17,1.635,0,paint);

  // Side glazing: small rear quarter pane and large front door pane.
  for(const s of [-1,1]){
    sidePane([[-.99,1.12],[-.79,1.46],[-.67,1.51],[-.39,1.50],[-.39,1.12]],s);
    sidePane([[-.30,1.12],[-.30,1.51],[.17,1.51],[.35,1.45],[.69,1.12]],s);
    // Black rubber window seals and the narrow B-pillar.
    tube([[-1.02,1.10],[-.81,1.49],[-.67,1.54],[.18,1.54],[.39,1.46],[.73,1.10]],s,black,.022);
    tube([[-.34,1.12],[-.34,1.52]],s,paint,.025);
    tube([[-1.01,1.10],[.73,1.10]],s,black,.014);

    // Door seams, handle, lock, mirror and side rubbing strip.
    tube([[-.34,1.08],[-.31,.66],[-.22,.60],[.52,.60],[.62,.70],[.60,1.08]],s,paintShadow,.012);
    box(.15,.032,.025,.34,1.015,s*.711,chrome);
    box(.025,.025,.025,.45,1.015,s*.714,black);
    box(.09,.06,.08,.76,1.28,s*.64,black);
    box(.14,.10,.10,.77,1.33,s*.68,paint);
    box(.12,.06,.025,.78,1.34,s*.742,chrome);
    box(1.55,.045,.025,-.03,.82,s*.704,black);

    // FL rear-quarter cooling slots, on both rear side panels.
    for(let i=0;i<5;i++){
      const vent=box(.23,.018,.018,-1.20,.91+i*.035,s*.704,black);
      vent.rotation.z=-.12;
    }
    // Small side indicator on front wing.
    box(.10,.045,.025,1.12,.91,s*.704,amber);
  }

  // Front windscreen and rear hatch glass, framed in black rubber.
  const wind=add(new THREE.PlaneGeometry(.91,.43),glass,.75,1.31,0);wind.rotation.y=-.64;
  const rear=add(new THREE.PlaneGeometry(.83,.40),glass,-1.00,1.30,0);rear.rotation.y=.62;
  // Front and rear screen surround strips.
  for(const s of [-1,1]){
    box(.035,.43,.025,.72,1.31,s*.47,black);
    box(.035,.40,.025,-.98,1.30,s*.45,black);
  }

  // FL front face: rectangular lamp housings with round optical lenses and amber indicators.
  box(.07,.28,.92,1.455,.76,0,paintShadow);
  for(const s of [-1,1]){
    box(.045,.245,.31,1.50,.81,s*.34,black);
    const lens=add(new THREE.CylinderGeometry(.105,.105,.035,20),lamp,1.535,.82,s*.34);
    lens.rotation.z=Math.PI/2;
    const ring=add(new THREE.TorusGeometry(.108,.012,6,20),chrome,1.557,.82,s*.34);
    ring.rotation.y=Math.PI/2;
    box(.055,.13,.18,1.50,.65,s*.57,amber);
  }
  // Broad black FL bumpers with slim grey upper highlight and corner returns.
  box(.16,.16,1.49,1.53,.52,0,black);
  box(.16,.16,1.49,-1.50,.52,0,black);
  box(.17,.025,1.42,1.535,.605,0,chrome);
  box(.17,.025,1.42,-1.505,.605,0,chrome);
  for(const s of [-1,1]){
    box(.18,.18,.12,1.48,.52,s*.68,black);
    box(.18,.18,.12,-1.47,.52,s*.68,black);
  }

  // Rear engine lid with cooling grille and FL tail lamps.
  box(.055,.31,.80,-1.47,.78,0,paintShadow);
  for(let i=0;i<6;i++)box(.022,.025,.52,-1.505,.68+i*.043,0,black);
  for(const s of [-1,1]){
    box(.09,.22,.20,-1.525,.79,s*.49,red);
    box(.095,.075,.20,-1.53,.64,s*.49,amber);
    box(.035,.10,.20,-1.55,.88,s*.49,white);
  }
  // Registration plates and plate surrounds.
  box(.025,.12,.38,1.56,.60,0,white);
  box(.025,.12,.38,-1.55,.60,0,white);

  // Four small 12-inch wheels with stamped steel rims and black arch lips.
  for(const px of [-.94,.94])for(const s of [-1,1]){
    const tire=add(new THREE.CylinderGeometry(.285,.285,.17,24),rubber,px,.43,s*.675);
    tire.rotation.x=Math.PI/2;
    const face=s*.765;
    const rim=add(new THREE.CylinderGeometry(.195,.195,.022,20),chrome,px,.43,face);
    rim.rotation.x=Math.PI/2;
    const dish=add(new THREE.CylinderGeometry(.145,.145,.025,20),mat(0x777b78),px,.43,face+s*.014);
    dish.rotation.x=Math.PI/2;
    const hub=add(new THREE.CylinderGeometry(.07,.07,.03,16),chrome,px,.43,face+s*.03);
    hub.rotation.x=Math.PI/2;
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      add(new THREE.SphereGeometry(.012,6,5),black,px+Math.cos(a)*.115,.43+Math.sin(a)*.115,face+s*.032);
    }
    // Upper semicircle only, so the trim follows the wheel arch rather than making a ring.
    const arch=add(new THREE.TorusGeometry(.335,.025,6,28,Math.PI),black,px,.43,s*.69);
    arch.rotation.z=0;
  }

  // Wipers, door mirrors, rear engine cover handle and visible simple seats.
  for(const s of [-1,1]){
    const w=box(.31,.014,.014,.72,1.105,s*.20,black);w.rotation.z=-.15;
    box(.28,.34,.24,-.20,1.12,s*.29,inside);
    box(.28,.32,.24,.25,1.12,s*.29,inside);
  }
  box(.10,.035,.025,-1.49,.93,0,chrome);

  g.position.set(x,0,z);g.rotation.y=rotation;scene.add(g);
  const c=Math.abs(Math.cos(rotation)),s=Math.abs(Math.sin(rotation));
  const hx=(3.25*c+1.72*s)/2,hz=(1.72*c+3.25*s)/2;
  colliders.push({min:new THREE.Vector3(x-hx,0,z-hz),max:new THREE.Vector3(x+hx,1.82,z+hz)});
  return g;
}
