import * as THREE from 'three';
import { createBillboardCharacter } from './char_rig_2d.js';
import { buildAllWorlds, getGroundY } from './sets/worlds_manager.js';

const DURATION = 67.63;
const WIDTH = 1080;
const HEIGHT = 1920;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeInOutCubic = (t) => {
  const u = clamp(t, 0, 1);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
};

const glCanvas = document.getElementById('gl');

const renderer = new THREE.WebGLRenderer({
  canvas: glCanvas,
  antialias: true,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(1);
renderer.setSize(WIDTH, HEIGHT, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x22304a);
scene.fog = new THREE.FogExp2(0x3a4a66, 0.015);

const camera = new THREE.PerspectiveCamera(46, WIDTH / HEIGHT, 0.1, 200);

const hemi = new THREE.HemisphereLight(0x7e96bd, 0x3b342c, 0.78);
scene.add(hemi);

const sunLight = new THREE.DirectionalLight(0xc4d6f2, 1.35);
sunLight.position.set(-8, 14, 8);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(512, 512);
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 40;
sunLight.shadow.camera.left = -10;
sunLight.shadow.camera.right = 10;
sunLight.shadow.camera.top = 10;
sunLight.shadow.camera.bottom = -10;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

const worlds = buildAllWorlds(scene);

// Metric-Scale 2.5D Characters (1 unit = 1.0 m)
const chars = {
  lucas: createBillboardCharacter(scene, {
    heightM: 1.70,
    shirt: '#3C78A8',
    pattern: 'stripes',
    hair: '#3E271C',
    belt: '#2E221D',
    seed: 1.1,
  }),
  ana: createBillboardCharacter(scene, {
    heightM: 1.66,
    shirt: '#C45343',
    hair: '#4A2C1D',
    belt: '#2E221D',
    seed: 2.3,
  }),
  marcos: createBillboardCharacter(scene, {
    heightM: 1.72,
    shirt: '#E8A849',
    hat: 'cap',
    hair: '#2E221D',
    belt: '#3A261B',
    seed: 3.7,
  }),
};

// 24 Dynamic Shots synced to the 67.63s narration
const SHOTS = [
  // Beat 1-2: Town square at 23:47 (0.00 - 9.42s)
  { start: 0.00, end: 2.50, set: 'set_town_square', camStart: [4.5, 13.0, 12.0], camEnd: [1.5, 11.2, 4.5], lookStart: [0, 9.8, -7.2], lookEnd: [0, 10.6, -7.2], fov: 46 },
  { start: 2.50, end: 5.00, set: 'set_town_square', camStart: [-1.8, 1.85, 3.8], camEnd: [-0.8, 1.70, 3.0], lookStart: [-0.5, 1.35, -0.5], lookEnd: [-0.2, 1.55, -1.0], fov: 46 },
  { start: 5.00, end: 7.50, set: 'set_town_square', camStart: [0.4, 1.65, 2.2], camEnd: [0.1, 1.58, 1.75], lookStart: [-0.2, 1.32, -0.5], lookEnd: [-0.2, 1.35, -0.5], fov: 42 },
  { start: 7.50, end: 9.42, set: 'set_town_square', camStart: [1.8, 1.65, 3.4], camEnd: [0.8, 1.60, 2.9], lookStart: [0.4, 1.25, -0.7], lookEnd: [0.4, 1.30, -0.7], fov: 45 },

  // Beat 3: Morning dead-end street & mysterious house appears (9.42 - 17.57s)
  { start: 9.42, end: 12.20, set: 'set_deadend_street', camStart: [-1.2, 1.75, 7.2], camEnd: [-1.0, 1.65, 4.8], lookStart: [-1.8, 1.25, 1.0], lookEnd: [-1.2, 1.25, -0.5], fov: 46 },
  { start: 12.20, end: 14.80, set: 'set_deadend_street', camStart: [0.0, 2.6, 4.5], camEnd: [0.0, 2.3, -2.5], lookStart: [0.0, 2.3, -12.0], lookEnd: [0.0, 2.5, -12.0], fov: 46 },
  { start: 14.80, end: 17.57, set: 'set_deadend_street', camStart: [1.6, 1.65, 2.6], camEnd: [0.9, 1.55, 2.1], lookStart: [0.0, 1.25, -0.8], lookEnd: [0.0, 1.25, -0.8], fov: 44 },

  // Beat 4: Open windows, lights on, TV on (17.57 - 22.46s)
  { start: 17.57, end: 20.00, set: 'set_deadend_street', camStart: [0.4, 2.2, -4.5], camEnd: [0.0, 2.1, -6.8], lookStart: [0.0, 2.1, -12.0], lookEnd: [0.0, 2.0, -12.0], fov: 44 },
  { start: 20.00, end: 22.46, set: 'set_house_livingroom', camStart: [1.6, 1.55, 1.8], camEnd: [0.5, 1.35, 0.4], lookStart: [0.0, 1.12, -2.2], lookEnd: [0.0, 1.12, -2.2], fov: 45 },

  // Beat 5: Security cameras showing residents sleeping (22.46 - 29.83s)
  { start: 22.46, end: 26.00, set: 'set_house_livingroom', camStart: [0.0, 1.18, -0.75], camEnd: [0.0, 1.13, -1.18], lookStart: [0.0, 1.11, -2.2], lookEnd: [0.0, 1.11, -2.2], fov: 40 },
  { start: 26.00, end: 29.83, set: 'set_house_livingroom', camStart: [-1.4, 1.32, -0.5], camEnd: [-0.8, 1.22, -0.9], lookStart: [0.0, 1.11, -2.2], lookEnd: [0.0, 1.11, -2.2], fov: 42 },

  // Beat 6: Curious, some enter the house (29.83 - 33.15s)
  { start: 29.83, end: 33.15, set: 'set_house_livingroom', camStart: [-1.2, 1.62, 2.8], camEnd: [-0.4, 1.52, 2.1], lookStart: [0.0, 1.15, -0.5], lookEnd: [0.0, 1.15, -0.8], fov: 46 },

  // Beat 7: Dozens of old photographs inside (33.15 - 38.83s)
  { start: 33.15, end: 36.00, set: 'set_photo_gallery', camStart: [-1.1, 1.55, 0.75], camEnd: [0.7, 1.48, 0.55], lookStart: [0.0, 0.85, -0.55], lookEnd: [0.0, 0.85, -0.55], fov: 43 },
  { start: 36.00, end: 38.83, set: 'set_photo_gallery', camStart: [1.4, 1.62, 1.6], camEnd: [0.9, 1.55, 1.25], lookStart: [0.0, 1.22, -0.6], lookEnd: [0.0, 1.22, -0.6], fov: 44 },

  // Beat 8: Last photograph taken that morning (38.83 - 45.19s)
  { start: 38.83, end: 42.00, set: 'set_photo_gallery', camStart: [0.0, 1.50, 0.25], camEnd: [0.0, 1.32, -0.05], lookStart: [0.0, 0.84, -0.52], lookEnd: [0.0, 0.84, -0.52], fov: 42 },
  { start: 42.00, end: 45.19, set: 'set_photo_gallery', camStart: [-1.3, 1.58, 1.45], camEnd: [-0.8, 1.52, 1.15], lookStart: [0.0, 1.28, -0.65], lookEnd: [0.0, 1.28, -0.65], fov: 42 },

  // Beat 9: Frightening detail — all from behind (45.19 - 52.41s)
  { start: 45.19, end: 47.11, set: 'set_photo_gallery', camStart: [0.0, 1.30, -0.10], camEnd: [0.0, 1.18, -0.25], lookStart: [0.0, 0.84, -0.52], lookEnd: [0.0, 0.84, -0.52], fov: 40 },
  { start: 47.11, end: 52.41, set: 'set_photo_gallery', camStart: [0.0, 1.16, -0.28], camEnd: [0.0, 1.07, -0.36], lookStart: [0.0, 0.84, -0.52], lookEnd: [0.0, 0.84, -0.52], fov: 38 },

  // Beat 10: That night at 23:47, clocks stopped again (52.41 - 57.55s)
  { start: 52.41, end: 55.00, set: 'set_town_square', camStart: [-2.0, 8.8, 4.5], camEnd: [0.0, 8.5, -1.5], lookStart: [0, 8.4, -6.3], lookEnd: [0, 8.4, -6.3], fov: 44 },
  { start: 55.00, end: 57.55, set: 'set_bedroom_night', camStart: [0.4, 1.35, 0.5], camEnd: [-0.1, 1.15, -0.8], lookStart: [-0.2, 0.72, -2.2], lookEnd: [-0.2, 0.68, -2.2], fov: 44 },

  // Beat 11: Voice coming out of the TVs (57.55 - 62.64s)
  { start: 57.55, end: 60.10, set: 'set_bedroom_night', camStart: [-0.8, 1.45, 0.8], camEnd: [0.4, 1.32, -0.1], lookStart: [1.3, 1.15, -1.9], lookEnd: [1.5, 1.18, -2.0], fov: 44 },
  { start: 60.10, end: 62.64, set: 'set_house_livingroom', camStart: [0.8, 1.25, -0.4], camEnd: [0.0, 1.15, -1.0], lookStart: [0.0, 1.11, -2.2], lookEnd: [0.0, 1.11, -2.2], fov: 41 },

  // Beat 12: "Agora que vocês descobriram a casa..." (62.64 - 67.63s)
  { start: 62.64, end: 65.20, set: 'set_bedroom_night', camStart: [1.1, 1.25, -0.8], camEnd: [1.35, 1.20, -1.25], lookStart: [1.72, 1.18, -2.0], lookEnd: [1.72, 1.18, -2.0], fov: 40 },
  { start: 65.20, end: 67.63, set: 'set_deadend_street', isNight: true, camStart: [0.0, 2.2, -5.0], camEnd: [0.0, 2.8, 1.5], lookStart: [0.0, 2.4, -12.0], lookEnd: [0.0, 2.4, -12.0], fov: 46 },
];

const _camPos = new THREE.Vector3();
const _lookAt = new THREE.Vector3();
const _camFwd = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _worldUp = new THREE.Vector3(0, 1, 0);

function computeDir(vx, vz, fallbackDir = 1) {
  if (Math.hypot(vx, vz) <= 0.05) return fallbackDir;
  camera.getWorldDirection(_camFwd);
  _camFwd.y = 0;
  if (_camFwd.lengthSq() < 1e-6) _camFwd.set(0, 0, -1);
  _camFwd.normalize();
  _camRight.crossVectors(_camFwd, _worldUp).normalize();
  return vx * _camRight.x + vz * _camRight.z >= 0 ? 1 : -1;
}

function hideAllChars() {
  for (const c of Object.values(chars)) c.setVisible(false);
}

function renderFrame(rawT) {
  const t = clamp(Number(rawT) || 0, 0, DURATION);
  const shot = SHOTS.find((s) => t >= s.start && t < s.end) || SHOTS[SHOTS.length - 1];
  const dur = Math.max(0.001, shot.end - shot.start);
  const u = easeInOutCubic((t - shot.start) / dur);

  // 1. Active-Set Culling
  worlds.setActive(shot.set);
  worlds.updateLighting(t, shot.set, Boolean(shot.isNight), sunLight, hemi, scene);

  // 2. Camera Evaluation
  _camPos.set(
    lerp(shot.camStart[0], shot.camEnd[0], u) + Math.sin(t * 1.6) * 0.012,
    lerp(shot.camStart[1], shot.camEnd[1], u) + Math.cos(t * 1.3) * 0.010,
    lerp(shot.camStart[2], shot.camEnd[2], u)
  );
  _lookAt.set(
    lerp(shot.lookStart[0], shot.lookEnd[0], u),
    lerp(shot.lookStart[1], shot.lookEnd[1], u),
    lerp(shot.lookStart[2], shot.lookEnd[2], u)
  );
  camera.fov = shot.fov || 46;
  camera.position.copy(_camPos);
  camera.lookAt(_lookAt);
  camera.updateProjectionMatrix();

  // 3. Stage & Redraw ONLY Visible Characters & Dynamic Screens
  hideAllChars();
  const gY = getGroundY(shot.set, 0, -0.5);

  if (shot.set === 'set_town_square') {
    if (t >= 2.50 && t < 9.42) {
      // Lucas walks in 2.50..4.00, then stops immediately to idle
      const walkU = clamp((t - 2.50) / 1.50, 0, 1);
      const lx = lerp(-1.5, -0.2, walkU);
      const vx = t >= 2.50 && t < 4.00 ? 0.86 : 0;
      const isMoving = Math.hypot(vx, 0) > 0.05;
      chars.lucas.update(lx, getGroundY('set_town_square', lx, -0.5), -0.5, camera, {
        action: isMoving ? 'walk' : 'idle',
        emotion: t > 5.0 ? 'worried' : 'neutral',
        dir: computeDir(vx, 0, 1),
        stridePhase: walkU * 7.5,
      }, t);

      if (t >= 5.00) {
        chars.ana.update(1.05, getGroundY('set_town_square', 1.05, -0.8), -0.8, camera, {
          action: 'idle',
          emotion: 'worried',
          dir: -1,
        }, t);
      }
    }
  } else if (shot.set === 'set_deadend_street') {
    if (t >= 9.42 && t < 12.20) {
      const walkU = clamp((t - 9.42) / 2.78, 0, 1);
      const lx = lerp(-3.6, -2.7, walkU);
      const lz = lerp(2.2, -0.5, walkU);
      const vx = 0.32;
      const vz = -0.97;
      chars.lucas.update(lx, getGroundY('set_deadend_street', lx, lz), lz, camera, {
        action: Math.hypot(vx, vz) > 0.05 ? 'walk' : 'idle',
        emotion: 'neutral',
        dir: computeDir(vx, vz, 1),
        stridePhase: walkU * 10.0,
      }, t);

      const ax = lx + 0.75;
      const az = lz + 0.35;
      chars.ana.update(ax, getGroundY('set_deadend_street', ax, az), az, camera, {
        action: Math.hypot(vx, vz) > 0.05 ? 'walk' : 'idle',
        emotion: 'neutral',
        dir: computeDir(vx, vz, 1),
        stridePhase: walkU * 10.0 + 0.8,
      }, t);
    } else if (t >= 14.80 && t < 17.57) {
      chars.lucas.update(-0.85, getGroundY('set_deadend_street', -0.85, -0.8), -0.8, camera, {
        action: 'idle',
        emotion: 'surprised',
        dir: 1,
      }, t);
      chars.ana.update(0.15, getGroundY('set_deadend_street', 0.15, -0.9), -0.9, camera, {
        action: 'idle',
        emotion: 'surprised',
        dir: -1,
      }, t);
      chars.marcos.update(1.05, getGroundY('set_deadend_street', 1.05, -0.7), -0.7, camera, {
        action: 'idle',
        emotion: 'worried',
        dir: -1,
      }, t);
    }
  } else if (shot.set === 'set_house_livingroom') {
    const tvMode = t >= 57.55 ? 'voice' : 'cctv';
    worlds.sets.set_house_livingroom.userData.updateTV(t, tvMode);

    if (t >= 29.83 && t < 33.15) {
      const walkU = clamp((t - 29.83) / 2.20, 0, 1);
      const isMoving = walkU < 1.0;
      const lx = lerp(-1.4, -0.45, walkU);
      const lz = lerp(1.0, -0.4, walkU);
      const vx = isMoving ? 0.43 : 0;
      const vz = isMoving ? -0.63 : 0;
      chars.lucas.update(lx, gY, lz, camera, {
        action: Math.hypot(vx, vz) > 0.05 ? 'walk' : 'idle',
        emotion: 'worried',
        dir: computeDir(vx, vz, 1),
        stridePhase: walkU * 8.5,
      }, t);

      const ax = lerp(-2.1, 0.55, walkU);
      const az = lerp(1.2, -0.25, walkU);
      chars.ana.update(ax, gY, az, camera, {
        action: Math.hypot(vx, vz) > 0.05 ? 'walk' : 'idle',
        emotion: 'surprised',
        dir: computeDir(vx, vz, -1),
        stridePhase: walkU * 8.5 + 0.6,
      }, t);
    }
  } else if (shot.set === 'set_photo_gallery') {
    if ((t >= 36.00 && t < 38.83) || (t >= 42.00 && t < 45.19)) {
      chars.lucas.update(-0.55, gY, -1.25, camera, {
        action: 'idle',
        emotion: t >= 42.0 ? 'worried' : 'surprised',
        dir: 1,
      }, t);
      chars.ana.update(0.55, gY, -1.20, camera, {
        action: 'idle',
        emotion: 'worried',
        dir: -1,
      }, t);
    }
  } else if (shot.set === 'set_bedroom_night') {
    const tvPhase = t < 57.55 ? 'off' : t < 62.64 ? 'voice' : 'eye';
    worlds.sets.set_bedroom_night.userData.updateTV(t, tvPhase);

    if (t >= 57.55 && t < 60.10) {
      chars.lucas.update(-0.55, gY, -0.85, camera, {
        action: 'idle',
        emotion: 'surprised',
        dir: 1,
      }, t);
    }
  }

  renderer.render(scene, camera);
}

// Deterministic HyperFrames Master Timeline
let currentTime = 0;
const tl = {
  duration: () => DURATION,
  totalDuration: () => DURATION,
  paused: () => true,
  pause: () => tl,
  play: () => tl,
  time: (val) => {
    if (val === undefined) return currentTime;
    currentTime = clamp(Number(val) || 0, 0, DURATION);
    renderFrame(currentTime);
    return tl;
  },
  seek: (val) => {
    currentTime = clamp(Number(val) || 0, 0, DURATION);
    renderFrame(currentTime);
    return tl;
  },
  progress: (val) => {
    if (val === undefined) return currentTime / DURATION;
    currentTime = clamp(Number(val) || 0, 0, 1) * DURATION;
    renderFrame(currentTime);
    return tl;
  },
};

window.__timelines = window.__timelines || {};
window.__timelines[''] = tl;
window.__timelines['main'] = tl;
window.__renderFrame = renderFrame;

window.addEventListener('hf-seek', (ev) => {
  const t = typeof ev.detail === 'number' ? ev.detail : (ev.detail?.time ?? 0);
  tl.seek(t);
});

renderFrame(0);
