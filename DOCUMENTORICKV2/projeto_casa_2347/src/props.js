import * as THREE from 'three';
import { addInkEdges, getMaterialLibrary } from './materials.js';

/**
 * Gradient sky dome matching WORLD_QUALITY_SPEC.md presets.
 */
export function buildSkyDome(topHex = '#1B2840', horizonHex = '#465B7A') {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, topHex);
  grad.addColorStop(0.55, topHex);
  grad.addColorStop(1, horizonHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 16, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(95, 24, 16),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, depthWrite: false })
  );
  dome.name = 'sky_dome';
  return dome;
}

/**
 * Soft additive volumetric sunbeam / light shaft cone.
 */
export function buildSunbeam({
  color = 0xffe4b0,
  opacity = 0.11,
  radiusTop = 0.6,
  radiusBottom = 2.6,
  height = 8.0,
} = {}) {
  const geo = new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 18, 1, true);
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 4;
  return mesh;
}

/**
 * Street lamp with cast-iron post, lantern head, warm glowing bulb, and PointLight.
 */
export function buildStreetLamp({ lit = true, addLight = false } = {}) {
  const g = new THREE.Group();
  const mats = getMaterialLibrary();
  const iron = mats.darkMetal(0x23272e, 701);

  const base = addInkEdges(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.55, 8), iron));
  base.position.y = 0.275;
  base.castShadow = true;
  g.add(base);

  const pole = addInkEdges(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 4.1, 8), iron));
  pole.position.y = 2.55;
  pole.castShadow = true;
  g.add(pole);

  const arm = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 0.08), iron));
  arm.position.set(0.28, 4.55, 0);
  g.add(arm);

  const cap = addInkEdges(new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.22, 6), iron));
  cap.position.set(0.55, 4.46, 0);
  g.add(cap);

  const bulbMat = new THREE.MeshStandardMaterial({
    color: lit ? 0xfff0b5 : 0x8ea0b2,
    emissive: lit ? 0xffb84d : 0x000000,
    emissiveIntensity: lit ? 1.8 : 0,
    roughness: 0.25,
  });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), bulbMat);
  bulb.position.set(0.55, 4.26, 0);
  g.add(bulb);

  if (lit && addLight) {
    const pt = new THREE.PointLight(0xffcb78, 3.2, 12, 1.6);
    pt.position.set(0.55, 4.15, 0);
    g.add(pt);
  }
  return g;
}

/**
 * Clock face canvas texture fixed or animated around 23:47.
 */
export function createClockFaceMesh(radius = 0.85, { showDigital = false } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Cream dial
  ctx.fillStyle = '#FFF9E8';
  ctx.beginPath();
  ctx.arc(256, 256, 248, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#181412';
  ctx.lineWidth = 18;
  ctx.stroke();

  // Hour ticks
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const r1 = i % 3 === 0 ? 186 : 204;
    const r2 = 228;
    ctx.lineWidth = i % 3 === 0 ? 12 : 6;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(a) * r1, 256 + Math.sin(a) * r1);
    ctx.lineTo(256 + Math.cos(a) * r2, 256 + Math.sin(a) * r2);
    ctx.stroke();
  }

  // 23:47 hands (hour near 12, minute at 47 min = 47/60 * 360 = 282 deg)
  const minAngle = (47 / 60) * Math.PI * 2 - Math.PI / 2;
  const hrAngle = ((11 + 47 / 60) / 12) * Math.PI * 2 - Math.PI / 2;

  ctx.strokeStyle = '#181412';
  ctx.lineCap = 'round';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(256, 256);
  ctx.lineTo(256 + Math.cos(hrAngle) * 120, 256 + Math.sin(hrAngle) * 120);
  ctx.stroke();

  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(256, 256);
  ctx.lineTo(256 + Math.cos(minAngle) * 182, 256 + Math.sin(minAngle) * 182);
  ctx.stroke();

  // Red second hand frozen
  const secAngle = (15 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#C92A2A';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(256, 256);
  ctx.lineTo(256 + Math.cos(secAngle) * 195, 256 + Math.sin(secAngle) * 195);
  ctx.stroke();

  ctx.fillStyle = '#181412';
  ctx.beginPath();
  ctx.arc(256, 256, 16, 0, Math.PI * 2);
  ctx.fill();

  if (showDigital) {
    ctx.fillStyle = '#181412';
    ctx.fillRect(156, 318, 200, 56);
    ctx.fillStyle = '#FF5252';
    ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('23:47', 256, 347);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    emissive: new THREE.Color(0xffe7b8),
    emissiveMap: tex,
    emissiveIntensity: 0.65,
    roughness: 0.4,
  });
  return new THREE.Mesh(new THREE.CircleGeometry(radius, 28), mat);
}

/**
 * Detailed Stone & Brick Clock Tower (10.5m tall) with glowing 23:47 dial.
 */
export function buildClockTower() {
  const g = new THREE.Group();
  const mats = getMaterialLibrary();
  const stone = mats.stoneBlocks('#6B737E', [2, 4], 401);
  const trim = mats.plaster('#D6CBB8', [1, 1], 402);
  const roofMat = mats.roofTiles('#2E3A4A', [2, 2], 403);

  const base = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(3.2, 4.2, 3.2), stone));
  base.position.y = 2.1;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const mid = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(2.7, 3.6, 2.7), stone));
  mid.position.y = 6.0;
  mid.castShadow = true;
  mid.receiveShadow = true;
  g.add(mid);

  const cornice = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.3, 3.05), trim));
  cornice.position.y = 7.9;
  g.add(cornice);

  const belfry = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.5, 2.3), trim));
  belfry.position.y = 8.75;
  belfry.castShadow = true;
  g.add(belfry);

  const spire = addInkEdges(new THREE.Mesh(new THREE.ConeGeometry(1.95, 2.8, 4), roofMat));
  spire.position.y = 10.9;
  spire.rotation.y = Math.PI * 0.25;
  spire.castShadow = true;
  g.add(spire);

  // Clock faces on front (+Z) and sides
  const faceFront = createClockFaceMesh(0.88, { showDigital: true });
  faceFront.position.set(0, 6.45, 1.37);
  g.add(faceFront);

  const faceLeft = createClockFaceMesh(0.82, { showDigital: false });
  faceLeft.position.set(-1.37, 6.45, 0);
  faceLeft.rotation.y = -Math.PI * 0.5;
  g.add(faceLeft);

  const faceRight = createClockFaceMesh(0.82, { showDigital: false });
  faceRight.position.set(1.37, 6.45, 0);
  faceRight.rotation.y = Math.PI * 0.5;
  g.add(faceRight);

  return g;
}

/**
 * Vintage CRT Television with dynamic CanvasTexture screen (CCTV sleeping residents, static, or watching eye).
 */
export function buildVintageTV() {
  const g = new THREE.Group();
  const mats = getMaterialLibrary();
  const wood = mats.woodPlanks('#5A3822', [1, 1], 501);
  const metal = mats.darkMetal(0x26292e, 502);

  // Cabinet
  const cabinet = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.88, 0.72), wood));
  cabinet.position.y = 0.44;
  cabinet.castShadow = true;
  cabinet.receiveShadow = true;
  g.add(cabinet);

  // Inner bezel
  const bezel = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.68, 0.06), metal));
  bezel.position.set(-0.04, 0.45, 0.35);
  g.add(bezel);

  // Dials on right
  for (let i = 0; i < 2; i++) {
    const knob = addInkEdges(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 12), metal));
    knob.rotation.x = Math.PI * 0.5;
    knob.position.set(0.49, 0.58 - i * 0.16, 0.37);
    g.add(knob);
  }

  // Rabbit-ear antennas
  for (const s of [-1, 1]) {
    const ant = addInkEdges(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.55, 6), metal));
    ant.position.set(s * 0.18, 1.08, -0.05);
    ant.rotation.z = s * -0.45;
    g.add(ant);
  }

  // Screen CanvasTexture
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 512;
  screenCanvas.height = 384;
  const sCtx = screenCanvas.getContext('2d');
  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;

  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTex,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: screenTex,
    emissiveIntensity: 0.92,
    roughness: 0.90,
  });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.58), screenMat);
  screenMesh.position.set(-0.04, 0.45, 0.386);
  g.add(screenMesh);

  // Screen glow light
  const tvLight = new THREE.PointLight(0x98d8b0, 2.4, 5.5, 1.5);
  tvLight.position.set(0, 0.55, 0.85);
  g.add(tvLight);

  function updateScreen(mode, t) {
    sCtx.fillStyle = '#0D1712';
    sCtx.fillRect(0, 0, 512, 384);

    if (mode === 'cctv_sleep') {
      // 4-quadrant CCTV security feed showing sleeping residents
      const quads = [
        [0, 0, 'CAM 01 - RUA NORTE'],
        [256, 0, 'CAM 02 - CASA 14'],
        [0, 192, 'CAM 03 - CASA 22'],
        [256, 192, 'CAM 04 - CASA 08'],
      ];
      quads.forEach(([qx, qy, label], idx) => {
        sCtx.fillStyle = idx % 2 === 0 ? '#16281F' : '#12221A';
        sCtx.fillRect(qx + 4, qy + 4, 248, 184);

        // Bed + sleeping cartoon head on pillow
        sCtx.fillStyle = '#254233';
        sCtx.fillRect(qx + 46, qy + 92, 160, 56);
        sCtx.fillStyle = '#8FB89F';
        sCtx.beginPath();
        sCtx.arc(qx + 84, qy + 92, 24, 0, Math.PI * 2);
        sCtx.fill();
        // Closed sleeping eyes
        sCtx.strokeStyle = '#0D1712';
        sCtx.lineWidth = 3;
        sCtx.beginPath();
        sCtx.arc(qx + 76, qy + 90, 5, 0.1 * Math.PI, 0.9 * Math.PI);
        sCtx.arc(qx + 92, qy + 90, 5, 0.1 * Math.PI, 0.9 * Math.PI);
        sCtx.stroke();

        // Zzz subtle
        sCtx.fillStyle = '#7CE8A6';
        sCtx.font = 'bold 14px monospace';
        sCtx.fillText('zZz', qx + 114, qy + 70 + Math.sin(t * 2 + idx) * 4);

        sCtx.fillStyle = '#A8F5C4';
        sCtx.font = 'bold 13px monospace';
        sCtx.fillText(label, qx + 12, qy + 24);
      });

      // Grid lines
      sCtx.strokeStyle = '#6AE09B';
      sCtx.lineWidth = 3;
      sCtx.beginPath();
      sCtx.moveTo(256, 0); sCtx.lineTo(256, 384);
      sCtx.moveTo(0, 192); sCtx.lineTo(512, 192);
      sCtx.stroke();

      // REC indicator
      if (Math.sin(t * 4) > -0.3) {
        sCtx.fillStyle = '#FF4D4D';
        sCtx.beginPath();
        sCtx.arc(442, 24, 7, 0, Math.PI * 2);
        sCtx.fill();
      }
      sCtx.fillStyle = '#FFFFFF';
      sCtx.font = 'bold 15px monospace';
      sCtx.fillText('REC 23:47', 404, 52);
    } else if (mode === 'voice_wave') {
      // Eerie glowing waveform + watching eye
      sCtx.fillStyle = '#121820';
      sCtx.fillRect(0, 0, 512, 384);

      // Concentric eerie eye
      sCtx.strokeStyle = '#9CE8FF';
      sCtx.lineWidth = 4;
      sCtx.beginPath();
      sCtx.ellipse(256, 175, 130, 68, 0, 0, Math.PI * 2);
      sCtx.stroke();
      sCtx.fillStyle = '#53B8E8';
      sCtx.beginPath();
      sCtx.arc(256, 175, 36, 0, Math.PI * 2);
      sCtx.fill();
      sCtx.fillStyle = '#090D12';
      sCtx.beginPath();
      sCtx.arc(256, 175, 16, 0, Math.PI * 2);
      sCtx.fill();

      // Voice waveform
      sCtx.strokeStyle = '#7CE8FF';
      sCtx.lineWidth = 4;
      sCtx.beginPath();
      for (let x = 24; x <= 488; x += 8) {
        const amp = Math.sin(x * 0.06 + t * 14) * Math.sin(x * 0.02 - t * 6) * 28;
        const y = 315 + amp;
        if (x === 24) sCtx.moveTo(x, y);
        else sCtx.lineTo(x, y);
      }
      sCtx.stroke();
    }

    // Scanlines
    sCtx.fillStyle = 'rgba(0,0,0,0.22)';
    for (let y = 0; y < 384; y += 6) {
      sCtx.fillRect(0, y, 512, 2);
    }
    screenTex.needsUpdate = true;
  }

  updateScreen('cctv_sleep', 0);
  return { group: g, updateScreen };
}

/**
 * Framed photograph on wall or table:
 * variant = 'vintage' (old portrait of townsperson) | 'creepy_group' (everyone facing away from camera!).
 */
export function buildFramedPhoto({ variant = 'vintage', seed = 1, width = 0.72, height = 0.54 } = {}) {
  const g = new THREE.Group();
  const mats = getMaterialLibrary();
  const frameMat = mats.woodPlanks('#3A2416', [1, 1], 600 + seed);

  const frame = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, height + 0.08, 0.045), frameMat));
  g.add(frame);

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  if (variant === 'vintage') {
    // Sepia portrait of a town resident
    ctx.fillStyle = '#D8C7A8';
    ctx.fillRect(0, 0, 512, 384);
    ctx.fillStyle = '#B8A282';
    ctx.fillRect(22, 22, 468, 340);

    // Silhouette / cartoon portrait
    ctx.fillStyle = '#4A3B2C';
    ctx.beginPath();
    ctx.roundRect(196, 200, 120, 160, 45);
    ctx.fill();
    ctx.fillStyle = '#EFE3CC';
    ctx.strokeStyle = '#3A2C1E';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(256, 138, 66, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eyes
    ctx.fillStyle = '#3A2C1E';
    ctx.beginPath();
    ctx.arc(236, 134, 6, 0, Math.PI * 2);
    ctx.arc(276, 134, 6, 0, Math.PI * 2);
    ctx.fill();

    // Year stamp
    ctx.fillStyle = '#4A3B2C';
    ctx.font = 'bold 22px serif';
    ctx.textAlign = 'center';
    ctx.fillText(`19${30 + (seed * 13) % 60}`, 256, 344);
  } else {
    // CREEPY GROUP PHOTO: residents gathered in front of the house, ALL FACING AWAY (backs turned)
    // looking toward an empty shadowed spot!
    ctx.fillStyle = '#C8C2B6';
    ctx.fillRect(0, 0, 512, 384);

    // Sky & ground
    ctx.fillStyle = '#A4AAB0';
    ctx.fillRect(0, 0, 512, 210);
    ctx.fillStyle = '#6E7068';
    ctx.fillRect(0, 210, 512, 174);

    // Mysterious house silhouette in background
    ctx.fillStyle = '#464440';
    ctx.fillRect(140, 88, 232, 128);
    ctx.beginPath();
    ctx.moveTo(122, 92); ctx.lineTo(256, 26); ctx.lineTo(390, 92);
    ctx.closePath();
    ctx.fill();
    // Glowing window
    ctx.fillStyle = '#EAE0B8';
    ctx.fillRect(236, 122, 40, 44);

    // Empty ominous shadow spot in the center foreground where they are all staring!
    const shadowGrad = ctx.createRadialGradient(256, 265, 8, 256, 265, 72);
    shadowGrad.addColorStop(0, 'rgba(15,15,18,0.65)');
    shadowGrad.addColorStop(1, 'rgba(15,15,18,0)');
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.arc(256, 265, 72, 0, Math.PI * 2);
    ctx.fill();

    // 5 residents standing in a semi-circle, ALL WITH BACKS TURNED (hair covering full head, NO faces)
    const people = [
      { x: 108, y: 245, shirt: '#3B5E58', hair: '#3A281E', s: 0.9 },
      { x: 174, y: 268, shirt: '#7A6032', hair: '#5A3A24', s: 1.0 },
      { x: 342, y: 266, shirt: '#6E323B', hair: '#4A4440', s: 1.0 },
      { x: 408, y: 244, shirt: '#504266', hair: '#1E1A18', s: 0.88 },
      { x: 256, y: 318, shirt: '#2E4C5E', hair: '#2D2018', s: 1.08 },
    ];
    for (const p of people) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(p.s, p.s);
      // Legs
      ctx.strokeStyle = '#141210';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-10, 26); ctx.lineTo(-10, 62);
      ctx.moveTo(10, 26); ctx.lineTo(10, 62);
      ctx.stroke();
      // Capsule torso (back)
      ctx.fillStyle = p.shirt;
      ctx.strokeStyle = '#141210';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(-22, -26, 44, 56, 20);
      ctx.fill();
      ctx.stroke();
      // Back of head (solid hair, NO face!)
      ctx.fillStyle = p.hair;
      ctx.beginPath();
      ctx.arc(0, -48, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Photo border vignette
    ctx.strokeStyle = '#EFECE4';
    ctx.lineWidth = 18;
    ctx.strokeRect(9, 9, 494, 366);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const photo = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 })
  );
  photo.position.z = 0.025;
  g.add(photo);
  return g;
}
