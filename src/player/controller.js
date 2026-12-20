import * as THREE from 'three';

export function createPlayerController(camera, domElement, colliders, config) {
  const keys = new Set();
  const velocity = new THREE.Vector3();
  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
  const move = new THREE.Vector3();
  const playerPosition = new THREE.Vector3(0, config.eyeHeight, 18);
  let enabled = false;
  let yaw = 0;
  let pitch = 0;

  const movementKeys = [
    'KeyW', 'KeyA', 'KeyS', 'KeyD',
    'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
    'ShiftLeft', 'ShiftRight'
  ];

  const keyDown = (event) => {
    if (movementKeys.includes(event.code)) {
      event.preventDefault();
      keys.add(event.code);
    }
  };
  const keyUp = (event) => keys.delete(event.code);
  const mouseMove = (event) => {
    if (!enabled) return;
    yaw -= event.movementX * config.mouseSensitivity;
    pitch -= event.movementY * config.mouseSensitivity;
    pitch = THREE.MathUtils.clamp(pitch, -config.maxPitch, config.maxPitch);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = yaw;
    camera.rotation.x = pitch;
  };

  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  document.addEventListener('mousemove', mouseMove);
  window.addEventListener('blur', () => keys.clear());

  function collidesAt(x, z) {
    const r = config.radius;
    for (const box of colliders) {
      if (
        x + r > box.min.x && x - r < box.max.x &&
        z + r > box.min.z && z - r < box.max.z
      ) return true;
    }
    return false;
  }

  function update(delta) {
    if (!enabled) return;

    forward.set(-Math.sin(yaw), 0, -Math.cos(yaw));
    right.set(Math.cos(yaw), 0, -Math.sin(yaw));
    move.set(0, 0, 0);

    if (keys.has('KeyW') || keys.has('ArrowUp')) move.add(forward);
    if (keys.has('KeyS') || keys.has('ArrowDown')) move.sub(forward);
    if (keys.has('KeyD') || keys.has('ArrowRight')) move.add(right);
    if (keys.has('KeyA') || keys.has('ArrowLeft')) move.sub(right);

    if (move.lengthSq() > 0) move.normalize();
    const sprinting = keys.has('ShiftLeft') || keys.has('ShiftRight');
    const speed = sprinting ? config.sprintSpeed : config.walkSpeed;
    velocity.copy(move).multiplyScalar(speed * delta);

    const nextX = playerPosition.x + velocity.x;
    const nextZ = playerPosition.z + velocity.z;

    if (!collidesAt(nextX, playerPosition.z)) playerPosition.x = nextX;
    if (!collidesAt(playerPosition.x, nextZ)) playerPosition.z = nextZ;

    camera.position.copy(playerPosition);
  }

  return {
    update,
    setEnabled(value) {
      enabled = value;
      if (!value) keys.clear();
    },
    dispose() {
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('keyup', keyUp);
      document.removeEventListener('mousemove', mouseMove);
    }
  };
}
