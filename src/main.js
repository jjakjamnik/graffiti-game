import * as THREE from 'three';
import { GAME_CONFIG } from './config.js';
import { createWorld } from './world/world.js';
import { createPlayerController } from './player/controller.js';
import { createSpraySystem } from './graffiti/spray.js';
import './style.css';

const root = document.querySelector('#game-root');
const status = document.querySelector('#status');
const screens = {
  start: document.querySelector('#start-screen'),
  settings: document.querySelector('#settings-screen'),
  controls: document.querySelector('#controls-screen'),
  pause: document.querySelector('#pause-screen'),
  map: document.querySelector('#map-screen')
};
const canvasMap = document.querySelector('#world-map');
const mapContext = canvasMap.getContext('2d');
const miniCanvas = document.querySelector('#minimap');
const miniContext = miniCanvas.getContext('2d');
const showScreen = (name) => Object.entries(screens).forEach(([key, element]) => element.classList.toggle('hidden', key !== name));
const scene = new THREE.Scene();
scene.background = new THREE.Color(GAME_CONFIG.world.background);
scene.fog = new THREE.Fog(GAME_CONFIG.world.background, GAME_CONFIG.world.fogNear, GAME_CONFIG.world.fogFar);
const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 420);
camera.position.set(0, GAME_CONFIG.player.eyeHeight, 18);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, GAME_CONFIG.graphics.pixelRatioLimit));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
root.prepend(renderer.domElement);
let world;
let worldStartupError = null;
try {
  world = createWorld(scene);
} catch (error) {
  worldStartupError = error;
  console.error('OSIEDLE PÓŁNOC — błąd tworzenia świata:', error);
  status.textContent = 'BŁĄD URUCHAMIANIA ŚWIATA: ' + (error?.message || error);
  status.classList.add('visible');
  const errorPanel = document.createElement('div');
  errorPanel.id = 'startup-error';
  errorPanel.textContent = 'Nie udało się zbudować świata. Szczegóły są w konsoli przeglądarki (F12). ' + (error?.message || error);
  Object.assign(errorPanel.style, {
    position: 'fixed', left: '50%', bottom: '18px', transform: 'translateX(-50%)',
    zIndex: '10000', maxWidth: 'min(680px, 92vw)', padding: '12px 16px',
    background: '#401f1f', color: '#fff2df', border: '2px solid #d5a36a',
    font: '12px Tahoma, sans-serif', lineHeight: '1.5', boxShadow: '0 4px 18px #0008'
  });
  document.body.append(errorPanel);
  world = { colliders: [] };
}
const player = createPlayerController(camera, renderer.domElement, world.colliders, GAME_CONFIG.player);
const spray = createSpraySystem(scene, camera, renderer.domElement);
const clock = new THREE.Clock();
let hasStarted = false;
let mapOpen = false;
let pauseControlsReturn = false;

function resize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, GAME_CONFIG.graphics.pixelRatioLimit));
}
window.addEventListener('resize', resize);

function beginPlay() {
  if (worldStartupError) return;
  player.unlockAudio();
  hasStarted = true;
  showScreen('start');
  if (matchMedia('(pointer: coarse)').matches) {
    player.setEnabled(true);
    spray.setEnabled(true);
    document.querySelectorAll('.screen').forEach(element => element.classList.add('hidden'));
    status.textContent = 'Eksplorujesz Osiedle Północ';
    status.classList.add('visible');
    window.setTimeout(() => status.classList.remove('visible'), 1800);
    if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
  } else renderer.domElement.requestPointerLock();
}
function pauseGame() {
  if (!hasStarted) return;
  if (matchMedia('(pointer: coarse)').matches) { player.setEnabled(false); spray.setEnabled(false); showScreen('pause'); return; }
  if (document.pointerLockElement === renderer.domElement) document.exitPointerLock();
  else { player.setEnabled(false); showScreen('pause'); }
}
function toggleMap() {
  if (!hasStarted) return;
  if (!mapOpen && document.pointerLockElement === renderer.domElement) {
    mapOpen = true;
    document.exitPointerLock();
    showScreen('map');
  } else if (mapOpen) {
    mapOpen = false;
    renderer.domElement.requestPointerLock();
  }
}

document.querySelector('#start-button').addEventListener('click', beginPlay);
document.querySelector('#resume-button').addEventListener('click', beginPlay);
document.querySelector('#settings-button').addEventListener('click', () => showScreen('settings'));
document.querySelector('#controls-button').addEventListener('click', () => { pauseControlsReturn = false; showScreen('controls'); });
document.querySelector('#settings-back').addEventListener('click', () => showScreen('start'));
document.querySelector('#controls-back').addEventListener('click', () => showScreen(pauseControlsReturn ? 'pause' : 'start'));
document.querySelector('#pause-controls-button').addEventListener('click', () => { pauseControlsReturn = true; showScreen('controls'); });


document.querySelector('#mobile-pause').addEventListener('click', pauseGame);
document.querySelector('#mobile-map').addEventListener('click', () => {
  if (!hasStarted) return;
  if (!mapOpen) { mapOpen = true; player.setEnabled(false); spray.setEnabled(false); showScreen('map'); }
  else { mapOpen = false; showScreen('start'); beginPlay(); }
});
const mobileJoystick = document.querySelector('#mobile-joystick');
const mobileStick = document.querySelector('#mobile-stick');
let joystickPointer = null;
function updateJoystick(event) {
  const rect = mobileJoystick.getBoundingClientRect();
  const dx = event.clientX - (rect.left + rect.width / 2);
  const dy = event.clientY - (rect.top + rect.height / 2);
  const radius = rect.width * 0.34;
  const length = Math.hypot(dx, dy);
  const scale = length > radius ? radius / length : 1;
  const x = dx * scale, y = dy * scale;
  mobileStick.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  player.setTouchMovement(x / radius, -y / radius);
}
mobileJoystick.addEventListener('pointerdown', event => {
  if (!hasStarted || mapOpen || joystickPointer !== null) return;
  event.preventDefault();
  joystickPointer = event.pointerId;
  mobileJoystick.setPointerCapture(event.pointerId);
  updateJoystick(event);
});
mobileJoystick.addEventListener('pointermove', event => {
  if (event.pointerId === joystickPointer) { event.preventDefault(); updateJoystick(event); }
});
function releaseJoystick(event) {
  if (event.pointerId !== joystickPointer) return;
  joystickPointer = null;
  mobileStick.style.transform = '';
  player.setTouchMovement(0,0);
}
mobileJoystick.addEventListener('pointerup', releaseJoystick);
mobileJoystick.addEventListener('pointercancel', releaseJoystick);
mobileJoystick.addEventListener('lostpointercapture', releaseJoystick);
let lookPointer = null, lastLookX = 0, lastLookY = 0;
const lookArea = document.querySelector('#mobile-look');
lookArea.addEventListener('pointerdown', event => { if (!hasStarted || mapOpen || event.clientX < window.innerWidth * 0.4) return; lookPointer = event.pointerId; lastLookX = event.clientX; lastLookY = event.clientY; lookArea.setPointerCapture(event.pointerId); });
lookArea.addEventListener('pointermove', event => { if (event.pointerId !== lookPointer) return; player.touchLook(event.clientX-lastLookX,event.clientY-lastLookY); lastLookX=event.clientX; lastLookY=event.clientY; });
function endLook(event) { if (event.pointerId === lookPointer) lookPointer = null; }
lookArea.addEventListener('pointerup', endLook); lookArea.addEventListener('pointercancel', endLook);
const mobileSpray = document.querySelector('#mobile-spray');
mobileSpray.addEventListener('pointerdown', event => {
  if (!hasStarted || mapOpen) return;
  event.preventDefault();
  mobileSpray.setPointerCapture(event.pointerId);
  spray.setSpraying(true);
  mobileSpray.classList.add('active');
});
function endMobileSpray() { spray.setSpraying(false); mobileSpray.classList.remove('active'); }
mobileSpray.addEventListener('pointerup', endMobileSpray);
mobileSpray.addEventListener('pointercancel', endMobileSpray);
mobileSpray.addEventListener('lostpointercapture', endMobileSpray);
document.querySelectorAll('#mobile-palette button').forEach(button => button.addEventListener('click', () => {
  const index = Number(button.dataset.color); spray.setColor(index);
  document.querySelectorAll('#mobile-palette button').forEach(item => item.classList.toggle('active', item === button));
}));
document.querySelector('#mobile-palette button[data-color="0"]').classList.add('active');
let mobileSpraySize = 1;
function updateMobileSpraySize(delta) {
  mobileSpraySize = Math.max(0.5, Math.min(2.5, Math.round((mobileSpraySize + delta) * 10) / 10));
  spray.changeSize(delta);
  document.querySelector('#mobile-size-value').textContent = Math.round(mobileSpraySize * 100) + '%';
}
document.querySelector('#mobile-size-down').addEventListener('click', () => updateMobileSpraySize(-0.1));
document.querySelector('#mobile-size-up').addEventListener('click', () => updateMobileSpraySize(0.1));

const sensitivity = document.querySelector('#sensitivity');
const sensitivityValue = document.querySelector('#sensitivity-value');
sensitivity.addEventListener('input', () => {
  const value = Number(sensitivity.value);
  sensitivityValue.textContent = value.toFixed(4);
  player.setMouseSensitivity(value);
});
document.querySelector('#quality').addEventListener('change', (event) => {
  const limit = Number(event.target.value);
  GAME_CONFIG.graphics.pixelRatioLimit = limit;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, limit));
});

window.addEventListener('keydown', (event) => {
  if (event.code === 'KeyM' && hasStarted && !event.repeat) { event.preventDefault(); toggleMap(); return; }
  if (event.code !== 'KeyP' || !hasStarted || event.repeat || mapOpen) return;
  event.preventDefault();
  if (document.pointerLockElement === renderer.domElement) pauseGame();
  else beginPlay();
});

document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === renderer.domElement;
  player.setEnabled(locked);
  spray.setEnabled(locked);
  if (locked) {
    mapOpen = false;
    Object.values(screens).forEach(element => element.classList.add('hidden'));
    status.textContent = 'Eksplorujesz Osiedle Północ';
    status.classList.add('visible');
    window.setTimeout(() => status.classList.remove('visible'), 1800);
  } else if (hasStarted && !mapOpen) showScreen('pause');
  else if (!hasStarted) showScreen('start');
});
document.addEventListener('pointerlockerror', () => {
  status.textContent = 'Nie udało się przejąć myszy. Kliknij ponownie.';
  status.classList.add('visible');
});

const mapObjects = [
  ...[[-48,24],[48,24],[-48,42],[48,42],[-48,60],[48,60],[-48,-24],[48,-24],[-48,-42],[48,-42],[-48,-60],[48,-60]]
    .map(([x,z]) => ({x,z,w:60,d:10,type:'block',label:'BLOK'})),
  {x:155,z:119,w:28,d:18,type:'market',label:'MARKET'},
  {x:215,z:112,w:10,d:7.5,type:'shop',label:'SPOŻYWCZY'},
  {x:238,z:112,w:9,d:7,type:'shop',label:'APTEKA'},
  {x:260,z:112,w:10,d:7.5,type:'shop',label:'WARZYWA'},
  {x:184,z:202,w:3.8,d:3,type:'kiosk',label:'RUCH'},
  ...Array.from({length:5},(_,i)=>[
    {x:111,z:-112+i*7.2,w:10,d:7,type:'garage',label:'GARAŻE'},
    {x:149,z:-112+i*7.2,w:10,d:7,type:'garage',label:'GARAŻE'}
  ]).flat(),
  ...[[-48,165],[48,165],[-48,218],[48,218],[-48,270],[48,270]]
    .map(([x,z])=>({x,z,w:60,d:10,type:'block',label:'BLOK'})),
  ...[[235,152],[235,197]]
    .map(([x,z])=>({x,z,w:42,d:12,type:'tower',label:'EUROPA'})),
  {x:-48,z:-72,w:9,d:7,type:'shop',label:'SKLEPY'},
  {x:-36,z:-72,w:9,d:7,type:'shop',label:'SKLEPY'},
  {x:-24,z:-72,w:9,d:7,type:'shop',label:'SKLEPY'},
  {x:24,z:-72,w:9,d:7,type:'shop',label:'SKLEPY'},
  {x:48,z:-72,w:9,d:7,type:'shop',label:'SKLEPY'},
  {x:-125,z:190,w:42,d:28,type:'service',label:'SZKOŁA'},
  {x:190,z:-135,w:28,d:20,type:'service',label:'KOŚCIÓŁ'},
  {x:70,z:-72,w:18,d:12,type:'service',label:'POCZTA'},
  {x:215,z:242,w:18,d:10,type:'service',label:'KINO'},
  {x:235,z:242,w:14,d:9,type:'service',label:'RESTAURACJA'},
  {x:258,z:242,w:12,d:8,type:'service',label:'KAWIARNIA'}
];
const mapPOI = [
  {x:218,z:95,type:'playground',label:'PLAC ZABAW EUROPA'},
  {x:238,z:112,type:'pharmacy',label:'APTEKA'},
  {x:184,z:202,type:'kiosk',label:'RUCH EUROPA'},
  {x:215,z:112,type:'shop',label:'SPOŻYWCZY'},
  {x:132,z:-174,type:'forest',label:'LAS LIŚCIASTY'},
  {x:155,z:119,type:'market',label:'MARKET'},
  {x:22,z:15,type:'kiosk',label:'RUCH'},
  {x:-22,z:13,type:'bus',label:'PRZYSTANEK'},
  {x:22,z:-13,type:'bus',label:'PRZYSTANEK'},
  {x:-48,z:76,type:'playground',label:'PLAC ZABAW'},
  {x:-48,z:-72,type:'shop',label:'SKLEPY'},
  {x:155,z:105,type:'parking',label:'PARKING'},
  {x:-125,z:190,type:'shop',label:'SZKOŁA'},
  {x:190,z:-135,type:'shop',label:'KOŚCIÓŁ'},
  {x:70,z:-72,type:'shop',label:'POCZTA'},
  {x:215,z:242,type:'cinema',label:'KINO'},
  {x:235,z:242,type:'restaurant',label:'RESTAURACJA'},
  {x:258,z:242,type:'cafe',label:'KAWIARNIA'}
];
const streets = [
  {x:0,z:0,w:180,d:13,number:1,name:'ul. Konstytucji 3 Maja',labelX:-58,labelZ:0},
  {x:0,z:0,w:13,d:180,number:2,name:'ul. Północna',labelX:0,labelZ:58},
  {x:-85,z:0,w:8,d:180,number:3,name:'ul. Lipowa',labelX:-85,labelZ:58},
  {x:85,z:0,w:8,d:180,number:4,name:'ul. Jana Matejki',labelX:85,labelZ:58},
  {x:0,z:-82,w:180,d:10,number:5,name:'ul. Akacjowa',labelX:-58,labelZ:-82},
  {x:130,z:0,w:13,d:520,number:6,name:'ul. 20 Kwietnia',labelX:130,labelZ:150},
  {x:38,z:85,w:254,d:13,number:7,name:'ul. Szczecińska',labelX:38,labelZ:85},
  {x:130,z:-112,w:32,d:65,number:8,name:'ul. Spokojna',labelX:130,labelZ:-112},
  {x:22.5,z:190,w:215,d:10,number:9,name:'ul. Kasztanowa',labelX:22,labelZ:190},
  {x:-35,z:222.5,w:10,d:75,number:10,name:'ul. Brzozowa',labelX:-35,labelZ:222},
  {x:47.5,z:250,w:175,d:10,number:11,name:'ul. Sosnowa',labelX:47,labelZ:250},
  {x:85,z:167.5,w:10,d:175,number:12,name:'ul. Kopernika',labelX:85,labelZ:168},
  {x:200,z:195,w:10,d:190,number:13,name:'ul. Holenderska',labelX:200,labelZ:145},
  {x:270,z:195,w:10,d:190,number:14,name:'ul. Duńska',labelX:270,labelZ:145},
  {x:235,z:130,w:70,d:10,number:15,name:'ul. Francuska',labelX:235,labelZ:130},
  {x:200,z:175,w:140,d:10,number:16,name:'ul. Norweska',labelX:200,labelZ:175},
  {x:235,z:220,w:70,d:10,number:17,name:'ul. Szwedzka',labelX:235,labelZ:220},
  {x:235,z:265,w:70,d:10,number:18,name:'ul. Czeska',labelX:235,labelZ:265}
];
function drawMap(ctx, size, playerState, rotate, detailed = false) {
  const s = size / 560;
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = '#b7b49f';
  ctx.fillRect(0, 0, size, size);
  ctx.save();

  if (rotate) {
    // Radar: gracz pozostaje w środku, a świat obraca się przeciwnie do kierunku patrzenia.
    ctx.translate(size / 2, size / 2);
    ctx.rotate(-playerState.yaw);
    ctx.translate(-playerState.x * s, -playerState.z * s);
  } else {
    // Pełna mapa ma stały układ całego obszaru od -180 do +180 metrów.
    ctx.translate(280 * s, 280 * s);
  }

  const px = (x) => x * s;
  const pz = (z) => z * s;
  ctx.fillStyle = '#777c78';
  for (const road of streets) {
    ctx.fillRect(px(road.x - road.w / 2), pz(road.z - road.d / 2), px(road.w), px(road.d));
  }

  ctx.strokeStyle = '#d5cfb8';
  ctx.lineWidth = Math.max(1, size / 500);
  ctx.setLineDash([px(5), px(5)]);
  for (const road of streets) {
    if (road.w > road.d) {
      ctx.beginPath();
      ctx.moveTo(px(road.x - road.w / 2), pz(road.z));
      ctx.lineTo(px(road.x + road.w / 2), pz(road.z));
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(px(road.x), pz(road.z - road.d / 2));
      ctx.lineTo(px(road.x), pz(road.z + road.d / 2));
      ctx.stroke();
    }
  }
  ctx.setLineDash([]);

  // Robocze numery ulic widoczne na pełnej mapie, poza minimapą.
  if (detailed) {
    for (const road of streets) {
      const x = px(road.labelX), y = pz(road.labelZ);
      const label = '[' + road.number + '] ' + road.name;
      ctx.font = 'bold 11px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const width = ctx.measureText(label).width + 14;
      ctx.fillStyle = '#f3e8c9';
      ctx.strokeStyle = '#343a35';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(x - width/2, y - 12, width, 24, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#202820';
      ctx.fillText(label, x, y);
    }
  }

  for (const b of mapObjects) {
    ctx.fillStyle = b.type === 'market' ? '#9a7652' : b.type === 'block' ? '#858b87' : b.type === 'tower' ? '#747e82' : b.type === 'garage' ? '#6d7471' : '#a69a82';
    ctx.fillRect(px(b.x - b.w / 2), pz(b.z - b.d / 2), px(b.w), px(b.d));
    if (detailed && b.type === 'market') {
      ctx.fillStyle = '#fff0c8';
      ctx.font = 'bold 13px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('MARKET', px(b.x), pz(b.z) + 5);
    }
  }

  for (const poi of mapPOI) {
    const x = px(poi.x);
    const y = pz(poi.z);
    const r = detailed ? Math.max(7, size / 85) : Math.max(4, size / 45);
    ctx.fillStyle = poi.type === 'bus' ? '#e5e0d0' : poi.type === 'kiosk' ? '#d9b84f' : poi.type === 'playground' ? '#78a16e' : poi.type === 'market' ? '#d58a45' : poi.type === 'pharmacy' ? '#4e9a70' : poi.type === 'cinema' ? '#a84a43' : poi.type === 'restaurant' ? '#b77b45' : poi.type === 'cafe' ? '#7b8b79' : '#c9c0a8';
    ctx.strokeStyle = '#30362f';
    ctx.lineWidth = Math.max(1, size / 380);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#222820';
    ctx.font = 'bold ' + (detailed ? 12 : 8) + 'px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const letter = poi.type === 'bus' ? 'P' : poi.type === 'kiosk' ? 'R' : poi.type === 'market' ? 'M' : poi.type === 'playground' ? 'Z' : poi.type === 'parking' ? 'A' : poi.type === 'pharmacy' ? '+' : poi.type === 'cinema' ? 'K' : poi.type === 'restaurant' ? 'J' : poi.type === 'cafe' ? 'C' : 'S';
    ctx.fillText(letter, x, y + 0.5);
    if (detailed) {
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#d5d0bc';
      ctx.strokeText(poi.label, x + r + 5, y);
      ctx.fillStyle = '#20251f';
      ctx.fillText(poi.label, x + r + 5, y);
    }
  }

  if (detailed) {
    for (const b of mapObjects.filter(item => item.type === 'block')) {
      ctx.fillStyle = '#222820';
      ctx.font = 'bold 10px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('BLOK', px(b.x), pz(b.z) + 3);
    }
  }
  ctx.restore();

  // Wskaźnik gracza: na radarze stale w środku, na mapie miasta w prawdziwej pozycji.
  ctx.save();
  if (rotate) {
    ctx.translate(size / 2, size / 2);
  } else {
    ctx.translate(size / 2 + playerState.x * s, size / 2 + playerState.z * s);
  }
  ctx.rotate(-playerState.yaw);
  ctx.fillStyle = '#f0c66f';
  ctx.strokeStyle = '#282a25';
  ctx.lineWidth = Math.max(1, size / 180);
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.018);
  ctx.lineTo(size * 0.012, size * 0.014);
  ctx.lineTo(0, size * 0.008);
  ctx.lineTo(-size * 0.012, size * 0.014);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  player.update(delta);
  spray.update(delta);
  const state = player.getMapState();
  drawMap(miniContext, 440, state, true, false);
  if (mapOpen) drawMap(mapContext, 760, state, false, true);
  renderer.render(scene, camera);
}
animate();
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(() => {}));
window.addEventListener('beforeunload', () => { renderer.dispose(); player.dispose(); spray.dispose(); });
