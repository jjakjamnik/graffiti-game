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
    camera.position.copy(playerPosition);
  }

  return {
    update,
    getMapState() { return { x: playerPosition.x, z: playerPosition.z, yaw }; },
    setMouseSensitivity(value) { config.mouseSensitivity = value; },
    setTouchMovement(x, y) { touchMoveX = THREE.MathUtils.clamp(x, -1, 1); touchMoveY = THREE.MathUtils.clamp(y, -1, 1); },
    touchLook(dx, dy) { targetYaw -= dx * config.mouseSensitivity * 2.2; targetPitch -= dy * config.mouseSensitivity * 2.2; targetPitch = THREE.MathUtils.clamp(targetPitch, -config.maxPitch, config.maxPitch); },
    setEnabled(value) {
      enabled = value;
      if (!value) { keys.clear(); touchMoveX = 0; touchMoveY = 0; velocity.set(0,0,0); targetVelocity.set(0,0,0); }
    },
    dispose() {
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('keyup', keyUp);
      document.removeEventListener('mousemove', mouseMove);
    }
  };
}