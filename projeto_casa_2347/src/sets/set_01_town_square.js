import * as THREE from '../../assets/vendor/three.module.js';
import { addInkEdges, getMaterialLibrary, makePBRMaterial } from '../materials.js';
import { buildDetailedBuilding } from '../builders/architecture.js';
import { buildStylizedTree, buildGrassField } from '../builders/nature.js';

export function createTownSquareSet() {
  const group = new THREE.Group();
  group.name = 'set_town_square';
  const mats = getMaterialLibrary();

  const cobbleMat = mats.stoneBlocks('#666B75', '#20242C', [10, 10], 111);
  const towerStoneMat = mats.stoneBlocks('#7A7E87', '#1E2026', [2, 5], 112);
  const wallLeftMat = mats.plaster('#9EA5B0', [2, 2], 113);
  const wallRightMat = mats.plaster('#A89886', [2, 2], 114);
  const trimMat = mats.woodPlanks('#2D2522', [1, 1], 115);
  const roofMat = mats.plaster('#353A47', [2, 2], 116);
  const doorMat = mats.woodPlanks('#4A3224', [1, 1], 117);
  const barkMat = mats.woodPlanks('#4A3628', [1, 3], 118);

  const darkGlassMat = new THREE.MeshStandardMaterial({
    color: 0x1E2938,
    roughness: 0.25,
    metalness: 0.3,
  });
  const warmGlassMat = new THREE.MeshStandardMaterial({
    color: 0xFFCE7A,
    emissive: 0xFFAE42,
    emissiveIntensity: 0.9,
    roughness: 0.3,
  });

  // 1. Cobblestone Ground Plaza
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(56, 56), cobbleMat);
  ground.rotation.x = -Math.PI * 0.5;
  ground.receiveShadow = true;
  group.add(ground);

  // Central stone circular curb around plaza
  const curb = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 3.95, 0.16, 24), towerStoneMat);
  curb.position.set(0, 0.08, -2.5);
  curb.receiveShadow = true;
  addInkEdges(curb, { thresholdAngle: 35, opacity: 0.6 });
  group.add(curb);

  // 2. Central Clock Tower at (0, 0, -10.5)
  const towerGroup = new THREE.Group();
  towerGroup.position.set(0, 0, -10.5);

  const towerBase = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.2, 3.6), towerStoneMat);
  towerBase.position.y = 1.1;
  towerBase.castShadow = true;
  towerBase.receiveShadow = true;
  addInkEdges(towerBase, { opacity: 0.72 });
  towerGroup.add(towerBase);

  const towerShaft = new THREE.Mesh(new THREE.BoxGeometry(2.9, 6.2, 2.9), towerStoneMat);
  towerShaft.position.y = 2.2 + 3.1;
  towerShaft.castShadow = true;
  towerShaft.receiveShadow = true;
  addInkEdges(towerShaft, { opacity: 0.72 });
  towerGroup.add(towerShaft);

  const belfry = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.4, 3.2), trimMat);
  belfry.position.y = 8.4 + 1.2;
  belfry.castShadow = true;
  addInkEdges(belfry, { opacity: 0.75 });
  towerGroup.add(belfry);

  const spireGeo = new THREE.ConeGeometry(2.55, 3.4, 4);
  spireGeo.rotateY(Math.PI * 0.25);
  const spire = new THREE.Mesh(spireGeo, roofMat);
  spire.position.y = 10.8 + 1.7;
  spire.castShadow = true;
  addInkEdges(spire, { thresholdAngle: 25, opacity: 0.8 });
  towerGroup.add(spire);

  // Dynamic Clock Face Canvas (512x512)
  const clockCanvas = document.createElement('canvas');
  clockCanvas.width = 512;
  clockCanvas.height = 512;
  const clockCtx = clockCanvas.getContext('2d');
  const clockTex = new THREE.CanvasTexture(clockCanvas);
  clockTex.colorSpace = THREE.SRGBColorSpace;

  const clockRim = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.18, 0.16, 28),
    trimMat
  );
  clockRim.rotation.x = Math.PI * 0.5;
  clockRim.position.set(0, 9.6, 1.62);
  addInkEdges(clockRim, { opacity: 0.7 });
  towerGroup.add(clockRim);

  const clockFace = new THREE.Mesh(
    new THREE.CircleGeometry(1.06, 28),
    new THREE.MeshBasicMaterial({ map: clockTex })
  );
  clockFace.position.set(0, 9.6, 1.71);
  towerGroup.add(clockFace);

  group.add(towerGroup);

  // 3. Flanking Town Buildings
  const bLeft = buildDetailedBuilding({
    width: 6.2,
    depth: 5.5,
    stories: 2,
    storyHeight: 3.1,
    wallMat: wallLeftMat,
    plinthMat: towerStoneMat,
    trimMat,
    roofMat,
    doorMat,
    glassMat: darkGlassMat,
    warmGlassMat,
  });
  bLeft.position.set(-7.6, 0, -6.5);
  bLeft.rotation.y = Math.PI * 0.18;
  group.add(bLeft);

  const bRight = buildDetailedBuilding({
    width: 6.2,
    depth: 5.5,
    stories: 2,
    storyHeight: 3.1,
    wallMat: wallRightMat,
    plinthMat: towerStoneMat,
    trimMat,
    roofMat,
    doorMat,
    glassMat: darkGlassMat,
    warmGlassMat,
  });
  bRight.position.set(7.6, 0, -6.5);
  bRight.rotation.y = -Math.PI * 0.18;
  group.add(bRight);

  const bBackLeft = buildDetailedBuilding({
    width: 5.5,
    depth: 5.0,
    stories: 2,
    storyHeight: 3.0,
    wallMat: wallRightMat,
    plinthMat: towerStoneMat,
    trimMat,
    roofMat,
    doorMat,
    glassMat: darkGlassMat,
    warmGlassMat,
    castShadow: false,
  });
  bBackLeft.position.set(-6.5, 0, -14.5);
  group.add(bBackLeft);

  const bBackRight = buildDetailedBuilding({
    width: 5.5,
    depth: 5.0,
    stories: 2,
    storyHeight: 3.0,
    wallMat: wallLeftMat,
    plinthMat: towerStoneMat,
    trimMat,
    roofMat,
    doorMat,
    glassMat: darkGlassMat,
    warmGlassMat,
    castShadow: false,
  });
  bBackRight.position.set(6.5, 0, -14.5);
  group.add(bBackRight);

  // 4. Streetlamps with warm glow cones
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1E2228, roughness: 0.6, metalness: 0.4 });
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xFFE3A0 });
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0xFFD98A,
    transparent: true,
    opacity: 0.11,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  for (const [lx, lz] of [[-3.6, -1.8], [3.6, -1.8], [-4.2, -7.8], [4.2, -7.8]]) {
    const lamp = new THREE.Group();
    lamp.position.set(lx, 0, lz);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.4, 8), ironMat);
    pole.position.y = 1.7;
    addInkEdges(pole, { opacity: 0.6 });
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.14, 0.36, 6), ironMat);
    head.position.y = 3.55;
    addInkEdges(head, { opacity: 0.7 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), bulbMat);
    bulb.position.y = 3.42;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.5, 3.4, 14, 1, true), coneMat);
    cone.position.y = 1.7;
    lamp.add(pole, head, bulb, cone);
    group.add(lamp);
  }

  // 5. Stylized Trees & Park Bench
  const t1 = buildStylizedTree({ height: 5.8, barkMat, leafHex: '#2C4A34', seed: 121, castShadow: false });
  t1.position.set(-5.2, 0, 1.5);
  const t2 = buildStylizedTree({ height: 6.2, barkMat, leafHex: '#2A4532', seed: 122, castShadow: false });
  t2.position.set(5.4, 0, 1.8);
  group.add(t1, t2);

  // Grass tufts around tree bases
  const grass = buildGrassField({
    count: 90,
    area: { minX: -7, maxX: 7, minZ: -3, maxZ: 4 },
    excludeFn: (x, z) => Math.abs(x) < 4.3,
    baseHex: '#2B4A2A',
    tipHex: '#436B3B',
    seed: 125,
  });
  group.add(grass);

  let lastSig = '';
  function updateClock(hour, minute, second, frozenPulse = 0) {
    const sig = `${hour}:${minute}:${Math.floor(second * 2)}:${frozenPulse.toFixed(2)}`;
    if (sig === lastSig) return;
    lastSig = sig;

    const ctx = clockCtx;
    ctx.clearRect(0, 0, 512, 512);

    // Warm cream-glow dial
    const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 250);
    grad.addColorStop(0, '#FFFDF2');
    grad.addColorStop(0.8, '#F6E4B8');
    grad.addColorStop(1, '#D2B47A');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(256, 256, 248, 0, Math.PI * 2);
    ctx.fill();

    // Subtle eerie freeze tint if frozen at 23:47
    if (frozenPulse > 0) {
      ctx.fillStyle = `rgba(120, 210, 255, ${0.14 * frozenPulse})`;
      ctx.beginPath();
      ctx.arc(256, 256, 248, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = '#181412';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(256, 256, 236, 0, Math.PI * 2);
    ctx.stroke();

    // Hour ticks
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI * 0.5;
      const r1 = i % 3 === 0 ? 182 : 198;
      const r2 = 222;
      ctx.lineWidth = i % 3 === 0 ? 12 : 6;
      ctx.beginPath();
      ctx.moveTo(256 + Math.cos(a) * r1, 256 + Math.sin(a) * r1);
      ctx.lineTo(256 + Math.cos(a) * r2, 256 + Math.sin(a) * r2);
      ctx.stroke();
    }

    // Digital readout at bottom of dial for instant 23:47 legibility
    ctx.fillStyle = '#181412';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const hh = String(hour).padStart(2, '0');
    const mm = String(minute).padStart(2, '0');
    ctx.fillText(`${hh}:${mm}`, 256, 355);

    // Hands
    const minAng = ((minute + second / 60) / 60) * Math.PI * 2 - Math.PI * 0.5;
    const hrAng = (((hour % 12) + minute / 60) / 12) * Math.PI * 2 - Math.PI * 0.5;

    ctx.strokeStyle = '#181412';
    ctx.lineCap = 'round';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(256, 256);
    ctx.lineTo(256 + Math.cos(hrAng) * 120, 256 + Math.sin(hrAng) * 120);
    ctx.stroke();

    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(256, 256);
    ctx.lineTo(256 + Math.cos(minAng) * 178, 256 + Math.sin(minAng) * 178);
    ctx.stroke();

    // Red second hand
    const secAng = (second / 60) * Math.PI * 2 - Math.PI * 0.5;
    ctx.strokeStyle = '#B82929';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(256, 256);
    ctx.lineTo(256 + Math.cos(secAng) * 192, 256 + Math.sin(secAng) * 192);
    ctx.stroke();

    ctx.fillStyle = '#181412';
    ctx.beginPath();
    ctx.arc(256, 256, 14, 0, Math.PI * 2);
    ctx.fill();

    clockTex.needsUpdate = true;
  }

  updateClock(23, 47, 0, 1);

  return {
    group,
    updateClock,
    getGroundY: () => 0,
  };
}
