export const GAME_CONFIG = {
  world: {
    size: 180,
    groundY: 0,
    background: 0x9ca99d,
    fogNear: 65,
    fogFar: 155
  },
  player: {
    eyeHeight: 1.68,
    radius: 0.36,
    walkSpeed: 5.2,
    sprintSpeed: 8.4,
    mouseSensitivity: 0.0016,
    lookSmoothing: 24,
    movementSmoothing: 14,
    maxPitch: Math.PI * 0.46
  },
  graphics: {
    pixelRatioLimit: 1.5,
    shadows: false
  }
};
