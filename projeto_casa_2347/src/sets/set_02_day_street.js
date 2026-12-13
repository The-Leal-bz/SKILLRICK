import * as THREE from '../../assets/vendor/three.module.js';
import { addInkEdges, getMaterialLibrary } from '../materials.js';
import { buildDetailedBuilding, buildWindowUnit, buildDoorUnit } from '../builders/architecture.js';
import { buildStylizedTree, buildGrassField } from '../builders/nature.js';

export function createDayStreetSet() {
  const group = new THREE.Group();
  group.name = 'set_day_street';
  const mats = getMaterialLibrary();

  const lawnMat = mats.plaster('#689F45', [8, 8], 211);
  const roadMat = mats.plaster('#474C54', [2, 8], 212);
  const sidewalkMat = mats.stoneBlocks('#C8C2B6', '#5A554E', [2, 10], 213);
  const houseWarmMat = mats.plaster('#EDE2CE', [2, 2], 214);
  const houseBlueMat = mats.plaster('#B8CEE0', [2, 2], 215);
  const housePeachMat = mats.plaster('#E5C4A8', [2, 2], 216);
  const trimWhiteMat = mats.plaster('#F5F2EA', [1, 1], 217);
  const roofRedMat = mats.woodPlanks('#8C4438', [2, 2], 218);
  const roofSlateMat = mats.plaster('#3E4756', [2, 2], 219);
  const barkMat = mats.woodPlanks('#5E422E', [1, 3], 220);

  // Mysterious House Materials (dark weathered wood + stone plinth)
  const mysteryWallMat = mats.woodPlanks('#4A3B34', [2, 3], 221);
  const mysteryPlinthMat = mats.stoneBlocks('#5A5856', '#181412', [2, 1], 222);
  const mysteryTrimMat = mats.woodPlanks('#241D1A', [1, 1], 223);
  const mysteryRoofMat = mats.plaster('#232730', [2, 2], 224);

  const dayGlassMat = new THREE.MeshStandardMaterial({
    color: 0x7BAED6,
    roughness: 0.2,
    metalness: 0.25,
  });
  const warmGlowGlassMat = new THREE.MeshStandardMaterial({
    color: 0xFFE299,
    emissive: 0xFFBA49,
    emissiveIntensity: 1.15,
    roughness: 0.25,
  });
  const tvGlowGlassMat = new THREE.MeshStandardMaterial({
    color: 0xA8E6FF,
    emissive: 0x5CC8FF,
    emissiveIntensity: 1.35,
    roughness: 0.2,
  });

  // 1. Grass Lawn Base
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), lawnMat);
  lawn.rotation.x = -Math.PI * 0.5;
  lawn.receiveShadow = true;
  group.add(lawn);

  // 2. Asphalt Road (z = 12 down to -10)
  const road = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.04, 26), roadMat);
  road.position.set(0, 0.02, 0);
  road.receiveShadow = true;
  group.add(road);

  // Road dashed center line
  const stripeMat = new THREE.MeshBasicMaterial({ color: 0xF2E3B3 });
  for (let z = -8; z <= 10; z += 2.4) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 1.1), stripeMat);
    dash.rotation.x = -Math.PI * 0.5;
    dash.position.set(0, 0.045, z);
    group.add(dash);
  }

  // Sidewalks (left & right, y = 0.08)
  for (const sx of [-1, 1]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 26), sidewalkMat);
    sw.position.set(sx * 3.55, 0.04, 0);
    sw.receiveShadow = true;
    addInkEdges(sw, { opacity: 0.45 });
    group.add(sw);
  }

  // 3. Neighborhood Houses flanking the street
  const houseSpecs = [
    { x: -8.6, z: 3.5, rot: Math.PI * 0.5, wall: houseWarmMat, roof: roofRedMat },
    { x: -8.6, z: -4.8, rot: Math.PI * 0.5, wall: houseBlueMat, roof: roofSlateMat },
    { x: 8.6, z: 3.5, rot: -Math.PI * 0.5, wall: housePeachMat, roof: roofRedMat },
    { x: 8.6, z: -4.8, rot: -Math.PI * 0.5, wall: houseWarmMat, roof: roofSlateMat },
  ];
  for (const hs of houseSpecs) {
    const b = buildDetailedBuilding({
      width: 5.8,
      depth: 5.0,
      stories: 2,
      storyHeight: 2.9,
      wallMat: hs.wall,
      plinthMat: sidewalkMat,
      trimMat: trimWhiteMat,
      roofMat: hs.roof,
      doorMat: mats.woodPlanks('#6B442A', [1, 1], 225),
      glassMat: dayGlassMat,
    });
    b.position.set(hs.x, 0, hs.z);
    b.rotation.y = hs.rot;
    group.add(b);
  }

  // White picket fence posts along front yards
  const fenceMat = trimWhiteMat;
  for (const sx of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 17), fenceMat);
    rail.position.set(sx * 5.0, 0.65, -0.5);
    addInkEdges(rail, { opacity: 0.4 });
    group.add(rail);
    for (let z = -8.5; z <= 7.5; z += 1.4) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 0.12), fenceMat);
      post.position.set(sx * 5.0, 0.475, z);
      addInkEdges(post, { opacity: 0.5 });
      group.add(post);
    }
  }

  // 4. Stylized Trees & Instanced Grass
  for (const [tx, tz, h, s] of [
    [-5.6, 0.2, 6.2, 231],
    [5.8, -0.6, 5.8, 232],
    [-6.2, -9.5, 6.8, 233],
    [6.2, -9.5, 6.5, 234],
  ]) {
    const tree = buildStylizedTree({ height: h, barkMat, leafHex: '#4E8C34', seed: s, castShadow: false });
    tree.position.set(tx, 0, tz);
    group.add(tree);
  }

  const grass = buildGrassField({
    count: 190,
    area: { minX: -12, maxX: 12, minZ: -16, maxZ: 10 },
    excludeFn: (x, z) => Math.abs(x) < 4.7 && z > -10.5,
    baseHex: '#528A32',
    tipHex: '#84BD4B',
    seed: 240,
  });
  group.add(grass);

  // Dead-end wooden barrier / empty lot fence (visible when house is NOT there)
  const emptyLotFence = new THREE.Group();
  const endRail = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.10, 0.10), barkMat);
  endRail.position.set(0, 0.72, -10.5);
  addInkEdges(endRail, { opacity: 0.55 });
  emptyLotFence.add(endRail);
  for (let x = -4.0; x <= 4.0; x += 1.6) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.0, 0.14), barkMat);
    p.position.set(x, 0.5, -10.5);
    addInkEdges(p, { opacity: 0.6 });
    emptyLotFence.add(p);
  }
  group.add(emptyLotFence);

  // 5. THE MYSTERIOUS HOUSE AT THE END OF THE STREET (z = -13.5)
  const mysteryHouse = new THREE.Group();
  mysteryHouse.position.set(0, 0, -13.5);

  const mPlinth = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.55, 5.6), mysteryPlinthMat);
  mPlinth.position.y = 0.275;
  mPlinth.receiveShadow = true;
  addInkEdges(mPlinth, { opacity: 0.7 });
  mysteryHouse.add(mPlinth);

  const mBody = new THREE.Mesh(new THREE.BoxGeometry(6.3, 5.6, 5.3), mysteryWallMat);
  mBody.position.y = 0.55 + 2.8;
  mBody.castShadow = true;
  mBody.receiveShadow = true;
  addInkEdges(mBody, { opacity: 0.75 });
  mysteryHouse.add(mBody);

  const mRoofGeo = new THREE.ConeGeometry(5.2, 2.5, 4);
  mRoofGeo.rotateY(Math.PI * 0.25);
  const mRoof = new THREE.Mesh(mRoofGeo, mysteryRoofMat);
  mRoof.scale.set(1.06, 1, 0.94);
  mRoof.position.y = 0.55 + 5.6 + 1.25;
  mRoof.castShadow = true;
  addInkEdges(mRoof, { thresholdAngle: 25, opacity: 0.85 });
  mysteryHouse.add(mRoof);

  // Front Door (slightly ajar / dark frame)
  const mDoor = buildDoorUnit({
    width: 1.0,
    height: 2.15,
    frameMat: mysteryTrimMat,
    doorMat: mysteryWallMat,
    handleMat: new THREE.MeshStandardMaterial({ color: 0xD4AF37, metalness: 0.7, roughness: 0.3 }),
  });
  mDoor.position.set(0, 0.55, 2.66);
  mysteryHouse.add(mDoor);

  // Lit Open Windows (left window has warm lamp glow, right window has blue-cyan TV glow!)
  const winLeft = buildWindowUnit({ width: 1.25, height: 1.4, frameMat: mysteryTrimMat, glassMat: warmGlowGlassMat });
  winLeft.position.set(-1.8, 2.1, 2.66);
  mysteryHouse.add(winLeft);

  const winRight = buildWindowUnit({ width: 1.25, height: 1.4, frameMat: mysteryTrimMat, glassMat: tvGlowGlassMat });
  winRight.position.set(1.8, 2.1, 2.66);
  mysteryHouse.add(winRight);

  // Open wooden shutters flanking the windows
  for (const wx of [-1.8, 1.8]) {
    for (const s of [-1, 1]) {
      const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.35, 0.06), mysteryTrimMat);
      shutter.position.set(wx + s * 0.82, 2.1, 2.74);
      shutter.rotation.y = -s * 0.35;
      addInkEdges(shutter, { opacity: 0.7 });
      mysteryHouse.add(shutter);
    }
  }

  // Upper floor windows
  for (const wx of [-1.6, 1.6]) {
    const winUp = buildWindowUnit({ width: 1.15, height: 1.25, frameMat: mysteryTrimMat, glassMat: warmGlowGlassMat });
    winUp.position.set(wx, 4.7, 2.66);
    mysteryHouse.add(winUp);
  }

  // Porch steps
  const porch = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.3, 1.1), mysteryPlinthMat);
  porch.position.set(0, 0.15, 3.15);
  addInkEdges(porch, { opacity: 0.65 });
  mysteryHouse.add(porch);

  group.add(mysteryHouse);

  function setHouseVisible(visible) {
    mysteryHouse.visible = visible;
    emptyLotFence.visible = !visible;
  }

  function getGroundY(x, z) {
    if (z > -10.5 && Math.abs(x) >= 2.5 && Math.abs(x) <= 4.65) {
      return 0.08; // Sidewalk height
    }
    return 0;
  }

  return {
    group,
    setHouseVisible,
    getGroundY,
  };
}
