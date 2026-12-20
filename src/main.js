import * as THREE from 'three';
import { GAME_CONFIG } from './config.js';
import { createWorld } from './world/world.js';
import { createPlayerController } from './player/controller.js';
import './style.css';

const root = document.querySelector('#game-root');
const status = document.querySelector('#status');
const startScreen = document.querySelector('#start-screen');
const startButton = document.querySelector('#start-button');
const pauseScreen = document.querySelector('#pause-screen');
const resumeButton = document.querySelector('#resume-button');

const scene = new THREE.Scene();
scene.background = new THREE.Color(GAME_CONFIG.world.background);
scene.fog = new THREE.Fog(
  GAME_CONFIG.world.background,
  GAME_CONFIG.world.fogNear,
  GAME_CONFIG.world.fogFar
);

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
let running = true;
let hasStarted = false;

function resize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, GAME_CONFIG.graphics.pixelRatioLimit));
}
window.addEventListener('resize', resize);

function resumeGame() {
  if (!hasStarted) hasStarted = true;
  try {
    const request = renderer.domElement.requestPointerLock();
    if (request && typeof request.catch === 'function') {
      request.catch(() => showPointerLockMessage());
    }
  } catch {
    showPointerLockMessage();
  }
}

function showPointerLockMessage() {
  status.textContent = 'Przeglądarka zablokowała przejęcie myszy. Zezwól stronie na sterowanie kursorem i kliknij ponownie.';
  status.classList.add('visible');
}

function pauseGame() {
  if (!hasStarted) return;
  if (document.pointerLockElement === renderer.domElement) {
    document.exitPointerLock();
  } else {
    player.setEnabled(false);
    pauseScreen.classList.remove('hidden');
  }
}

startButton.addEventListener('click', resumeGame);
resumeButton.addEventListener('click', resumeGame);

window.addEventListener('keydown', (event) => {
  if (event.code !== 'KeyP' || !hasStarted || event.repeat) return;
  event.preventDefault();
  if (document.pointerLockElement === renderer.domElement) pauseGame();
  else resumeGame();
});

document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === renderer.domElement;
  player.setEnabled(locked);
  if (locked) {
    startScreen.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    status.textContent = 'Eksplorujesz Osiedle Północ';
    status.classList.add('visible');
    window.setTimeout(() => status.classList.remove('visible'), 1800);
  } else if (hasStarted) {
    pauseScreen.classList.remove('hidden');
  } else {
    startScreen.classList.remove('hidden');
  }
});

document.addEventListener('pointerlockerror', showPointerLockMessage);

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  player.update(delta);
  renderer.render(scene, camera);
}

animate();

window.addEventListener('beforeunload', () => {
  if (running) renderer.dispose();
});
