import * as THREE from 'three';
import { addInkEdges, getMaterialLibrary } from '../materials.js';
import { buildDetailedBuilding, buildWindowUnit } from '../builders/architecture.js';
import { buildStylizedTree, buildGrassField } from '../builders/nature.js';
import { buildClockTower, buildStreetLamp, buildSkyDome, createClockFaceMesh } from '../props.js';
import { createPRNG, randRange } from '../prng.js';

export const lightingPreset = {
  skyHex: 0x162238,
  fogColor: 0x22324d,
  fogDensity: 0.014,
  hemiSky: 0x6c8cb8,
  hemiGround: 0x2b2520,
  hemiIntensity: 0.85,
  sunColor: 0xc2d8ff,
  sunIntensity: 1.35,
  sunPos: [14, 22, 12],
};

export function getGroundY(x, z) {
  return Math.abs(x) > 3.2 ? 0.15 : 0.0;
}

export function buildSet01TownNight() {
  const group = new THREE.Group();
  group.name = 'set_01_town_night';
  const mats = getMaterialLibrary();
  const rng = createPRNG(101);

  group.add(buildSkyDome('#111B2E', '#3A4F73'));

  // Cobblestone road
  const roadMat = mats.stoneBlocks('#3B424D', '#1D2026', [4, 18], 11);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 58), roadMat);
  road.rotation.x = -Math.PI * 0.5;
  road.receiveShadow = true;
  group.add(road);

  // Sidewalks & raised curbs
  const walkMat = mats.plaster('#7E828A', [4, 20], 12);
  const curbMat = mats.stoneBlocks('#9398A1', '#2B2E33', [1, 24], 13);
  for (const s of [-1, 1]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(10, 0.15, 58), walkMat);
    sw.position.set(s * 8.2, 0.075, 0);
    sw.receiveShadow = true;
    group.add(sw);

    const curb = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 58), curbMat));
    curb.position.set(s * 3.2, 0.09, 0);
    curb.receiveShadow = true;
    group.add(curb);
  }

  // Central Clock Tower at plaza end (z = -15.5)
  const tower = buildClockTower();
  tower.position.set(0, 0.15, -15.5);
  group.add(tower);

  const plaza = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.18, 7.5), curbMat));
  plaza.position.set(0, 0.09, -15.5);
  plaza.receiveShadow = true;
  group.add(plaza);

  // Street-level wall clock on building facade
  const wallClockBox = addInkEdges(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.16, 20), mats.darkMetal(0x24282e, 14)));
  wallClockBox.rotation.z = Math.PI * 0.5;
  wallClockBox.position.set(-4.35, 2.55, 1.5);
  group.add(wallClockBox);
  const wallFace = createClockFaceMesh(0.48, { showDigital: true });
  wallFace.rotation.y = Math.PI * 0.5;
  wallFace.position.set(-4.26, 2.55, 1.5);
  group.add(wallFace);

  // Shared architectural PBR materials
  const plinthMat = mats.stoneBlocks('#5A606B', '#202329', [2, 1], 210);
  const trimMat = mats.plaster('#D6CBB8', [2, 1], 211);
  const doorMat = mats.woodPlanks('#4A2E1B', [1, 2], 212);
  const glassMat = mats.windowGlass({ warmLit: false, seed: 213 });
  const warmGlassMat = mats.windowGlass({ warmLit: true, seed: 214 });

  const buildingSpecs = [
    { x: -7.2, z: 4.0, w: 5.4, stories: 2, d: 5.6, wall: '#C7A98B', roof: '#344152', rot: Math.PI * 0.5, seed: 201 },
    { x: -7.4, z: -4.2, w: 5.8, stories: 2, d: 5.6, wall: '#9AA8B5', roof: '#3D302D', rot: Math.PI * 0.5, seed: 202 },
    { x: -7.0, z: -11.8, w: 5.2, stories: 2, d: 5.4, wall: '#B89B82', roof: '#2E3A47', rot: Math.PI * 0.5, seed: 203 },
    { x: 7.2, z: 3.8, w: 5.6, stories: 2, d: 5.6, wall: '#B39B84', roof: '#2E3845', rot: -Math.PI * 0.5, seed: 204 },
    { x: 7.4, z: -4.4, w: 5.4, stories: 2, d: 5.6, wall: '#8F9EAD', roof: '#3B2F2C', rot: -Math.PI * 0.5, seed: 205 },
    { x: 7.1, z: -12.0, w: 5.4, stories: 2, d: 5.4, wall: '#C2B19B', roof: '#313E4D', rot: -Math.PI * 0.5, seed: 206 },
  ];
  for (const b of buildingSpecs) {
    const bld = buildDetailedBuilding({
      width: b.w,
      depth: b.d,
      stories: b.stories,
      wallMat: mats.plaster(b.wall, [2, 2], b.seed),
      plinthMat,
      trimMat,
      roofMat: mats.roofTiles(b.roof, [3, 2], b.seed + 50),
      doorMat,
      glassMat,
      warmGlassMat,
    });
    bld.position.set(b.x, 0.15, b.z);
    bld.rotation.y = b.rot;
    group.add(bld);
  }

  // Street lamps along sidewalks (positioned so they never occlude characters)
  const lampPositions = [
    [-3.6, 8.2, 0, true],
    [-3.6, -2.5, 0, true],
    [-3.6, -10.5, 0, false],
    [3.6, 2.0, Math.PI, true],
    [3.6, -6.5, Math.PI, false],
  ];
  for (const [lx, lz, rot, addLight] of lampPositions) {
    const lamp = buildStreetLamp({ lit: true, addLight });
    lamp.position.set(lx, 0.15, lz);
    lamp.rotation.y = rot;
    group.add(lamp);
  }

  // Wooden benches
  const wood = mats.woodPlanks('#63412B', [1, 1], 19);
  for (const [bx, bz] of [[-4.1, 6.4], [4.1, -3.5]]) {
    const bench = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 1.5), wood));
    bench.position.set(bx, 0.375, bz);
    bench.castShadow = true;
    group.add(bench);
  }

  // Stylized trees with furrowed bark
  const barkMat = mats.treeBark('#4E392C', [2, 3], 301);
  const treeCoords = [[-5.0, 9.6], [5.2, 9.2], [-5.4, -15.5], [5.4, -15.5], [0, -21.5]];
  treeCoords.forEach(([tx, tz], i) => {
    const tree = buildStylizedTree({
      height: randRange(rng, 5.4, 7.0),
      barkMat,
      leafHex: '#2F5E34',
      seed: 300 + i,
    });
    tree.position.set(tx, 0.15, tz);
    group.add(tree);
  });

  // Ground grass ONLY behind buildings & around back plaza (never on cobblestone road!)
  const grass = buildGrassField({
    count: 280,
    area: { minX: -14, maxX: 14, minZ: -24, maxZ: 12 },
    excludeFn: (x, z) => Math.abs(x) < 9.8 && z > -18.5,
    getGroundY,
    baseHex: '#294A2C',
    tipHex: '#467342',
    seed: 109,
  });
  group.add(grass);

  // Distant silhouette hills
  const hillMat = mats.plaster('#1B2638', [3, 1], 15);
  for (let i = 0; i < 6; i++) {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(14 + i * 2, 16, 10), hillMat);
    hill.scale.set(1.8, 0.55, 1.0);
    hill.position.set(-28 + i * 11, -1.5, -36 - (i % 2) * 6);
    group.add(hill);
  }

  // Warm TV window on facade
  const tvGlowWin = buildWindowUnit({ width: 1.0, height: 1.15, frameMat: trimMat, glassMat: warmGlassMat });
  tvGlowWin.position.set(-4.48, 1.65, -2.5);
  tvGlowWin.rotation.y = Math.PI * 0.5;
  group.add(tvGlowWin);

  return group;
}
