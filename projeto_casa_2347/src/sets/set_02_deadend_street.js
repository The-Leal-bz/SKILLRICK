import * as THREE from 'three';
import { addInkEdges } from '../materials.js';
import { buildDetailedBuilding, buildWindowUnit, buildDoorUnit } from '../builders/architecture.js';
import { buildStylizedTree, buildGrassField } from '../builders/nature.js';

export function buildDeadendStreetSet(lib) {
  const group = new THREE.Group();
  group.name = 'set_deadend_street';

  const matAsphalt = lib.asphalt([4, 10], 702);
  const matSidewalk = lib.stoneBlocks('#BEB6A6', '#28231E', [2, 12], 202);
  const matGravel = lib.gravelDirt('#746453', '#9E8C78', [8, 8], 402);
  const matPlinth = lib.stoneBlocks('#7A7368', '#221E1A', [3, 1], 207);
  const matWallHouse = lib.plaster('#D6CEBF', [2, 2], 104);
  const matWallSide1 = lib.plaster('#E6D7BE', [2, 2], 105);
  const matWallSide2 = lib.plaster('#C9D6CA', [2, 2], 106);
  const matTrim = lib.plaster('#F2ECE0', [1, 1], 108);
  const matRoofSlate = lib.roofTiles('#3E4754', [3, 3], 604);
  const matRoofRed = lib.roofTiles('#A8503C', [3, 3], 601);
  const matWoodDark = lib.woodPlanks('#523825', [2, 2], 307);
  const matBark = lib.treeBark('#4A372B', [2, 3], 502);
  const matGlassDay = lib.windowGlass({ warmLit: false, seed: 803 });
  const matGlassWarm = lib.windowGlass({ warmLit: true, seed: 804 });
  const matMetal = new THREE.MeshStandardMaterial({ color: 0x242830, roughness: 0.45, metalness: 0.5 });

  // Grassy ground base
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), matGravel);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  ground.receiveShadow = true;
  group.add(ground);

  // Dead-end road running along Z from +12 to -7
  const road = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.08, 22), matAsphalt);
  road.position.set(0, 0.0, 2.0);
  road.receiveShadow = true;
  group.add(road);

  // Left and right sidewalks
  const swLeft = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 22), matSidewalk);
  swLeft.position.set(-3.8, 0.07, 2.0);
  swLeft.receiveShadow = true;
  addInkEdges(swLeft);
  group.add(swLeft);

  const swRight = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 22), matSidewalk);
  swRight.position.set(3.8, 0.07, 2.0);
  swRight.receiveShadow = true;
  addInkEdges(swRight);
  group.add(swRight);

  // Hero Mysterious House at the dead end (z = -12.5)
  const mysteryHouse = buildDetailedBuilding({
    width: 6.4,
    depth: 5.4,
    stories: 2,
    storyHeight: 3.1,
    wallMat: matWallHouse,
    plinthMat: matPlinth,
    trimMat: matTrim,
    roofMat: matRoofSlate,
    doorMat: matWoodDark,
    glassMat: matGlassWarm,
    warmGlassMat: matGlassWarm,
  });
  mysteryHouse.position.set(0, 0.0, -12.2);
  group.add(mysteryHouse);

  // Glowing open window light & front porch light
  const porchGlow = new THREE.PointLight(0xffcc77, 2.6, 12, 1.5);
  porchGlow.position.set(0, 2.4, -8.8);
  group.add(porchGlow);

  // Side neighborhood houses
  const sideL = buildDetailedBuilding({
    width: 5.0,
    depth: 6.5,
    stories: 2,
    storyHeight: 2.9,
    wallMat: matWallSide1,
    plinthMat: matPlinth,
    trimMat: matTrim,
    roofMat: matRoofRed,
    doorMat: matWoodDark,
    glassMat: matGlassDay,
    warmGlassMat: matGlassWarm,
  });
  sideL.rotation.y = Math.PI / 2;
  sideL.position.set(-8.6, 0.14, -2.0);
  group.add(sideL);

  const sideR = buildDetailedBuilding({
    width: 5.0,
    depth: 6.5,
    stories: 2,
    storyHeight: 2.9,
    wallMat: matWallSide2,
    plinthMat: matPlinth,
    trimMat: matTrim,
    roofMat: matRoofSlate,
    doorMat: matWoodDark,
    glassMat: matGlassDay,
    warmGlassMat: matGlassWarm,
  });
  sideR.rotation.y = -Math.PI / 2;
  sideR.position.set(8.6, 0.14, -2.0);
  group.add(sideR);

  // Streetlamps
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe5a8 });
  [
    [-3.1, 2.0],
    [3.1, -4.5],
  ].forEach(([lx, lz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 3.2, 8), matMetal);
    post.position.set(lx, 0.14 + 1.6, lz);
    post.castShadow = true;
    addInkEdges(post);
    group.add(post);

    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.28), bulbMat);
    bulb.position.set(lx, 0.14 + 3.35, lz);
    addInkEdges(bulb);
    group.add(bulb);
  });

  // Trees framing the mysterious house
  const treePositions = [
    [-5.6, -10.5, 5.8, '#467D32'],
    [5.8, -10.2, 6.1, '#3D6E2D'],
    [-5.2, 5.0, 5.2, '#4E8738'],
    [5.4, 4.2, 5.5, '#4A8035'],
  ];
  treePositions.forEach(([tx, tz, th, hex], idx) => {
    const t = buildStylizedTree({ height: th, barkMat: matBark, leafHex: hex, seed: 920 + idx });
    t.position.set(tx, 0.0, tz);
    group.add(t);
  });

  const grass = buildGrassField({
    count: 190,
    area: { minX: -11, maxX: 11, minZ: -14, maxZ: 8 },
    excludeFn: (x, z) => Math.abs(x) < 4.9 && z > -9.0,
    getGroundY: () => 0.0,
    baseHex: '#4A7D2E',
    tipHex: '#7BB046',
    seed: 960,
  });
  group.add(grass);

  return group;
}
