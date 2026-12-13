import * as THREE from 'three';
import { addInkEdges } from '../materials.js';
import { buildRoomShell } from '../builders/architecture.js';

function createDigitalClockTex(str = '23:47') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#121418';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#383C45';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 248, 120);
  ctx.fillStyle = '#FF4242';
  ctx.font = 'bold 64px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, 128, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawBedroomTV(ctx, w, h, t, phase) {
  ctx.fillStyle = '#07090E';
  ctx.fillRect(0, 0, w, h);

  if (phase === 'off') {
    ctx.fillStyle = '#141820';
    ctx.fillRect(10, 10, w - 20, h - 20);
    return;
  }

  // Static + pulsing voice waveform
  ctx.fillStyle = '#0D0B14';
  ctx.fillRect(0, 0, w, h);

  // Waveform bars
  const bars = 24;
  const bw = (w - 48) / bars;
  for (let i = 0; i < bars; i++) {
    const amp = 0.25 + 0.65 * Math.abs(Math.sin(t * 10.2 + i * 0.6) * Math.cos(t * 4.7 - i * 0.25));
    const bh = amp * (h * 0.45);
    ctx.fillStyle = phase === 'eye' ? '#FF4444' : '#7DE6FF';
    ctx.fillRect(24 + i * bw, h * 0.55 - bh * 0.5, bw - 4, bh);
  }

  if (phase === 'eye') {
    // Watching glowing eye above waveform
    ctx.strokeStyle = '#FF5555';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(w * 0.26, h * 0.24);
    ctx.quadraticCurveTo(w * 0.5, h * 0.06, w * 0.74, h * 0.24);
    ctx.quadraticCurveTo(w * 0.5, h * 0.42, w * 0.26, h * 0.24);
    ctx.stroke();

    ctx.fillStyle = '#FF3A3A';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.24, 18 + Math.sin(t * 6) * 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#07090E';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.24, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Scanlines
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let y = 0; y < h; y += 4) {
    ctx.fillRect(0, y, w, 1.5);
  }
}

export function buildBedroomNightSet(lib) {
  const group = new THREE.Group();
  group.name = 'set_bedroom_night';

  const matFloor = lib.woodPlanks('#543B28', [4, 4], 305);
  const matWall = lib.plaster('#4B586B', [3, 2], 114);
  const matTrim = lib.woodPlanks('#3A291D', [2, 1], 312);
  const matGlassNight = lib.windowGlass({ warmLit: false, seed: 807 });
  const matBlanket = lib.plaster('#3E5D7A', [2, 2], 115);
  const matPillow = lib.plaster('#E6E2D8', [1, 1], 116);
  const matPlastic = new THREE.MeshStandardMaterial({ color: 0x1e2126, roughness: 0.45, metalness: 0.25 });

  const shell = buildRoomShell({
    width: 7.5,
    depth: 6.8,
    height: 3.1,
    floorMat: matFloor,
    wallMat: matWall,
    trimMat: matTrim,
    glassMat: matGlassNight,
  });
  group.add(shell);

  // Bed on the left
  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.35, 2.2), matTrim);
  bedFrame.position.set(-1.5, 0.175, -1.6);
  bedFrame.castShadow = true;
  addInkEdges(bedFrame);
  group.add(bedFrame);

  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.22, 2.08), matBlanket);
  mattress.position.set(-1.5, 0.46, -1.6);
  mattress.castShadow = true;
  addInkEdges(mattress);
  group.add(mattress);

  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.42), matPillow);
  pillow.position.set(-1.5, 0.62, -2.35);
  addInkEdges(pillow);
  group.add(pillow);

  // Nightstand + Digital Clock frozen at 23:47
  const nightstand = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.56, 0.52), matTrim);
  nightstand.position.set(-0.2, 0.28, -2.35);
  nightstand.castShadow = true;
  addInkEdges(nightstand);
  group.add(nightstand);

  const clockBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.14), matPlastic);
  clockBody.position.set(-0.2, 0.64, -2.35);
  addInkEdges(clockBody);
  group.add(clockBody);

  const clockFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.24, 0.12),
    new THREE.MeshBasicMaterial({ map: createDigitalClockTex('23:47') })
  );
  clockFace.position.set(-0.2, 0.64, -2.275);
  group.add(clockFace);

  // Dresser + Bedroom TV on the right
  const dresser = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.82, 0.60), matTrim);
  dresser.position.set(1.8, 0.41, -2.2);
  dresser.castShadow = true;
  addInkEdges(dresser);
  group.add(dresser);

  const tvBox = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.52), matPlastic);
  tvBox.position.set(1.8, 0.82 + 0.36, -2.2);
  tvBox.rotation.y = -0.35;
  tvBox.castShadow = true;
  addInkEdges(tvBox);
  group.add(tvBox);

  const tvCanvas = document.createElement('canvas');
  tvCanvas.width = 512;
  tvCanvas.height = 384;
  const tvCtx = tvCanvas.getContext('2d');
  const tvTex = new THREE.CanvasTexture(tvCanvas);
  tvTex.colorSpace = THREE.SRGBColorSpace;

  const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.56),
    new THREE.MeshBasicMaterial({ map: tvTex })
  );
  tvScreen.position.set(1.8 - Math.sin(0.35) * 0.265, 1.18, -2.2 + Math.cos(0.35) * 0.265);
  tvScreen.rotation.y = -0.35;
  group.add(tvScreen);

  const tvGlow = new THREE.PointLight(0xff4a4a, 0.0, 6.0, 1.5);
  tvGlow.position.set(1.4, 1.2, -1.6);
  group.add(tvGlow);

  const moonLight = new THREE.PointLight(0x7ca2d6, 1.3, 9.0, 1.4);
  moonLight.position.set(-1.5, 2.3, 0.5);
  group.add(moonLight);

  group.userData.updateTV = (t, phase = 'off') => {
    drawBedroomTV(tvCtx, tvCanvas.width, tvCanvas.height, t, phase);
    tvTex.needsUpdate = true;
    tvGlow.intensity = phase === 'off' ? 0.0 : phase === 'eye' ? 2.6 : 1.9;
    tvGlow.color.setHex(phase === 'eye' ? 0xff4444 : 0x7de6ff);
  };

  return group;
}
