import * as THREE from 'three';

const SPRAY_COLORS = [
  { name: 'CZERWONY', hex: '#c92f36' },
  { name: 'NIEBIESKI', hex: '#2878c7' },
  { name: 'CZARNY', hex: '#171717' },
  { name: 'BIAŁY', hex: '#f0eee6' },
  { name: 'ZIELONY', hex: '#319653' },
  { name: 'ŻÓŁTY', hex: '#e5c52f' },
  { name: 'FIOLETOWY', hex: '#884bb5' },
  { name: 'POMARAŃCZOWY', hex: '#e77b2d' }
];
const MAX_MARKS = 5000;
const SPRAY_INTERVAL = 0.12;
const MAX_DISTANCE = 4.5;

function makeSprayTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext('2d');
  const image = context.createImageData(128, 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const dx = (x - 63.5) / 58;
      const dy = (y - 63.5) / 58;
      const angle = Math.atan2(dy, dx);
      const edgeNoise = 0.035 * Math.sin(angle * 9) + 0.022 * Math.sin(angle * 17);
      const distance = Math.sqrt(dx * dx + dy * dy);
      const edge = 0.91 + edgeNoise;
      const fade = THREE.MathUtils.clamp((edge - distance) / 0.09, 0, 1);
      const alpha = distance < edge ? Math.round(238 * (0.9 + 0.1 * Math.random()) * fade) : 0;
      const index = (y * 128 + x) * 4;
      image.data[index] = 255;
      image.data[index + 1] = 255;
      image.data[index + 2] = 255;
      image.data[index + 3] = alpha;
    }
  }
  context.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createSpraySystem(scene, camera, domElement) {
  const raycaster = new THREE.Raycaster();
  const center = new THREE.Vector2(0, 0);
  const geometry = new THREE.PlaneGeometry(0.17, 0.17);
  const sprayTexture = makeSprayTexture();
  const materials = SPRAY_COLORS.map(({ hex }) => new THREE.MeshBasicMaterial({
    map: sprayTexture,
    color: hex,
    transparent: true,
    alphaTest: 0.015,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2
  }));
  const marks = [];
  const crosshair = document.querySelector('.crosshair');
  const STROKE_SPACING = 0.045;
  let enabled = false;
  let spraying = false;
  let sprayClock = 0;
  let previousPoint = null;
  let previousNormal = null;
  let previousObject = null;
  let spraySize = 1;
  let colorIndex = 0;
  const sizeIndicator = document.createElement('div');
  sizeIndicator.className = 'spray-size-indicator';
  sizeIndicator.textContent = 'ROZPRYSK 100%';
  const colorIndicator = document.createElement('div');
  colorIndicator.className = 'spray-color-indicator';
  document.querySelector('#hud')?.append(colorIndicator);
  function updateColorIndicator() {
    const color = SPRAY_COLORS[colorIndex];
    colorIndicator.textContent = `${colorIndex + 1} · ${color.name}`;
    colorIndicator.style.setProperty('--spray-color', color.hex);
  }
  updateColorIndicator();
  document.querySelector('#hud')?.append(sizeIndicator);

  function changeSpraySize(amount) {
    spraySize = THREE.MathUtils.clamp(Math.round((spraySize + amount) * 10) / 10, 0.5, 2.5);
    sizeIndicator.textContent = `ROZPRYSK ${Math.round(spraySize * 100)}%`;
    sizeIndicator.classList.add('visible');
  }
  function onKeyDown(event) {
    if (!enabled || event.repeat) return;
    if (event.code.startsWith('Digit')) {
      const digit = Number(event.code.slice(5));
      if (digit >= 1 && digit <= SPRAY_COLORS.length) {
        event.preventDefault();
        colorIndex = digit - 1;
        updateColorIndicator();
      }
      return;
    }
    if (event.code === 'BracketLeft' || event.key === '[') {
      event.preventDefault();
      changeSpraySize(-0.1);
    } else if (event.code === 'BracketRight' || event.key === ']') {
      event.preventDefault();
      changeSpraySize(0.1);
    }
  }
  window.addEventListener('keydown', onKeyDown);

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

  function addMark(point, normal, surface) {
    // Separate overlapping paint layers slightly so depth testing cannot make
    // a newer color disappear behind an older, coplanar stamp.
    let nearbyLayers = 0;
    for (let i = marks.length - 1; i >= 0 && nearbyLayers < 20; i--) {
      const existing = marks[i];
      if (
        existing.userData.surface === surface &&
        existing.userData.surfaceNormal?.dot(normal) > 0.9 &&
        existing.position.distanceTo(point) < 0.13
      ) nearbyLayers++;
    }
    const mark = new THREE.Mesh(geometry, materials[colorIndex]);
    mark.userData.isGraffitiMark = true;
    mark.userData.surface = surface;
    mark.userData.surfaceNormal = normal.clone();
    mark.position.copy(point).addScaledVector(normal, 0.018 + nearbyLayers * 0.0015);
    const orientation = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 0, 1),
      normal
    );
    const twist = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(0, 0, 1),
      Math.random() * Math.PI * 2
    );
    mark.quaternion.copy(orientation).multiply(twist);
    const scale = (0.9 + Math.random() * 0.2) * spraySize;
    mark.scale.set(scale, scale, 1);
    scene.add(mark);
    marks.push(mark);

    if (marks.length > MAX_MARKS) {
      const oldest = marks.shift();
      scene.remove(oldest);
    }
  }

  function getWorldNormal(hit) {
    return hit.face.normal.clone().transformDirection(hit.object.matrixWorld).normalize();
  }

  function resetStroke() {
    previousPoint = null;
    previousNormal = null;
    previousObject = null;
    sprayClock = 0;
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
    setSpraying(value) { spraying = Boolean(value); if (!spraying) resetStroke(); },
    setColor(index) { if (index >= 0 && index < SPRAY_COLORS.length) { colorIndex = index; updateColorIndicator(); } },
    changeSize(amount) { changeSpraySize(amount); },
    update(delta) {
      if (!enabled) return;
      const target = findTarget();
      crosshair?.classList.toggle('paintable', Boolean(target));
      crosshair?.classList.toggle('spraying', spraying && Boolean(target));

      if (!spraying || !target) {
        resetStroke();
        return;
      }

      const point = target.point.clone();
      const normal = getWorldNormal(target);
      sprayClock -= delta;

      if (
        previousPoint &&
        previousObject === target.object &&
        previousNormal.dot(normal) > 0.85
      ) {
        const distance = previousPoint.distanceTo(point);
        if (distance >= STROKE_SPACING) {
          const steps = Math.ceil(distance / STROKE_SPACING);
          for (let i = 1; i <= steps; i++) {
            const t = i / steps;
            const interpolatedPoint = previousPoint.clone().lerp(point, t);
            const interpolatedNormal = previousNormal.clone().lerp(normal, t).normalize();
            addMark(interpolatedPoint, interpolatedNormal, target.object);
          }
          sprayClock = SPRAY_INTERVAL;
        } else if (sprayClock <= 0) {
          // A short stationary spray gradually builds up paint in one spot.
          addMark(point, normal, target.object);
          sprayClock = SPRAY_INTERVAL;
        }
      } else {
        addMark(point, normal, target.object);
        sprayClock = SPRAY_INTERVAL;
      }

      previousPoint = point;
      previousNormal = normal;
      previousObject = target.object;
    },
    setEnabled(value) {
      enabled = value;
      if (!value) spraying = false;
      sizeIndicator.classList.toggle('visible', value);
      colorIndicator.classList.toggle('visible', value);
      crosshair?.classList.remove('paintable', 'spraying');
    },
    dispose() {
      domElement.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('keydown', onKeyDown);
      sizeIndicator.remove();
      colorIndicator.remove();
      domElement.removeEventListener('contextmenu', onContextMenu);
      for (const mark of marks) scene.remove(mark);
      geometry.dispose();
      sprayTexture.dispose();
      for (const material of materials) material.dispose();
    }
  };
}
