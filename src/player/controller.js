import * as THREE from 'three';

export function createPlayerController(camera, domElement, colliders, config) {
  const keys = new Set();
  const velocity = new THREE.Vector3();
  const targetVelocity = new THREE.Vector3();
  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
  const move = new THREE.Vector3();
  const playerPosition = new THREE.Vector3(0, config.eyeHeight, 18);
  let enabled = false;
  let yaw = 0;
  let pitch = 0;
  let targetYaw = 0;
  let targetPitch = 0;
  let touchMoveX = 0;
  let touchMoveY = 0;

  // Lightweight synthesized footsteps: no audio files or external assets needed.
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  let audioContext = null;
  let stepTimer = 0;
  let stepDistance = 0;
  let lastStepAt = 0;
  function ensureAudio() {
    if (!AudioContextClass) return;
    if (!audioContext) audioContext = new AudioContextClass();
    if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
  }
  function playFootstep(sprinting) {
    if (!audioContext || audioContext.state !== 'running') return;
    const now = audioContext.currentTime;
    const duration = sprinting ? 0.095 : 0.12;
    const buffer = audioContext.createBuffer(1, Math.floor(audioContext.sampleRate * duration), audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const fade = Math.pow(1 - i / data.length, 2.2);
      data[i] = (Math.random() * 2 - 1) * fade;
    }
    const noise = audioContext.createBufferSource();
    noise.buffer = buffer;
    const filter = audioContext.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = sprinting ? 520 : 390;
    const gain = audioContext.createGain();
    const volume = sprinting ? 0.105 : 0.075;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    noise.connect(filter).connect(gain).connect(audioContext.destination);
    noise.start(now);
    noise.stop(now + duration);

    const thump = audioContext.createOscillator();
    const thumpGain = audioContext.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(sprinting ? 105 : 82, now);
    thump.frequency.exponentialRampToValueAtTime(48, now + 0.075);
    thumpGain.gain.setValueAtTime(sprinting ? 0.075 : 0.05, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    thump.connect(thumpGain).connect(audioContext.destination);
    thump.start(now);
    thump.stop(now + 0.085);
  }

  const movementKeys = ['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight'];
  const keyDown = (event) => {
    if (movementKeys.includes(event.code)) { event.preventDefault(); keys.add(event.code); }
  };
  const keyUp = (event) => keys.delete(event.code);
  const mouseMove = (event) => {
    if (!enabled) return;
    targetYaw -= event.movementX * config.mouseSensitivity;
    targetPitch -= event.movementY * config.mouseSensitivity;
    targetPitch = THREE.MathUtils.clamp(targetPitch, -config.maxPitch, config.maxPitch);
  };

  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  document.addEventListener('mousemove', mouseMove);
  window.addEventListener('blur', () => keys.clear());

  function collidesAt(x, z) {
    const r = config.radius;
    for (const box of colliders) {
      if (x + r > box.min.x && x - r < box.max.x && z + r > box.min.z && z - r < box.max.z) return true;
    }
    return false;
  }

  function update(delta) {
    if (!enabled) return;
    const lookBlend = 1 - Math.exp(-(config.lookSmoothing ?? 24) * delta);
    yaw += (targetYaw - yaw) * lookBlend;
    pitch += (targetPitch - pitch) * lookBlend;
    camera.rotation.order = 'YXZ';
    camera.rotation.y = yaw;
    camera.rotation.x = pitch;
    forward.set(-Math.sin(yaw), 0, -Math.cos(yaw));
    right.set(Math.cos(yaw), 0, -Math.sin(yaw));
    move.set(0, 0, 0);
    if (keys.has('KeyW') || keys.has('ArrowUp')) move.add(forward);
    if (keys.has('KeyS') || keys.has('ArrowDown')) move.sub(forward);
    if (keys.has('KeyD') || keys.has('ArrowRight')) move.add(right);
    if (keys.has('KeyA') || keys.has('ArrowLeft')) move.sub(right);
    move.x += right.x * touchMoveX + forward.x * touchMoveY;
    move.z += right.z * touchMoveX + forward.z * touchMoveY;
    if (move.lengthSq() > 1) move.normalize();
    const sprinting = keys.has('ShiftLeft') || keys.has('ShiftRight');
    targetVelocity.copy(move).multiplyScalar(sprinting ? config.sprintSpeed : config.walkSpeed);
    const movementBlend = 1 - Math.exp(-(config.movementSmoothing ?? 14) * delta);
    velocity.lerp(targetVelocity, movementBlend);
    const nextX = playerPosition.x + velocity.x * delta;
    const nextZ = playerPosition.z + velocity.z * delta;
    if (!collidesAt(nextX, playerPosition.z)) playerPosition.x = nextX; else velocity.x = 0;
    if (!collidesAt(playerPosition.x, nextZ)) playerPosition.z = nextZ; else velocity.z = 0;

    const horizontalSpeed = Math.hypot(playerPosition.x - (camera.position.x || playerPosition.x), playerPosition.z - (camera.position.z || playerPosition.z));
    const actualSpeed = Math.hypot(velocity.x, velocity.z);
    const moving = move.lengthSq() > 0.04 && actualSpeed > 0.65;
    if (moving) {
      stepDistance += actualSpeed * delta;
      const stepLength = sprinting ? 1.28 : 1.72;
      if (stepDistance >= stepLength && nowSafeToStep()) {
        playFootstep(sprinting);
        stepDistance %= stepLength;
        lastStepAt = performance.now();
      }
    } else {
      stepDistance = 0;
    }
    camera.position.copy(playerPosition);
  }

  function nowSafeToStep() {
    return performance.now() - lastStepAt > 180;
  }

  return {
    update,
    unlockAudio() { ensureAudio(); },
    getMapState() { return { x: playerPosition.x, z: playerPosition.z, yaw }; },
    setMouseSensitivity(value) { config.mouseSensitivity = value; },
    setTouchMovement(x, y) { touchMoveX = THREE.MathUtils.clamp(x, -1, 1); touchMoveY = THREE.MathUtils.clamp(y, -1, 1); },
    touchLook(dx, dy) { targetYaw -= dx * config.mouseSensitivity * 2.2; targetPitch -= dy * config.mouseSensitivity * 2.2; targetPitch = THREE.MathUtils.clamp(targetPitch, -config.maxPitch, config.maxPitch); },
    setEnabled(value) {
      enabled = value;
      if (!value) { keys.clear(); touchMoveX = 0; touchMoveY = 0; velocity.set(0,0,0); targetVelocity.set(0,0,0); }
    },
    dispose() {
      if (audioContext) { audioContext.close().catch(() => {}); audioContext = null; }
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('keyup', keyUp);
      document.removeEventListener('mousemove', mouseMove);
    }
  };
}