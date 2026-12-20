import * as THREE from 'three';

// More recognizable late-1990s Maluch: short rear-engine silhouette, curved-looking roof,
// separate windshield/side glass, bumpers and compact wheels.
export function addFiat126p01(scene, colliders, x, z, rotation = 0, color = 0xc7a64b) {
 const g=new THREE.Group();
 const paint=new THREE.MeshLambertMaterial({color}), glass=new THREE.MeshLambertMaterial({color:0x344c50,side:THREE.DoubleSide}), rubber=new THREE.MeshLambertMaterial({color:0x202321}), chrome=new THREE.MeshLambertMaterial({color:0xb8b8ad}), lamp=new THREE.MeshLambertMaterial({color:0xe9dfbd}), tail=new THREE.MeshLambertMaterial({color:0x9d302b}), black=new THREE.MeshLambertMaterial({color:0x303431});
 const box=(w,h,d,px,py,pz,mat)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(px,py,pz);g.add(m);return m;};
 // Main rounded impression from overlapping tapered volumes.
 const lower=new THREE.Mesh(new THREE.BoxGeometry(3.05,.72,1.42),paint);lower.position.set(0,.68,0);g.add(lower);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.82,.83,1.22),paint);cabin.position.set(-.05,1.31,-.10);g.add(cabin);
 // sloping front and rear glass, with roof cap.
 box(1.48,.57,.035,0,1.39,.525,glass);
 box(1.42,.54,.035,0,1.39,-.725,glass);
 box(1.72,.12,1.24,-.05,1.76,-.10,paint);
 // Side windows and narrow pillars.
 for(const side of [-1,1]){
  box(1.30,.52,.025,-.05,1.39,side*.625,glass);
  for(const px of [-.78,.66]) box(.075,.68,.045,px,1.38,side*.64,paint);
  box(2.85,.09,.07,0,.91,side*.72,chrome);
 }
 // Front and rear panels, bumpers and period lights.
 box(.18,.16,1.48,0,.48,.78,chrome); box(.18,.16,1.48,0,.48,-.78,chrome);
 for(const side of [-1,1]){
  box(.16,.20,.28,side*1.17,.82,.735,lamp);
  box(.15,.20,.25,side*1.17,.82,-.735,tail);
  box(.22,.08,.08,side*1.12,.52,.79,black);
 }
 // Wheel arches as dark trim and four small wheels.
 for(const px of [-1.0,1.0]) for(const pz of [-.49,.49]){
  const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.19,12),rubber);wheel.rotation.x=Math.PI/2;wheel.position.set(px,.43,pz);g.add(wheel);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.205,10),chrome);hub.rotation.x=Math.PI/2;hub.position.set(px,.43,pz+(pz<0?-.105:.105));g.add(hub);
 }
 // Door seams, handles, mirrors and slim registration plates.
 for(const side of [-1,1]){
  for(const px of [-.48,.50]) box(.025,.56,.018,px,.99,side*.716,black);
  box(.16,.045,.045,.18,1.20,side*.70,chrome);
  box(.13,.10,.12,-.78,1.28,side*.72,paint);
 }
 for(const pz of [-.84,.84]) box(.48,.14,.025,0,.57,pz,chrome);
 g.position.set(x,0,z);g.rotation.y=rotation;scene.add(g);
 const c=Math.abs(Math.cos(rotation)),s=Math.abs(Math.sin(rotation)),hx=(3.35*c+1.75*s)/2,hz=(1.75*c+3.35*s)/2;
 colliders.push({min:new THREE.Vector3(x-hx,0,z-hz),max:new THREE.Vector3(x+hx,1.95,z+hz)});
 return g;
}
