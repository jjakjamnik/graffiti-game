import * as THREE from 'three';

const SPRAY_COLOR = '#c92f36';
const MAX_MARKS = 700;
const SPRAY_INTERVAL = 0.065;
const MAX_DISTANCE = 4.5;

function makeSprayTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(64, 64, 5, 64, 64, 63);
  gradient.addColorStop(0, 'rgba(201,47,54,0.96)');
  gradient.addColorStop(0.38, 'rgba(201,47,54,0.82)');
  gradient.addColorStop(0.72, 'rgba(201,47,54,0.34)');
  gradient.addColorStop(1, 'rgba(201,47,54,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createSpraySystem(scene, camera, domElement) {
  const raycaster = new THREE.Raycaster();
  const center = new THREE.Vector2(0, 0);
  const geometry = new THREE.PlaneGeometry(0.32, 0.32);
  const material = new THREE.MeshBasicMaterial({
    map: makeSprayTexture(),
    transparent: true,
    alphaTest: 0.015,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2
  });
  const marks = [];
  const crosshair = document.querySelector('.crosshair');
  let enabled = false;
  let spraying = false;
  let sprayClock = 0;

  function findTarget() {
    camera.updateMatrixWorld();
    raycaster.setFromCamera(center, camera);
    const hits = raycaster.intersectObject(scene, true);
    return hits.find(hit =>
      hit.object.isMesh &&
      !hit.object.userData.isGraffitiMark &&
      hit.face &&
      hit.distance <= MAX_DISTANCE
    ) || null;
  }

  function addMark(hit) {
    const normal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld).normalize();
    const mark = new THREE.Mesh(geometry, material);
    mark.userData.isGraffitiMark = true;
    mark.position.copy(hit.point).addScaledVector(normal, 0.018);
    const orientation = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 0, 1),
      normal
    );
    const twist = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(0, 0, 1),
      Math.random() * Math.PI * 2
    );
    mark.quaternion.copy(orientation).multiply(twist);
    const scale = 0.82 + Math.random() * 0.38;
    mark.scale.set(scale, scale, 1);
    scene.add(mark);
    marks.push(mark);

    if (marks.length > MAX_MARKS) {
      const oldest = marks.shift();
      scene.remove(oldest);
    }
  }

  function onMouseDown(event) {
    if (event.button !== 0 || !enabled) return;
    event.preventDefault();
    spraying = true;
    sprayClock = SPRAY_INTERVAL;
  }
  function onMouseUp(event) {
    if (event.button === 0) spraying = false;
  }
  function onContextMenu(event) {
    event.preventDefault();
  }

  domElement.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);
  domElement.addEventListener('contextmenu', onContextMenu);

  return {
    update(delta) {
      if (!enabled) return;
      const target = findTarget();
      crosshair?.classList.toggle('paintable', Boolean(target));
      crosshair?.classList.toggle('spraying', spraying && Boolean(target));

      if (!spraying || !target) return;
      sprayClock -= delta;
      if (sprayClock <= 0) {
        addMark(target);
        sprayClock = SPRAY_INTERVAL;
      }
    },
    setEnabled(value) {
      enabled = value;
      if (!value) spraying = false;
      crosshair?.classList.remove('paintable', 'spraying');
    },
    dispose() {
      domElement.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      domElement.removeEventListener('contextmenu', onContextMenu);
      for (const mark of marks) scene.remove(mark);
      geometry.dispose();
      material.map.dispose();
      material.dispose();
    }
  };
}
