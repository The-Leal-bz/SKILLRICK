import * as THREE from '../../assets/vendor/three.module.js';
import { addInkEdges, getMaterialLibrary } from '../materials.js';
import { buildRoomShell, buildDoorUnit } from '../builders/architecture.js';
import { createPRNG, randRange } from '../prng.js';

function drawSepiaPhotoCanvas(seed, variant = 'portrait') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d');
  const rng = createPRNG(seed);

  // Sepia paper background
  const g = ctx.createLinearGradient(0, 0, 0, 192);
  g.addColorStop(0, '#D8C39E');
  g.addColorStop(1, '#A68B64');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 192);

  // Ground line
  ctx.fillStyle = '#7D6342';
  ctx.fillRect(0, 130, 256, 62);

  if (variant === 'lastPhoto') {
    // High-contrast sepia photo of the mysterious house + townspeople DE COSTAS (from behind!)
    // House silhouette in center-top
    ctx.fillStyle = '#4A3A28';
    ctx.fillRect(72, 34, 112, 96);
    ctx.beginPath();
    ctx.moveTo(62, 36);
    ctx.lineTo(128, 8);
    ctx.lineTo(194, 36);
    ctx.closePath();
    ctx.fill();
    // Lit windows
    ctx.fillStyle = '#E8D2A6';
    ctx.fillRect(86, 56, 20, 24);
    ctx.fillRect(150, 56, 20, 24);
    ctx.fillRect(118, 88, 20, 42);

    // 5 Townspeople standing in foreground ALL FACING AWAY (de costas: round head with hair covering back, pill body, NO faces!)
    const xs = [44, 82, 124, 168, 208];
    const heights = [62, 68, 65, 70, 60];
    xs.forEach((px, idx) => {
      const h = heights[idx];
      const py = 172;
      // Legs
      ctx.strokeStyle = '#241B14';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(px - 6, py - 24);
      ctx.lineTo(px - 8, py);
      ctx.moveTo(px + 6, py - 24);
      ctx.lineTo(px + 8, py);
      ctx.stroke();
      // Pill torso (dark sepia coat)
      ctx.fillStyle = idx % 2 === 0 ? '#3E2F23' : '#574333';
      ctx.beginPath();
      ctx.roundRect(px - 12, py - h + 22, 24, h - 42, 10);
      ctx.fill();
      ctx.strokeStyle = '#1E1610';
      ctx.lineWidth = 3;
      ctx.stroke();
      // Back of head (full hair cap + outline, NO eyes/mouth because they are DE COSTAS!)
      ctx.fillStyle = '#2B2017';
      ctx.beginPath();
      ctx.arc(px, py - h + 12, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  } else {
    // Vintage portraits of townspeople
    const count = 1 + Math.floor(rng() * 2);
    for (let i = 0; i < count; i++) {
      const px = count === 1 ? 128 : (84 + i * 88);
      const py = 158;
      ctx.strokeStyle = '#2A1F16';
      ctx.lineWidth = 4;
      ctx.fillStyle = '#4B3929';
      ctx.beginPath();
      ctx.roundRect(px - 16, py - 70, 32, 46, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E6D6B8';
      ctx.beginPath();
      ctx.arc(px, py - 88, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Hair
      ctx.fillStyle = '#332419';
      ctx.beginPath();
      ctx.arc(px, py - 94, 21, Math.PI, Math.PI * 2);
      ctx.fill();
      // Eyes
      ctx.fillStyle = '#241B14';
      ctx.beginPath();
      ctx.arc(px - 7, py - 88, 2.5, 0, Math.PI * 2);
      ctx.arc(px + 7, py - 88, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Aged photo border & vignette
  ctx.strokeStyle = '#EFE3C8';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 182);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHouseInteriorSet() {
  const group = new THREE.Group();
  group.name = 'set_house_interior';
  const mats = getMaterialLibrary();

  const floorMat = mats.woodPlanks('#5A3D2B', [4, 4], 311);
  const wallMat = mats.plaster('#4C585E', [3, 2], 312);
  const trimMat = mats.woodPlanks('#2D211B', [2, 1], 313);
  const furnitureMat = mats.woodPlanks('#6B462E', [2, 2], 314);
  const rugMat = mats.plaster('#7A3636', [2, 2], 315);
  const sofaMat = mats.plaster('#3D4D4A', [2, 2], 316);
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xFFE4A8,
    emissive: 0xFFB84D,
    emissiveIntensity: 0.75,
    roughness: 0.25,
  });

  // 1. Room Shell (7.4 x 7.0 x 3.3)
  const shell = buildRoomShell({
    width: 7.4,
    depth: 7.0,
    height: 3.3,
    floorMat,
    wallMat,
    trimMat,
    glassMat,
  });
  group.add(shell);

  // Open Front Door on back-right wall (x = 2.1, z = -3.48)
  const doorUnit = buildDoorUnit({
    width: 1.0,
    height: 2.15,
    frameMat: trimMat,
    doorMat: furnitureMat,
  });
  doorUnit.position.set(2.1, 0, -3.48);
  group.add(doorUnit);

  // Patterned Rug
  const rug = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.02, 2.6), rugMat);
  rug.position.set(0, 0.01, -0.5);
  rug.receiveShadow = true;
  addInkEdges(rug, { opacity: 0.45 });
  group.add(rug);

  // 2. Vintage CRT Television on Wooden Stand at (-1.55, 0, -1.85)
  const tvGroup = new THREE.Group();
  tvGroup.position.set(-1.55, 0, -1.85);
  tvGroup.rotation.y = 0.42;

  const tvStand = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.72, 0.72), furnitureMat);
  tvStand.position.y = 0.36;
  tvStand.castShadow = true;
  tvStand.receiveShadow = true;
  addInkEdges(tvStand, { opacity: 0.7 });
  tvGroup.add(tvStand);

  const tvBodyMat = new THREE.MeshStandardMaterial({ color: 0x26282C, roughness: 0.55 });
  const tvCabinet = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.82, 0.64), tvBodyMat);
  tvCabinet.position.y = 0.72 + 0.41;
  tvCabinet.castShadow = true;
  addInkEdges(tvCabinet, { opacity: 0.8 });
  tvGroup.add(tvCabinet);

  // Rabbit-ear antenna
  for (const s of [-1, 1]) {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.55, 6), tvBodyMat);
    ant.position.set(s * 0.14, 1.72, 0);
    ant.rotation.z = -s * 0.48;
    tvGroup.add(ant);
  }

  // Dynamic CRT Screen Canvas (512x384)
  const tvCanvas = document.createElement('canvas');
  tvCanvas.width = 512;
  tvCanvas.height = 384;
  const tvCtx = tvCanvas.getContext('2d');
  const tvTex = new THREE.CanvasTexture(tvCanvas);
  tvTex.colorSpace = THREE.SRGBColorSpace;

  const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.78, 0.58),
    new THREE.MeshBasicMaterial({ map: tvTex })
  );
  tvScreen.position.set(-0.04, 0.72 + 0.42, 0.326);
  tvGroup.add(tvScreen);
  group.add(tvGroup);

  // 3. Armchair
  const chair = new THREE.Group();
  chair.position.set(1.6, 0, 0.3);
  chair.rotation.y = -0.7;
  const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 0.9), sofaMat);
  cSeat.position.y = 0.21;
  const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.75, 0.22), sofaMat);
  cBack.position.set(0, 0.58, -0.34);
  addInkEdges(cSeat, { opacity: 0.65 });
  addInkEdges(cBack, { opacity: 0.65 });
  chair.add(cSeat, cBack);
  group.add(chair);

  // 4. Photo Wall (Back Wall & Left Wall) + Wooden Display Table
  const table = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.76, 0.85), furnitureMat);
  table.position.set(1.2, 0.38, -2.55);
  table.castShadow = true;
  table.receiveShadow = true;
  addInkEdges(table, { opacity: 0.7 });
  group.add(table);

  // Dozens of framed vintage photos on back wall & left wall
  const rng = createPRNG(355);
  for (let i = 0; i < 16; i++) {
    const tex = drawSepiaPhotoCanvas(400 + i, 'portrait');
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.04), trimMat);
    const photo = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.28), new THREE.MeshBasicMaterial({ map: tex }));
    photo.position.z = 0.022;
    frame.add(photo);
    addInkEdges(frame, { opacity: 0.6 });

    if (i < 10) {
      // Back wall cluster around x in [0.1, 1.8], y in [1.1, 2.5]
      const col = i % 4;
      const row = Math.floor(i / 4);
      frame.position.set(-0.2 + col * 0.54 + randRange(rng, -0.05, 0.05), 1.35 + row * 0.46, -3.46);
      frame.rotation.z = randRange(rng, -0.06, 0.06);
    } else {
      // Left wall cluster
      const idx = i - 10;
      frame.position.set(-3.66, 1.3 + (idx % 2) * 0.48, -2.2 + Math.floor(idx / 2) * 0.62);
      frame.rotation.y = Math.PI * 0.5;
    }
    group.add(frame);
  }

  // Scattered vintage photos on the wooden table
  for (let i = 0; i < 5; i++) {
    const tex = drawSepiaPhotoCanvas(500 + i, 'portrait');
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.26), new THREE.MeshBasicMaterial({ map: tex }));
    p.rotation.x = -Math.PI * 0.5;
    p.rotation.z = randRange(rng, -0.35, 0.35);
    p.position.set(0.65 + i * 0.26, 0.77 + i * 0.002, -2.62 + (i % 2) * 0.18);
    group.add(p);
  }

  // HERO LAST PHOTOGRAPH (tilted up on wooden table for clear close-up!)
  const lastPhotoTex = drawSepiaPhotoCanvas(999, 'lastPhoto');
  const lastPhotoFrame = new THREE.Group();
  lastPhotoFrame.position.set(1.2, 0.96, -2.42);
  lastPhotoFrame.rotation.x = -0.38;
  const lpBack = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.50, 0.03), trimMat);
  addInkEdges(lpBack, { opacity: 0.8 });
  const lpFace = new THREE.Mesh(new THREE.PlaneGeometry(0.60, 0.44), new THREE.MeshBasicMaterial({ map: lastPhotoTex }));
  lpFace.position.z = 0.017;
  lastPhotoFrame.add(lpBack, lpFace);
  group.add(lastPhotoFrame);

  let lastTvSig = '';
  function updateTV(mode, t) {
    const tick = Math.floor(t * 10);
    const sig = `${mode}:${tick}`;
    if (sig === lastTvSig) return;
    lastTvSig = sig;

    const ctx = tvCtx;
    ctx.fillStyle = '#0D141C';
    ctx.fillRect(0, 0, 512, 384);

    if (mode === 'cctv') {
      // 4-split security camera grid showing sleeping residents!
      const cams = ['CAM 01 - QUARTO A', 'CAM 02 - QUARTO B', 'CAM 03 - QUARTO C', 'CAM 04 - QUARTO D'];
      for (let i = 0; i < 4; i++) {
        const cx = (i % 2) * 256;
        const cy = Math.floor(i / 2) * 192;
        ctx.fillStyle = '#18242C';
        ctx.fillRect(cx + 4, cy + 4, 248, 184);

        // Bed + sleeping cartoon character silhouette
        ctx.fillStyle = '#2B3E4A';
        ctx.fillRect(cx + 32, cy + 108, 190, 52);
        // Blanket bump
        ctx.fillStyle = '#4B6978';
        ctx.beginPath();
        ctx.roundRect(cx + 76, cy + 88, 130, 42, 16);
        ctx.fill();
        // Sleeping round head on pillow
        ctx.fillStyle = '#C9DDD8';
        ctx.beginPath();
        ctx.arc(cx + 66, cy + 98, 22, 0, Math.PI * 2);
        ctx.fill();
        // Closed sleeping eyes
        ctx.strokeStyle = '#101820';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx + 56, cy + 98);
        ctx.lineTo(cx + 64, cy + 98);
        ctx.moveTo(cx + 70, cy + 98);
        ctx.lineTo(cx + 78, cy + 98);
        ctx.stroke();

        // Zzz subtle drift
        const zOff = (t * 12 + i * 7) % 18;
        ctx.fillStyle = 'rgba(180,235,255,0.65)';
        ctx.font = 'bold 14px monospace';
        ctx.fillText('z', cx + 88, cy + 72 - zOff * 0.5);

        // Label + REC dot
        ctx.fillStyle = '#9FE8FF';
        ctx.font = 'bold 13px monospace';
        ctx.fillText(cams[i], cx + 12, cy + 22);
        if (Math.floor(t * 2) % 2 === 0) {
          ctx.fillStyle = '#FF3B3B';
          ctx.beginPath();
          ctx.arc(cx + 230, cy + 18, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#A0D8E8';
        ctx.font = '12px monospace';
        ctx.fillText('23:47:00', cx + 12, cy + 174);
      }
      // Grid dividers
      ctx.strokeStyle = '#70C4E8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(256, 0);
      ctx.lineTo(256, 384);
      ctx.moveTo(0, 192);
      ctx.lineTo(512, 192);
      ctx.stroke();
    } else if (mode === 'voice') {
      // Eerie glowing eye + pulsing audio waveform
      const pulse = 0.5 + 0.5 * Math.sin(t * 9);
      const radGrad = ctx.createRadialGradient(256, 175, 10, 256, 175, 180);
      radGrad.addColorStop(0, `rgba(110, 225, 255, ${0.45 + 0.25 * pulse})`);
      radGrad.addColorStop(1, 'rgba(10, 18, 28, 0)');
      ctx.fillStyle = radGrad;
      ctx.fillRect(0, 0, 512, 384);

      // Stylized watching eye
      ctx.strokeStyle = '#BDF0FF';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(136, 160);
      ctx.quadraticCurveTo(256, 95, 376, 160);
      ctx.quadraticCurveTo(256, 225, 136, 160);
      ctx.stroke();
      ctx.fillStyle = '#E0FAFF';
      ctx.beginPath();
      ctx.arc(256, 160, 28 + pulse * 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#09131C';
      ctx.beginPath();
      ctx.arc(256, 160, 12, 0, Math.PI * 2);
      ctx.fill();

      // Waveform bars
      ctx.fillStyle = '#90EAFF';
      for (let b = 0; b < 24; b++) {
        const bh = 10 + Math.abs(Math.sin(t * 14 + b * 0.7)) * 42;
        ctx.fillRect(68 + b * 16, 300 - bh * 0.5, 9, bh);
      }
    }

    // CRT Scanlines
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (let y = 0; y < 384; y += 6) {
      ctx.fillRect(0, y, 512, 2);
    }

    tvTex.needsUpdate = true;
  }

  updateTV('cctv', 0);

  return {
    group,
    updateTV,
    getGroundY: () => 0,
  };
}
