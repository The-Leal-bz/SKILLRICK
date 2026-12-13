import * as THREE from '../../assets/vendor/three.module.js';
import { addInkEdges, getMaterialLibrary } from '../materials.js';
import { buildRoomShell } from '../builders/architecture.js';

export function createBedroomNightSet() {
  const group = new THREE.Group();
  group.name = 'set_bedroom_night';
  const mats = getMaterialLibrary();

  const floorMat = mats.woodPlanks('#4A3224', [4, 4], 411);
  const wallMat = mats.plaster('#2E3A4A', [3, 2], 412);
  const trimMat = mats.woodPlanks('#221915', [2, 1], 413);
  const woodMat = mats.woodPlanks('#5C3C28', [2, 2], 414);
  const blanketMat = mats.plaster('#3F5B78', [2, 2], 415);
  const pillowMat = mats.plaster('#D6DCE5', [1, 1], 416);
  const moonGlassMat = new THREE.MeshStandardMaterial({
    color: 0x4E6E9E,
    emissive: 0x28436B,
    emissiveIntensity: 0.75,
    roughness: 0.25,
  });

  const shell = buildRoomShell({
    width: 6.4,
    depth: 6.0,
    height: 3.1,
    floorMat,
    wallMat,
    trimMat,
    glassMat: moonGlassMat,
  });
  group.add(shell);

  // 1. Wooden Bed at (-1.35, 0, -1.45)
  const bed = new THREE.Group();
  bed.position.set(-1.35, 0, -1.45);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.36, 2.2), woodMat);
  frame.position.y = 0.18;
  frame.castShadow = true;
  frame.receiveShadow = true;
  addInkEdges(frame, { opacity: 0.7 });

  const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.60, 0.95, 0.12), woodMat);
  headboard.position.set(0, 0.48, -1.06);
  addInkEdges(headboard, { opacity: 0.75 });

  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.22, 2.08), blanketMat);
  mattress.position.y = 0.45;
  addInkEdges(mattress, { opacity: 0.6 });

  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.45), pillowMat);
  pillow.position.set(0, 0.62, -0.72);
  addInkEdges(pillow, { opacity: 0.55 });

  bed.add(frame, headboard, mattress, pillow);
  group.add(bed);

  // 2. Nightstand + Digital/Analog Alarm Clock at (0.15, 0, -2.05)
  const nightstand = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.62, 0.55), woodMat);
  nightstand.position.set(0.15, 0.31, -2.05);
  nightstand.castShadow = true;
  addInkEdges(nightstand, { opacity: 0.7 });
  group.add(nightstand);

  const clockBodyMat = new THREE.MeshStandardMaterial({ color: 0x1B1E24, roughness: 0.5 });
  const alarmBox = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.18), clockBodyMat);
  alarmBox.position.set(0.15, 0.73, -2.02);
  addInkEdges(alarmBox, { opacity: 0.8 });
  group.add(alarmBox);

  const alarmCanvas = document.createElement('canvas');
  alarmCanvas.width = 256;
  alarmCanvas.height = 128;
  const alarmCtx = alarmCanvas.getContext('2d');
  const alarmTex = new THREE.CanvasTexture(alarmCanvas);
  alarmTex.colorSpace = THREE.SRGBColorSpace;
  const alarmScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.16),
    new THREE.MeshBasicMaterial({ map: alarmTex })
  );
  alarmScreen.position.set(0.15, 0.73, -1.928);
  group.add(alarmScreen);

  // 3. Bedroom Dresser & CRT TV at (1.55, 0, -1.75)
  const dresser = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.82, 0.65), woodMat);
  dresser.position.set(1.55, 0.41, -1.75);
  dresser.rotation.y = -0.35;
  dresser.castShadow = true;
  addInkEdges(dresser, { opacity: 0.7 });
  group.add(dresser);

  const tvGroup = new THREE.Group();
  tvGroup.position.set(1.55, 0.82, -1.75);
  tvGroup.rotation.y = -0.35;
  const tvCab = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.70, 0.54), clockBodyMat);
  tvCab.position.y = 0.35;
  addInkEdges(tvCab, { opacity: 0.8 });
  tvGroup.add(tvCab);

  const bTvCanvas = document.createElement('canvas');
  bTvCanvas.width = 256;
  bTvCanvas.height = 192;
  const bTvCtx = bTvCanvas.getContext('2d');
  const bTvTex = new THREE.CanvasTexture(bTvCanvas);
  bTvTex.colorSpace = THREE.SRGBColorSpace;
  const bTvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.50),
    new THREE.MeshBasicMaterial({ map: bTvTex })
  );
  bTvScreen.position.set(0, 0.36, 0.275);
  tvGroup.add(bTvScreen);
  group.add(tvGroup);

  let lastAlarmSig = '';
  function updateAlarmClock(timeStr, frozen = true) {
    const sig = `${timeStr}:${frozen}`;
    if (sig === lastAlarmSig) return;
    lastAlarmSig = sig;
    const ctx = alarmCtx;
    ctx.fillStyle = '#090D12';
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = frozen ? '#FF4A4A' : '#58E89B';
    ctx.font = 'bold 68px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(timeStr, 128, 66);
    alarmTex.needsUpdate = true;
  }

  let lastTvSig = '';
  function updateBedroomTV(on, t) {
    const tick = on ? Math.floor(t * 10) : -1;
    const sig = `${on}:${tick}`;
    if (sig === lastTvSig) return;
    lastTvSig = sig;
    const ctx = bTvCtx;
    if (!on) {
      ctx.fillStyle = '#11151C';
      ctx.fillRect(0, 0, 256, 192);
    } else {
      ctx.fillStyle = '#0B1824';
      ctx.fillRect(0, 0, 256, 192);
      const pulse = 0.5 + 0.5 * Math.sin(t * 10);
      const g = ctx.createRadialGradient(128, 86, 6, 128, 86, 95);
      g.addColorStop(0, `rgba(125, 235, 255, ${0.5 + 0.3 * pulse})`);
      g.addColorStop(1, 'rgba(10, 20, 30, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 192);

      // Waveform bars
      ctx.fillStyle = '#99F0FF';
      for (let i = 0; i < 16; i++) {
        const bh = 8 + Math.abs(Math.sin(t * 15 + i * 0.8)) * 34;
        ctx.fillRect(24 + i * 13, 146 - bh * 0.5, 8, bh);
      }
      // Scanlines
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      for (let y = 0; y < 192; y += 4) ctx.fillRect(0, y, 256, 1.5);
    }
    bTvTex.needsUpdate = true;
  }

  updateAlarmClock('23:47', true);
  updateBedroomTV(false, 0);

  return {
    group,
    updateAlarmClock,
    updateBedroomTV,
    getGroundY: () => 0,
  };
}
