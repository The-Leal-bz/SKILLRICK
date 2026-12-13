import * as THREE from 'three';
import { addInkEdges } from '../materials.js';
import { buildRoomShell } from '../builders/architecture.js';
import { createPRNG, randRange } from '../prng.js';

function createOldPortraitTexture(seed) {
  const rng = createPRNG(seed);
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 200;
  const ctx = c.getContext('2d');

  // Sepia paper border
  ctx.fillStyle = '#E8DFC8';
  ctx.fillRect(0, 0, 160, 200);
  ctx.fillStyle = '#524436';
  ctx.fillRect(12, 12, 136, 162);

  // Sepia figure silhouette (head + pill torso, 2.5D ink style)
  ctx.fillStyle = '#D9CCB4';
  ctx.strokeStyle = '#2B221B';
  ctx.lineWidth = 4;
  // Torso
  ctx.beginPath();
  ctx.roundRect(48, 108, 64, 66, 26);
  ctx.fill();
  ctx.stroke();
  // Head
  ctx.beginPath();
  ctx.arc(80, 74, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hair variation
  ctx.fillStyle = '#3B2D22';
  ctx.beginPath();
  ctx.arc(80, 66, 35, Math.PI, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.fillStyle = '#2B221B';
  const ey = 76 + randRange(rng, -2, 2);
  ctx.beginPath();
  ctx.arc(68, ey, 3.5, 0, Math.PI * 2);
  ctx.arc(92, ey, 3.5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLastPhotoBackTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d');

  // Polaroid / photo border
  ctx.fillStyle = '#F5EFE2';
  ctx.fillRect(0, 0, 512, 384);

  // Photo sky & morning ground
  const sky = ctx.createLinearGradient(0, 20, 0, 210);
  sky.addColorStop(0, '#6E99C4');
  sky.addColorStop(1, '#DCE8F2');
  ctx.fillStyle = sky;
  ctx.fillRect(20, 20, 472, 310);

  ctx.fillStyle = '#7E8F6B';
  ctx.fillRect(20, 200, 472, 130);

  // Mysterious House in the background
  ctx.fillStyle = '#CEC4B4';
  ctx.strokeStyle = '#181412';
  ctx.lineWidth = 4;
  ctx.fillRect(156, 95, 200, 120);
  ctx.strokeRect(156, 95, 200, 120);
  // Roof
  ctx.fillStyle = '#3B424D';
  ctx.beginPath();
  ctx.moveTo(142, 95);
  ctx.lineTo(256, 42);
  ctx.lineTo(370, 95);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Door & glowing windows
  ctx.fillStyle = '#4A3322';
  ctx.fillRect(236, 155, 40, 60);
  ctx.fillStyle = '#FFE499';
  ctx.fillRect(178, 125, 34, 34);
  ctx.fillRect(300, 125, 34, 34);

  // Townspeople standing IN FRONT of the house, ALL SEEN FROM BEHIND ("DE COSTAS"),
  // looking toward the camera / empty foreground where an unseen observer stood!
  const people = [
    { x: 115, y: 242, shirt: '#3C78A8', hair: '#3B2820', scale: 0.92 },
    { x: 185, y: 254, shirt: '#C45343', hair: '#4A2C1D', scale: 0.98 },
    { x: 262, y: 260, shirt: '#E8A849', hair: '#2E221D', scale: 1.02 },
    { x: 340, y: 250, shirt: '#5BA37A', hair: '#5A3A28', scale: 0.96 },
    { x: 405, y: 240, shirt: '#7E8EC4', hair: '#3A2A20', scale: 0.90 },
  ];

  people.forEach((p) => {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(p.scale, p.scale);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 62, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stick legs from behind
    ctx.strokeStyle = '#181412';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-9, 30);
    ctx.lineTo(-10, 60);
    ctx.moveTo(9, 30);
    ctx.lineTo(10, 60);
    ctx.stroke();

    // Pill torso (back view — no buttons/face)
    ctx.fillStyle = p.shirt;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-20, -18, 40, 52, 18);
    ctx.fill();
    ctx.stroke();

    // Round head seen from behind (covered by hair!)
    ctx.fillStyle = p.hair;
    ctx.beginPath();
    ctx.arc(0, -40, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  });

  // Subtle eerie caption strip at bottom of polaroid
  ctx.fillStyle = '#2B221B';
  ctx.font = 'bold 18px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('HOJE DE MANHÃ — 08:14', 256, 362);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildPhotoGallerySet(lib) {
  const group = new THREE.Group();
  group.name = 'set_photo_gallery';

  const matFloor = lib.woodPlanks('#5E4029', [4, 4], 304);
  const matWall = lib.plaster('#8E8477', [3, 2], 113);
  const matTrim = lib.woodPlanks('#432D1D', [2, 1], 310);
  const matGlass = lib.windowGlass({ warmLit: false, seed: 806 });
  const matTable = lib.woodPlanks('#6B472D', [3, 2], 311);

  const shell = buildRoomShell({
    width: 8.0,
    depth: 7.0,
    height: 3.2,
    floorMat: matFloor,
    wallMat: matWall,
    trimMat: matTrim,
    glassMat: matGlass,
  });
  group.add(shell);

  // Wooden study table in center
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.08, 1.45), matTable);
  tableTop.position.set(0, 0.78, -0.6);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  addInkEdges(tableTop);
  group.add(tableTop);

  [
    [-1.25, -1.2],
    [1.25, -1.2],
    [-1.25, 0.0],
    [1.25, 0.0],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.78, 0.1), matTrim);
    leg.position.set(lx, 0.39, lz);
    leg.castShadow = true;
    addInkEdges(leg);
    group.add(leg);
  });

  // Dozens of scattered old sepia photographs on the table
  const rng = createPRNG(5150);
  const portraitMats = [0, 1, 2, 3, 4].map(
    (i) => new THREE.MeshStandardMaterial({ map: createOldPortraitTexture(700 + i), roughness: 0.7 })
  );

  for (let i = 0; i < 18; i++) {
    const px = randRange(rng, -1.15, 1.15);
    const pz = randRange(rng, -1.15, -0.05);
    if (Math.abs(px) < 0.35 && Math.abs(pz + 0.55) < 0.30) continue; // keep center clear for hero photo
    const photo = new THREE.Mesh(
      new THREE.PlaneGeometry(0.24, 0.30),
      portraitMats[i % portraitMats.length]
    );
    photo.rotation.x = -Math.PI / 2;
    photo.rotation.z = randRange(rng, -0.65, 0.65);
    photo.position.set(px, 0.825 + i * 0.0005, pz);
    group.add(photo);
  }

  // Hero Last Photograph in the center of the table
  const lastPhotoTex = createLastPhotoBackTexture();
  const lastPhoto = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.465),
    new THREE.MeshBasicMaterial({ map: lastPhotoTex })
  );
  lastPhoto.rotation.x = -Math.PI / 2;
  lastPhoto.rotation.z = 0.05;
  lastPhoto.position.set(0, 0.835, -0.52);
  group.add(lastPhoto);

  // Wall-mounted framed photos on back wall
  [-2.2, -1.1, 0.0, 1.1, 2.2].forEach((fx, i) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.68, 0.05), matTrim);
    frame.position.set(fx, 1.78, -3.46);
    addInkEdges(frame);
    group.add(frame);

    const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.54), portraitMats[i % portraitMats.length]);
    pic.position.set(fx, 1.78, -3.43);
    group.add(pic);
  });

  const studyLight = new THREE.PointLight(0xffd79a, 2.1, 8.5, 1.4);
  studyLight.position.set(0, 2.5, -0.5);
  group.add(studyLight);

  return group;
}
