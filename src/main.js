import * as THREE from 'three';
import { GAME_CONFIG } from './config.js';
import { createWorld } from './world/world.js';
import { createPlayerController } from './player/controller.js';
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
const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 260);
camera.position.set(0, GAME_CONFIG.player.eyeHeight, 18);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, GAME_CONFIG.graphics.pixelRatioLimit));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
root.prepend(renderer.domElement);
const world = createWorld(scene);
const player = createPlayerController(camera, renderer.domElement, world.colliders, GAME_CONFIG.player);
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
  hasStarted = true;
  showScreen('start');
  renderer.domElement.requestPointerLock();
}
function pauseGame() {
  if (!hasStarted) return;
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
  {x:-48,z:24,w:60,d:10},{x:48,z:24,w:60,d:10},{x:-48,z:42,w:60,d:10},{x:48,z:42,w:60,d:10},
  {x:-48,z:60,w:60,d:10},{x:48,z:60,w:60,d:10},{x:-48,z:-24,w:60,d:10},{x:48,z:-24,w:60,d:10},
  {x:-48,z:-42,w:60,d:10},{x:48,z:-42,w:60,d:10},{x:-48,z:-60,w:60,d:10},{x:48,z:-60,w:60,d:10},
  {x:155,z:119,w:28,d:18},{x:130,z:-112,w:10,d:7},{x:149,z:-112,w:10,d:7},
  {x:130,z:-104.8,w:10,d:7},{x:149,z:-104.8,w:10,d:7},{x:130,z:-97.6,w:10,d:7},{x:149,z:-97.6,w:10,d:7},
  {x:130,z:-90.4,w:10,d:7},{x:149,z:-90.4,w:10,d:7},{x:130,z:-83.2,w:10,d:7},{x:149,z:-83.2,w:10,d:7}
];
const streets = [
  {x:0,z:0,w:180,d:13},{x:0,z:0,w:13,d:180},{x:-85,z:0,w:8,d:180},{x:85,z:0,w:8,d:180},
  {x:0,z:-82,w:180,d:10},{x:130,z:0,w:13,d:360},{x:115,z:85,w:100,d:13},{x:107.5,z:-72,w:55,d:8}
];
function drawMap(ctx, size, playerState, rotate) {
  const s = size / 360;
  ctx.clearRect(0,0,size,size);
  ctx.fillStyle = '#b7b49f'; ctx.fillRect(0,0,size,size);
  ctx.save();
  ctx.translate(size/2,size/2);
  if (rotate) ctx.rotate(-playerState.yaw);
  ctx.translate(-playerState.x*s, playerState.z*s);
  const px = (x) => x*s, pz = (z) => z*s;
  ctx.fillStyle = '#777c78';
  for (const road of streets) ctx.fillRect(px(road.x-road.w/2),pz(road.z-road.d/2),px(road.w),px(road.d));
  ctx.strokeStyle = '#d5cfb8'; ctx.lineWidth = Math.max(1,size/500);
  for (const road of streets) {
    if (road.w > road.d) {
      ctx.setLineDash([px(5),px(5)]); ctx.beginPath(); ctx.moveTo(px(road.x-road.w/2),pz(road.z)); ctx.lineTo(px(road.x+road.w/2),pz(road.z)); ctx.stroke();
    }
  }
  ctx.setLineDash([]);
  ctx.fillStyle = '#8d8e86';
  for (const b of mapObjects) ctx.fillRect(px(b.x-b.w/2),pz(b.z-b.d/2),px(b.w),px(b.d));
  ctx.fillStyle = '#d2c8a9';
  for (const p of [{x:22,z:15},{x:-22,z:13},{x:22,z:-13},{x:-48,z:76},{x:155,z:105}]) ctx.fillRect(px(p.x-2),pz(p.z-1),px(4),px(2));
  ctx.restore();
  if (rotate) {
    ctx.save(); ctx.translate(size/2,size/2); ctx.rotate(-playerState.yaw);
    ctx.fillStyle='#f0c66f'; ctx.strokeStyle='#282a25'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(0,-12); ctx.lineTo(8,9); ctx.lineTo(0,5); ctx.lineTo(-8,9); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  } else {
    ctx.save(); ctx.translate(size/2,size/2);
    ctx.fillStyle='#f0c66f'; ctx.strokeStyle='#282a25'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(0,0,7,0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0,-17); ctx.lineTo(-5,-6); ctx.lineTo(5,-6); ctx.closePath(); ctx.fill(); ctx.restore();
  }
}
function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  player.update(delta);
  const state = player.getMapState();
  drawMap(miniContext, 220, state, true);
  if (mapOpen) drawMap(mapContext, 760, state, false);
  renderer.render(scene, camera);
}
animate();
window.addEventListener('beforeunload', () => { renderer.dispose(); player.dispose(); });
