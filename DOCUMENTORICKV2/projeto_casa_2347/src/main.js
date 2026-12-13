import * as THREE from 'three';
import { clamp, lerp } from './prng.js';
import { createCharacterEntity, placeCharacter, drawCharacterRig } from './characters.js';
import { TOTAL_DURATION, CHARACTER_SPECS, getShotAt, isVoiceActive } from './shots.js';
import { buildSet01TownNight, getGroundY as getGround01, lightingPreset as light01 } from './sets/set_01_town_night.js';
import { buildSet02DeadEndHouse, getGroundY as getGround02, lightingPreset as light02 } from './sets/set_02_dead_end_house.js';
import { buildSet03TvLivingRoom, getGroundY as getGround03, lightingPreset as light03 } from './sets/set_03_tv_living_room.js';
import { buildSet04HouseHallwayPhotos, getGroundY as getGround04, lightingPreset as light04 } from './sets/set_04_house_hallway_photos.js';

const WIDTH = 1080;
const HEIGHT = 1920;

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
scene.background = new THREE.Color(light01.skyHex);
scene.fog = new THREE.FogExp2(light01.fogColor, light01.fogDensity);

const camera = new THREE.PerspectiveCamera(45, WIDTH / HEIGHT, 0.1, 220);

const hemi = new THREE.HemisphereLight(light01.hemiSky, light01.hemiGround, light01.hemiIntensity);
scene.add(hemi);

const sunLight = new THREE.DirectionalLight(light01.sunColor, light01.sunIntensity);
sunLight.position.set(...light01.sunPos);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 55;
sunLight.shadow.camera.left = -14;
sunLight.shadow.camera.right = 14;
sunLight.shadow.camera.top = 14;
sunLight.shadow.camera.bottom = -14;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

// Build all 4 modular 3D sets
const set01Group = buildSet01TownNight();
const set02Built = buildSet02DeadEndHouse();
const set03Built = buildSet03TvLivingRoom();
const set04Built = buildSet04HouseHallwayPhotos();

const SETS = {
  set_01_town_night: { group: set01Group, getGroundY: getGround01, lighting: light01 },
  set_02_dead_end_house: { group: set02Built.group, getGroundY: getGround02, lighting: light02, tvRig: set02Built.tvRig },
  set_03_tv_living_room: { group: set03Built.group, getGroundY: getGround03, lighting: light03, tvRig: set03Built.tvRig },
  set_04_house_hallway_photos: { group: set04Built.group, getGroundY: getGround04, lighting: light04 },
};

Object.values(SETS).forEach((s) => {
  s.group.visible = false;
  scene.add(s.group);
});

// Create 2.5D articulated characters
const CHARS = {
  lucas: createCharacterEntity(CHARACTER_SPECS.lucas),
  ana: createCharacterEntity(CHARACTER_SPECS.ana),
  carlos: createCharacterEntity(CHARACTER_SPECS.carlos),
};
Object.values(CHARS).forEach((ent) => {
  ent.mesh.visible = false;
  ent.shadowDisc.visible = false;
  scene.add(ent.mesh);
  scene.add(ent.shadowDisc);
});

const _camFwd = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _worldUp = new THREE.Vector3(0, 1, 0);
const _projVec = new THREE.Vector3();
const _lookVec = new THREE.Vector3();
const _camPos = new THREE.Vector3();

function applyLighting(preset) {
  scene.background.setHex(preset.skyHex);
  scene.fog.color.setHex(preset.fogColor);
  scene.fog.density = preset.fogDensity;
  hemi.color.setHex(preset.hemiSky);
  hemi.groundColor.setHex(preset.hemiGround);
  hemi.intensity = preset.hemiIntensity;
  sunLight.color.setHex(preset.sunColor);
  sunLight.intensity = preset.sunIntensity;
  sunLight.position.set(...preset.sunPos);
}

/**
 * Head-safe & edge-safe autoFrame: ensures visible characters stay within
 * ndcY <= 0.86 (headroom) and |ndcX| <= 0.62 (side margin).
 */
function ensureHeadSafeCamera(camPos, lookPos, charCoords, getGroundY) {
  if (!charCoords.length) return;
  for (let iter = 0; iter < 12; iter++) {
    camera.position.copy(camPos);
    camera.lookAt(lookPos);
    camera.updateMatrixWorld();

    let needsPullBack = false;
    let maxNdcY = -99;
    let maxAbsX = 0;

    for (const ch of charCoords) {
      const gy = getGroundY(ch.x, ch.z);
      const headY = gy + ch.heightM;
      _projVec.set(ch.x, headY, ch.z).project(camera);
      maxNdcY = Math.max(maxNdcY, _projVec.y);
      maxAbsX = Math.max(maxAbsX, Math.abs(_projVec.x));

      _projVec.set(ch.x, gy + ch.heightM * 0.5, ch.z).project(camera);
      maxAbsX = Math.max(maxAbsX, Math.abs(_projVec.x));
    }

    if (maxNdcY > 0.86 || maxAbsX > 0.62) {
      needsPullBack = true;
    }
    if (!needsPullBack) break;

    const dir = camPos.clone().sub(lookPos);
    dir.multiplyScalar(1.09);
    camPos.copy(lookPos).add(dir);
  }
}

function easeInOut(t) {
  const u = clamp(t, 0, 1);
  return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
}

export function renderFrame(rawT) {
  const t = clamp(Number(rawT) || 0, 0, TOTAL_DURATION);
  const shot = getShotAt(t);
  const dur = Math.max(0.01, shot.end - shot.start);
  const u = easeInOut((t - shot.start) / dur);

  // 1. Active-Set Culling
  for (const [id, s] of Object.entries(SETS)) {
    s.group.visible = id === shot.setId;
  }
  const activeSet = SETS[shot.setId];
  applyLighting(activeSet.lighting);

  // Update CRT TV canvas if visible
  if (activeSet.tvRig) {
    activeSet.tvRig.updateScreen(shot.tvMode || 'cctv_sleep', t);
  }

  // 2. Interpolate Camera
  _camPos.set(
    lerp(shot.camStart[0], shot.camEnd[0], u),
    lerp(shot.camStart[1], shot.camEnd[1], u),
    lerp(shot.camStart[2], shot.camEnd[2], u)
  );
  _lookVec.set(
    lerp(shot.lookStart[0], shot.lookEnd[0], u),
    lerp(shot.lookStart[1], shot.lookEnd[1], u),
    lerp(shot.lookStart[2], shot.lookEnd[2], u)
  );

  // Pre-compute character positions for autoFrame
  const activeChars = (shot.chars || []).map((c) => {
    const x = lerp(c.x0, c.x1, u);
    const z = lerp(c.z0, c.z1, u);
    const ent = CHARS[c.id];
    return { ...c, x, z, heightM: ent.spec.heightM };
  });

  ensureHeadSafeCamera(_camPos, _lookVec, activeChars, activeSet.getGroundY);
  camera.position.copy(_camPos);
  camera.lookAt(_lookVec);
  camera.updateMatrixWorld();

  // Compute camera right vector for strict anti-moonwalk dot product
  camera.getWorldDirection(_camFwd);
  _camRight.crossVectors(_camFwd, _worldUp).normalize();

  // 3. Hide all characters first, then place & draw active ones
  Object.values(CHARS).forEach((ent) => {
    ent.mesh.visible = false;
    ent.shadowDisc.visible = false;
  });

  const qaReport = [];
  const voiceOn = isVoiceActive(t);

  for (const c of activeChars) {
    const ent = CHARS[c.id];
    const vx = (c.x1 - c.x0) / dur;
    const vz = (c.z1 - c.z0) / dur;
    const speed = Math.hypot(vx, vz);

    // Anti-skating: walk/run ONLY when moving > 0.05 m/s
    let action = c.action || 'idle';
    if (speed > 0.05) {
      action = action === 'run' ? 'run' : 'walk';
    } else if (action === 'walk' || action === 'run') {
      action = 'idle';
    }

    // Anti-moonwalk: dot(velocity, camRight) locks state.dir
    let dir = c.dir || 1;
    let dot = 0;
    if (speed > 0.05) {
      dot = vx * _camRight.x + vz * _camRight.z;
      dir = dot >= 0 ? 1 : -1;
    }

    const groundY = activeSet.getGroundY(c.x, c.z);
    const bounceY = (action === 'walk' || action === 'run')
      ? Math.abs(Math.sin(t * (action === 'run' ? 11.5 : 6.8))) * 0.03
      : 0;

    ent.mesh.visible = true;
    ent.shadowDisc.visible = true;
    placeCharacter(ent, camera, { x: c.x, groundY, z: c.z, bounceY });

    const speaking = Boolean(c.talk) && voiceOn;
    drawCharacterRig(ent, {
      action,
      facing: c.facing || 'threeQuarter',
      expression: c.expr || 'neutral',
      speaking,
      dir,
    }, t);

    // Record NDC bounds for QA verification
    const headProj = new THREE.Vector3(c.x, groundY + ent.spec.heightM, c.z).project(camera);
    const footProj = new THREE.Vector3(c.x, groundY, c.z).project(camera);
    qaReport.push({
      id: c.id,
      action,
      speed: Number(speed.toFixed(3)),
      dir,
      dot: Number(dot.toFixed(3)),
      groundY,
      headNdcY: Number(headProj.y.toFixed(3)),
      centerNdcX: Number(headProj.x.toFixed(3)),
      footNdcY: Number(footProj.y.toFixed(3)),
    });
  }

  window.__QA_STATE__ = {
    t: Number(t.toFixed(3)),
    shotId: shot.id,
    setId: shot.setId,
    drawCalls: renderer.info.render.calls,
    chars: qaReport,
  };

  renderer.render(scene, camera);
}

// Deterministic HyperFrames Master Timeline
let currentTime = 0;
const tl = {
  duration: () => TOTAL_DURATION,
  totalDuration: () => TOTAL_DURATION,
  paused: () => true,
  pause: () => tl,
  play: () => tl,
  time: (val) => {
    if (val === undefined) return currentTime;
    currentTime = clamp(Number(val) || 0, 0, TOTAL_DURATION);
    renderFrame(currentTime);
    return tl;
  },
  seek: (val) => {
    currentTime = clamp(Number(val) || 0, 0, TOTAL_DURATION);
    renderFrame(currentTime);
    return tl;
  },
  progress: (val) => {
    if (val === undefined) return currentTime / TOTAL_DURATION;
    currentTime = clamp(Number(val) || 0, 0, 1) * TOTAL_DURATION;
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
