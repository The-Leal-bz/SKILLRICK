import * as THREE from '../assets/vendor/three.module.js';
import { clamp, lerp, smoothstep } from './prng.js';
import { createCharacterEntity, placeCharacter, drawCharacterRig } from './characters.js';
import { createTownSquareSet } from './sets/set_01_town_square.js';
import { createDayStreetSet } from './sets/set_02_day_street.js';
import { createHouseInteriorSet } from './sets/set_03_house_interior.js';
import { createBedroomNightSet } from './sets/set_04_bedroom_night.js';

export const DURATION = 67.631;
const WIDTH = 1080;
const HEIGHT = 1920;

const glCanvas = document.getElementById('gl');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({
    canvas: glCanvas,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
} catch (err) {
  window.__hfStartupError = `WebGLRenderer init failed: ${err?.message || err}`;
  throw err;
}
renderer.setPixelRatio(1);
renderer.setSize(WIDTH, HEIGHT, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x2A3B59);
scene.fog = new THREE.FogExp2(0x364863, 0.014);

const camera = new THREE.PerspectiveCamera(46, WIDTH / HEIGHT, 0.1, 180);

// Lights
const hemiLight = new THREE.HemisphereLight(0x7E96BD, 0x3B342C, 0.78);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xC4D6F2, 1.45);
keyLight.position.set(8, 15, 9);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(512, 512);
keyLight.shadow.camera.near = 1;
keyLight.shadow.camera.far = 42;
keyLight.shadow.camera.left = -10;
keyLight.shadow.camera.right = 10;
keyLight.shadow.camera.top = 10;
keyLight.shadow.camera.bottom = -10;
keyLight.shadow.bias = -0.0006;
scene.add(keyLight);

const accentPoint = new THREE.PointLight(0x74D8FF, 0, 8);
scene.add(accentPoint);

// Build 4 modular 3D sets
const sets = {
  town: createTownSquareSet(),
  street: createDayStreetSet(),
  interior: createHouseInteriorSet(),
  bedroom: createBedroomNightSet(),
};
Object.values(sets).forEach((s) => {
  s.group.visible = false;
  scene.add(s.group);
});

// Stylized 2.5D Characters (matching ref_01..ref_07)
const chars = {
  cidadao: createCharacterEntity({
    id: 'cidadao',
    heightM: 1.70,
    shirtColor: '#4BA378',
    shirtPattern: 'stripes',
    stripeColor: 'rgba(20,65,42,0.28)',
    hairColor: '#4A3222',
    beltColor: '#3A281F',
  }),
  vizinho1: createCharacterEntity({
    id: 'vizinho1',
    heightM: 1.68,
    shirtColor: '#F0C445',
    hairColor: '#3B2820',
    hatColor: '#C84B3C',
    beltColor: '#33241D',
  }),
  vizinho2: createCharacterEntity({
    id: 'vizinho2',
    heightM: 1.66,
    shirtColor: '#6D88C4',
    shirtPattern: 'overalls',
    overallsColor: '#3E5E8E',
    hairColor: '#5C3A26',
  }),
};
Object.values(chars).forEach((c) => {
  c.mesh.visible = false;
  c.shadowDisc.visible = false;
  scene.add(c.mesh);
  scene.add(c.shadowDisc);
});

const WORLD_UP = new THREE.Vector3(0, 1, 0);
const _camFwd = new THREE.Vector3();
const _camRight = new THREE.Vector3();

function computeDir(vx, vz, camPos, lookPos) {
  _camFwd.subVectors(lookPos, camPos).normalize();
  _camRight.crossVectors(_camFwd, WORLD_UP).normalize();
  const dot = vx * _camRight.x + vz * _camRight.z;
  return dot >= 0 ? 1 : -1;
}

function applyLightingMood(mood, t) {
  if (mood === 'night_square') {
    scene.background.setHex(0x22324F);
    scene.fog.color.setHex(0x30425E);
    scene.fog.density = 0.014;
    hemiLight.color.setHex(0x7E96BD);
    hemiLight.groundColor.setHex(0x3B342C);
    hemiLight.intensity = 0.80;
    keyLight.color.setHex(0xC4D6F2);
    keyLight.intensity = 1.40;
    keyLight.position.set(8, 15, 9);
    accentPoint.intensity = 0;
  } else if (mood === 'day_street') {
    scene.background.setHex(0x88BEF0);
    scene.fog.color.setHex(0xC6DCF2);
    scene.fog.density = 0.010;
    hemiLight.color.setHex(0xCBE3FF);
    hemiLight.groundColor.setHex(0x756854);
    hemiLight.intensity = 0.92;
    keyLight.color.setHex(0xFFF4DE);
    keyLight.intensity = 1.95;
    keyLight.position.set(10, 16, 10);
    accentPoint.intensity = 0;
  } else if (mood === 'interior_dim') {
    scene.background.setHex(0x202A33);
    scene.fog.color.setHex(0x2B3845);
    scene.fog.density = 0.009;
    hemiLight.color.setHex(0xBFD4E8);
    hemiLight.groundColor.setHex(0x3D454F);
    hemiLight.intensity = 0.78;
    keyLight.color.setHex(0xFFE6BA);
    keyLight.intensity = 1.65;
    keyLight.position.set(-4, 9, 6);
    accentPoint.color.setHex(0x74D8FF);
    accentPoint.position.set(-1.3, 1.3, -1.4);
    accentPoint.intensity = 1.1 + 0.25 * Math.sin(t * 10);
  } else if (mood === 'interior_night') {
    scene.background.setHex(0x0D141D);
    scene.fog.color.setHex(0x131D29);
    scene.fog.density = 0.012;
    hemiLight.color.setHex(0x527499);
    hemiLight.groundColor.setHex(0x1E242E);
    hemiLight.intensity = 0.45;
    keyLight.color.setHex(0x7BA4D4);
    keyLight.intensity = 0.65;
    keyLight.position.set(-4, 9, 6);
    accentPoint.color.setHex(0x78E4FF);
    accentPoint.position.set(-1.3, 1.25, -1.4);
    accentPoint.intensity = 2.0 + 0.55 * Math.sin(t * 12);
  } else if (mood === 'bedroom_night') {
    scene.background.setHex(0x121A26);
    scene.fog.color.setHex(0x1A2535);
    scene.fog.density = 0.011;
    hemiLight.color.setHex(0x7E96BD);
    hemiLight.groundColor.setHex(0x242833);
    hemiLight.intensity = 0.62;
    keyLight.color.setHex(0x98BCEB);
    keyLight.intensity = 1.15;
    keyLight.position.set(-5, 8, 5);
    accentPoint.color.setHex(0x78E4FF);
    accentPoint.position.set(1.3, 1.2, -1.4);
    accentPoint.intensity = t >= 58.23 ? (1.8 + 0.45 * Math.sin(t * 11)) : 0;
  } else if (mood === 'night_street') {
    scene.background.setHex(0x121B2B);
    scene.fog.color.setHex(0x1C283B);
    scene.fog.density = 0.018;
    hemiLight.color.setHex(0x5B749B);
    hemiLight.groundColor.setHex(0x211F24);
    hemiLight.intensity = 0.52;
    keyLight.color.setHex(0x9BB8E0);
    keyLight.intensity = 0.85;
    keyLight.position.set(8, 14, 9);
    accentPoint.intensity = 0;
  }
}

// 23 Dynamic Shots synced to exact narration beats (67.631s)
const SHOTS = [
  // 0.00 - 7.52: "Nessa cidade, todas as noites, exatamente às 23:47 minutos, os relógios paravam por um minuto."
  { start: 0.00, end: 2.55, set: 'town', mood: 'night_square', camStart: [7.5, 9.5, 11.5], camEnd: [2.5, 6.2, 7.2], lookStart: [0, 5.5, -9.5], lookEnd: [0, 7.5, -10.2], fov: 46 },
  { start: 2.55, end: 5.20, set: 'town', mood: 'night_square', camStart: [0.4, 8.8, -4.6], camEnd: [0.0, 9.5, -6.2], lookStart: [0, 9.55, -8.8], lookEnd: [0, 9.6, -8.8], fov: 38 },
  { start: 5.20, end: 7.52, set: 'town', mood: 'night_square', camStart: [-1.4, 1.45, 2.8], camEnd: [-0.4, 1.42, 2.5], lookStart: [-0.4, 1.05, -1.6], lookEnd: [0.1, 1.05, -1.6], fov: 44 },

  // 7.52 - 9.60: "Ninguém sabia o motivo."
  { start: 7.52, end: 9.60, set: 'town', mood: 'night_square', camStart: [2.2, 1.48, 1.9], camEnd: [1.5, 1.45, 1.6], lookStart: [0.0, 1.05, -1.6], lookEnd: [0.0, 1.08, -1.6], fov: 42 },

  // 9.60 - 13.03: "Os moradores já haviam se acostumado,"
  { start: 9.60, end: 13.03, set: 'street', mood: 'day_street', hasHouse: false, camStart: [-1.2, 1.55, 6.5], camEnd: [-2.0, 1.48, 2.8], lookStart: [-3.2, 1.0, -2.5], lookEnd: [-2.4, 1.05, -6.0], fov: 46 },

  // 13.03 - 17.73: "até que, numa manhã, uma casa apareceu no fim de uma rua onde antes não existia nada."
  { start: 13.03, end: 15.35, set: 'street', mood: 'day_street', hasHouse: true, camStart: [-1.8, 1.42, 2.4], camEnd: [-1.4, 1.44, 1.6], lookStart: [-1.2, 1.15, -2.5], lookEnd: [0, 1.8, -11.5], fov: 45 },
  { start: 15.35, end: 17.73, set: 'street', mood: 'day_street', hasHouse: true, camStart: [0.6, 1.35, -3.5], camEnd: [0.2, 1.65, -6.8], lookStart: [0, 2.4, -13.5], lookEnd: [0, 2.6, -13.5], fov: 46 },

  // 17.73 - 22.55: "As janelas estavam abertas, a luz acesa e havia uma televisão ligada."
  { start: 17.73, end: 20.23, set: 'street', mood: 'day_street', hasHouse: true, camStart: [-2.2, 2.1, -6.6], camEnd: [1.6, 2.2, -7.2], lookStart: [0, 2.2, -10.8], lookEnd: [1.2, 2.1, -10.8], fov: 42 },
  { start: 20.23, end: 22.55, set: 'interior', mood: 'interior_dim', tvMode: 'cctv', camStart: [0.4, 1.45, 0.8], camEnd: [-0.5, 1.32, -0.1], lookStart: [-1.4, 1.15, -1.8], lookEnd: [-1.5, 1.15, -1.8], fov: 44 },

  // 22.55 - 29.85: "O mais estranho era que, na tela, apareciam imagens de câmeras de segurança mostrando os próprios moradores dormindo."
  { start: 22.55, end: 26.00, set: 'interior', mood: 'interior_dim', tvMode: 'cctv', camStart: [-0.45, 1.32, 0.15], camEnd: [-0.85, 1.24, -0.35], lookStart: [-1.52, 1.15, -1.85], lookEnd: [-1.55, 1.14, -1.85], fov: 44 },
  { start: 26.00, end: 29.85, set: 'interior', mood: 'interior_dim', tvMode: 'cctv', camStart: [-0.85, 1.22, -0.40], camEnd: [-1.05, 1.18, -0.65], lookStart: [-1.55, 1.14, -1.85], lookEnd: [-1.55, 1.14, -1.85], fov: 40 },

  // 29.85 - 32.88: "Curiosos, alguns decidiram entrar na casa."
  { start: 29.85, end: 32.88, set: 'interior', mood: 'interior_dim', tvMode: 'cctv', camStart: [-0.8, 1.45, 0.9], camEnd: [-0.3, 1.42, 0.4], lookStart: [1.8, 1.05, -2.5], lookEnd: [1.4, 1.05, -1.8], fov: 46 },

  // 32.88 - 38.92: "Lá dentro, encontraram dezenas de fotografias antigas, todas mostrando pessoas da cidade."
  { start: 32.88, end: 35.80, set: 'interior', mood: 'interior_dim', tvMode: 'cctv', camStart: [-0.4, 1.48, 0.2], camEnd: [0.4, 1.52, -0.4], lookStart: [0.6, 1.45, -3.2], lookEnd: [1.1, 1.55, -3.2], fov: 44 },
  { start: 35.80, end: 38.92, set: 'interior', mood: 'interior_dim', tvMode: 'cctv', camStart: [0.1, 1.75, -1.6], camEnd: [0.95, 1.85, -1.9], lookStart: [0.6, 1.75, -3.45], lookEnd: [0.85, 1.82, -3.45], fov: 40 },

  // 38.92 - 45.13: "Na última fotografia, tirada naquela mesma manhã, estavam os moradores reunidos em frente à casa,"
  { start: 38.92, end: 42.07, set: 'interior', mood: 'interior_dim', tvMode: 'cctv', camStart: [0.2, 1.45, -0.3], camEnd: [0.55, 1.38, -0.8], lookStart: [1.1, 1.02, -2.2], lookEnd: [1.2, 0.98, -2.4], fov: 44 },
  { start: 42.07, end: 45.13, set: 'interior', mood: 'interior_dim', tvMode: 'cctv', camStart: [1.2, 1.44, -1.30], camEnd: [1.2, 1.32, -1.55], lookStart: [1.2, 0.96, -2.42], lookEnd: [1.2, 0.96, -2.42], fov: 40 },

  // 45.13 - 52.46: "mas havia um detalhe assustador. Todos apareciam de costas, olhando para alguém que não estava na fotografia."
  { start: 45.13, end: 47.44, set: 'interior', mood: 'interior_dim', tvMode: 'cctv', camStart: [1.2, 1.32, -1.55], camEnd: [1.2, 1.22, -1.72], lookStart: [1.2, 0.95, -2.42], lookEnd: [1.2, 0.92, -2.42], fov: 36 },
  { start: 47.44, end: 52.46, set: 'interior', mood: 'interior_dim', tvMode: 'cctv', camStart: [-0.2, 1.44, 0.45], camEnd: [0.2, 1.48, 0.15], lookStart: [0.6, 1.08, -1.6], lookEnd: [0.7, 1.12, -1.6], fov: 44 },

  // 52.46 - 58.23: "Naquela noite, às 23:47 minutos, os relógios pararam novamente,"
  { start: 52.46, end: 55.75, set: 'town', mood: 'night_square', camStart: [-1.2, 6.8, -4.5], camEnd: [0.0, 9.2, -6.0], lookStart: [0, 9.4, -8.8], lookEnd: [0, 9.6, -8.8], fov: 40 },
  { start: 55.75, end: 58.23, set: 'bedroom', mood: 'bedroom_night', camStart: [0.15, 0.96, -1.15], camEnd: [0.15, 0.88, -1.42], lookStart: [0.15, 0.73, -1.93], lookEnd: [0.15, 0.73, -1.93], fov: 38 },

  // 58.23 - 62.52: "e, pela primeira vez, todos ouviram uma voz saindo dos televisores."
  { start: 58.23, end: 62.52, set: 'bedroom', mood: 'bedroom_night', camStart: [-0.45, 1.38, 1.35], camEnd: [0.15, 1.34, 0.65], lookStart: [0.35, 1.05, -1.55], lookEnd: [1.35, 1.12, -1.75], fov: 44 },

  // 62.52 - 67.63: "Agora que vocês descobriram a casa, podemos começar a observar vocês."
  { start: 62.52, end: 65.27, set: 'interior', mood: 'interior_night', tvMode: 'voice', camStart: [-0.55, 1.26, -0.3], camEnd: [-1.08, 1.18, -0.92], lookStart: [-1.52, 1.14, -1.85], lookEnd: [-1.55, 1.14, -1.85], fov: 39 },
  { start: 65.27, end: 67.631, set: 'street', mood: 'night_street', hasHouse: true, camStart: [0.0, 1.6, -4.2], camEnd: [0.0, 2.0, -6.5], lookStart: [0, 2.5, -13.5], lookEnd: [0, 2.7, -13.5], fov: 46 },
];

function getShot(t) {
  for (let i = 0; i < SHOTS.length; i++) {
    if (t >= SHOTS[i].start && t < SHOTS[i].end) return SHOTS[i];
  }
  return SHOTS[SHOTS.length - 1];
}

function hideAllCharacters() {
  Object.values(chars).forEach((c) => {
    c.mesh.visible = false;
    c.shadowDisc.visible = false;
  });
}

function setCharacterPose(entity, cameraPos, lookPos, setObj, {
  x,
  z,
  vx = 0,
  vz = 0,
  facing = 'threeQuarter',
  expression = 'neutral',
  actionOverride = null,
  speaking = false,
  t,
}) {
  entity.mesh.visible = true;
  entity.shadowDisc.visible = true;
  const groundY = setObj.getGroundY(x, z);
  const speed = Math.hypot(vx, vz);
  const action = actionOverride || (speed > 0.05 ? (speed > 2.2 ? 'run' : 'walk') : 'idle');
  const dir = speed > 0.05 ? computeDir(vx, vz, cameraPos, lookPos) : (vx >= 0 ? 1 : -1);

  placeCharacter(entity, camera, { x, groundY, z });
  drawCharacterRig(entity, { action, facing, expression, speaking, dir }, t);
}

export function renderFrame(timeSec) {
  const t = clamp(timeSec, 0, DURATION);
  const shot = getShot(t);

  // 1. Active-Set Culling
  Object.entries(sets).forEach(([key, s]) => {
    s.group.visible = (key === shot.set);
  });

  // 2. Camera interpolation
  const shotDur = Math.max(0.001, shot.end - shot.start);
  const u = smoothstep(0, 1, (t - shot.start) / shotDur);
  const camPos = new THREE.Vector3(
    lerp(shot.camStart[0], shot.camEnd[0], u),
    lerp(shot.camStart[1], shot.camEnd[1], u),
    lerp(shot.camStart[2], shot.camEnd[2], u)
  );
  const lookPos = new THREE.Vector3(
    lerp(shot.lookStart[0], shot.lookEnd[0], u),
    lerp(shot.lookStart[1], shot.lookEnd[1], u),
    lerp(shot.lookStart[2], shot.lookEnd[2], u)
  );
  camera.fov = shot.fov || 45;
  camera.updateProjectionMatrix();
  camera.position.copy(camPos);
  camera.lookAt(lookPos);

  applyLightingMood(shot.mood, t);
  hideAllCharacters();

  const activeSet = sets[shot.set];

  // 3. Per-beat world props & character choreography (anti-moonwalk + grounding)
  if (shot.set === 'town') {
    if (t < 3.4) {
      // Clock ticks from 23:46:55 to 23:47:00 and freezes!
      const sec = Math.min(59.9, 55 + (t / 3.4) * 5);
      sets.town.updateClock(23, 46, sec, 0);
    } else {
      sets.town.updateClock(23, 47, 0, 0.5 + 0.5 * Math.sin(t * 4));
    }

    if (t >= 5.20 && t < 9.60) {
      // Cidadao stands puzzled; Vizinho1 walks in from left (-2.8 -> -0.75) and stops!
      setCharacterPose(chars.cidadao, camPos, lookPos, activeSet, {
        x: 0.55,
        z: -1.6,
        vx: -0.01,
        vz: 0,
        expression: 'worried',
        actionOverride: t >= 7.52 ? 'gesture' : 'idle',
        t,
      });
      const wu = clamp((t - 5.20) / 1.85, 0, 1);
      const vx1 = wu < 0.98 ? 1.1 : 0;
      const x1 = lerp(-2.4, -0.55, wu);
      setCharacterPose(chars.vizinho1, camPos, lookPos, activeSet, {
        x: x1,
        z: -1.6,
        vx: vx1,
        vz: 0,
        expression: 'worried',
        actionOverride: wu >= 0.98 && t >= 7.52 ? 'gesture' : null,
        t,
      });
    }
  } else if (shot.set === 'street') {
    sets.street.setHouseVisible(Boolean(shot.hasHouse));

    if (t >= 9.60 && t < 13.03) {
      // Casual morning walk along the left sidewalk (x = -3.3, z: 3.5 -> -2.2)
      const wu = clamp((t - 9.60) / 3.3, 0, 1);
      const zPos = lerp(3.2, -2.0, wu);
      const vz = -1.55;
      setCharacterPose(chars.cidadao, camPos, lookPos, activeSet, {
        x: -3.2,
        z: zPos,
        vx: 0,
        vz,
        expression: 'happy',
        t,
      });
      setCharacterPose(chars.vizinho2, camPos, lookPos, activeSet, {
        x: -4.0,
        z: zPos + 0.55,
        vx: 0,
        vz,
        expression: 'happy',
        t: t + 0.35,
      });
    } else if (t >= 13.03 && t < 17.73) {
      // Both stopped in shock staring down the street at the newly appeared house
      setCharacterPose(chars.cidadao, camPos, lookPos, activeSet, {
        x: -0.95,
        z: -2.2,
        vx: 0.01,
        vz: 0,
        expression: 'shock',
        t,
      });
      setCharacterPose(chars.vizinho2, camPos, lookPos, activeSet, {
        x: 0.95,
        z: -2.6,
        vx: -0.01,
        vz: 0,
        expression: 'worried',
        t,
      });
    }
  } else if (shot.set === 'interior') {
    sets.interior.updateTV(shot.tvMode || 'cctv', t);

    if (t >= 29.85 && t < 32.88) {
      // Curious residents walk in through the open back-right door (2.1, -3.1 -> 0.8, -1.3)
      const wu = clamp((t - 29.85) / 2.4, 0, 1);
      const moving = wu < 0.96;
      const x1 = lerp(2.05, 0.55, wu);
      const z1 = lerp(-3.1, -1.25, wu);
      setCharacterPose(chars.cidadao, camPos, lookPos, activeSet, {
        x: x1,
        z: z1,
        vx: moving ? -0.62 : 0,
        vz: moving ? 0.77 : 0,
        expression: 'worried',
        t,
      });
      const wu2 = clamp((t - 30.35) / 2.3, 0, 1);
      const m2 = wu2 > 0 && wu2 < 0.96;
      setCharacterPose(chars.vizinho1, camPos, lookPos, activeSet, {
        x: lerp(2.15, 1.55, wu2),
        z: lerp(-3.2, -1.65, wu2),
        vx: m2 ? -0.26 : 0,
        vz: m2 ? 0.67 : 0,
        expression: 'worried',
        t: t + 0.25,
      });
    } else if (t >= 32.88 && t < 35.80) {
      // Examining vintage photos along the wall & table
      setCharacterPose(chars.vizinho1, camPos, lookPos, activeSet, {
        x: 0.25,
        z: -1.85,
        vx: 0.01,
        vz: 0,
        expression: 'worried',
        actionOverride: 'gesture',
        t,
      });
      setCharacterPose(chars.vizinho2, camPos, lookPos, activeSet, {
        x: 1.55,
        z: -1.85,
        vx: -0.01,
        vz: 0,
        expression: 'worried',
        t,
      });
    } else if (t >= 38.92 && t < 42.07) {
      // Cidadao pointing at the Last Photograph on the table
      setCharacterPose(chars.cidadao, camPos, lookPos, activeSet, {
        x: 0.45,
        z: -1.95,
        vx: 0.01,
        vz: 0,
        expression: 'shock',
        actionOverride: 'gesture',
        t,
      });
    } else if (t >= 47.44 && t < 52.46) {
      // Chilling reaction shot: all 3 looking nervously behind/around
      setCharacterPose(chars.cidadao, camPos, lookPos, activeSet, {
        x: -0.25,
        z: -1.35,
        vx: 0.01,
        vz: 0,
        expression: 'shock',
        t,
      });
      setCharacterPose(chars.vizinho1, camPos, lookPos, activeSet, {
        x: 0.75,
        z: -1.65,
        vx: -0.01,
        vz: 0,
        expression: 'worried',
        t,
      });
      setCharacterPose(chars.vizinho2, camPos, lookPos, activeSet, {
        x: 1.65,
        z: -1.35,
        vx: -0.01,
        vz: 0,
        expression: 'shock',
        t,
      });
    }
  } else if (shot.set === 'bedroom') {
    sets.bedroom.updateAlarmClock('23:47', true);
    sets.bedroom.updateBedroomTV(t >= 58.23, t);

    if (t >= 58.23 && t < 62.52) {
      // Cidadao standing beside bed staring in shock at the bedroom TV
      setCharacterPose(chars.cidadao, camPos, lookPos, activeSet, {
        x: -0.25,
        z: -1.05,
        vx: 0.01,
        vz: 0,
        expression: 'shock',
        t,
      });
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
window.__renderReady = true;
