import * as THREE from 'three';
import { addInkEdges, getMaterialLibrary } from '../materials.js';
import { buildRoomShell, buildWindowUnit } from '../builders/architecture.js';
import { buildVintageTV, buildSunbeam, buildSkyDome, buildFramedPhoto } from '../props.js';

export const lightingPreset = {
  skyHex: 0x1a222d,
  fogColor: 0x202b36,
  fogDensity: 0.012,
  hemiSky: 0x7c94b0,
  hemiGround: 0x3b2f26,
  hemiIntensity: 0.68,
  sunColor: 0xffe4b5,
  sunIntensity: 0.75,
  sunPos: [-6, 8, 6],
};

export function getGroundY(x, z) {
  return 0.0;
}

export function buildSet03TvLivingRoom() {
  const group = new THREE.Group();
  group.name = 'set_03_tv_living_room';
  const mats = getMaterialLibrary();

  group.add(buildSkyDome('#182230', '#33465E'));

  const wallMat = mats.plaster('#A89882', [3, 2], 301);
  const floorMat = mats.woodPlanks('#69472F', [3, 3], 302);
  const trimMat = mats.woodPlanks('#482E1C', [2, 1], 303);
  const warmGlass = mats.windowGlass({ warmLit: true, seed: 304 });

  const room = buildRoomShell({
    width: 6.4,
    height: 3.2,
    depth: 6.4,
    floorMat,
    wallMat,
    trimMat,
    glassMat: warmGlass,
  });
  group.add(room);

  // Woven area rug
  const rugMat = mats.plaster('#7A3636', [2, 2], 305);
  const rug = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.02, 2.4), rugMat));
  rug.position.set(0, 0.01, -0.4);
  rug.receiveShadow = true;
  group.add(rug);

  // Wooden credenza / TV stand against back wall
  const woodDark = mats.woodPlanks('#4A2E1B', [2, 1], 306);
  const stand = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.72, 0.78), woodDark));
  stand.position.set(0, 0.36, -2.55);
  stand.castShadow = true;
  stand.receiveShadow = true;
  group.add(stand);

  // Hero Vintage CRT TV
  const tvRig = buildVintageTV();
  tvRig.group.position.set(0, 0.72, -2.52);
  group.add(tvRig.group);

  // Armchair & side table
  const fabric = mats.plaster('#485E54', [1, 1], 307);
  const chairBase = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.45, 0.92), fabric));
  chairBase.position.set(-2.0, 0.225, -0.6);
  chairBase.rotation.y = 0.45;
  chairBase.castShadow = true;
  group.add(chairBase);

  const chairBack = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.22), fabric));
  chairBack.position.set(-2.22, 0.68, -0.82);
  chairBack.rotation.y = 0.45;
  chairBack.castShadow = true;
  group.add(chairBack);

  // Side table + warm table lamp
  const table = addInkEdges(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.62, 14), woodDark));
  table.position.set(1.85, 0.31, -2.25);
  table.castShadow = true;
  group.add(table);

  const lampShade = addInkEdges(new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.28, 0.28, 12),
    new THREE.MeshStandardMaterial({ color: 0xf6dfad, emissive: 0xffb347, emissiveIntensity: 0.75, roughness: 0.5 })
  ));
  lampShade.position.set(1.85, 0.88, -2.25);
  group.add(lampShade);

  const lampPt = new THREE.PointLight(0xffbe66, 1.8, 7.5, 1.6);
  lampPt.position.set(1.85, 0.85, -2.1);
  group.add(lampPt);

  // Bookshelf on left wall
  const shelf = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.1, 1.5), woodDark));
  shelf.position.set(-2.95, 1.05, -1.2);
  shelf.castShadow = true;
  group.add(shelf);

  // Framed paintings/photos on walls
  const p1 = buildFramedPhoto({ variant: 'vintage', seed: 3, width: 0.64, height: 0.48 });
  p1.position.set(-1.7, 1.75, -3.14);
  group.add(p1);

  const p2 = buildFramedPhoto({ variant: 'vintage', seed: 7, width: 0.56, height: 0.44 });
  p2.position.set(1.75, 1.75, -3.14);
  group.add(p2);

  // Open window on right wall with diagonal light shaft
  const win = buildWindowUnit({ width: 1.25, height: 1.35, frameMat: trimMat, glassMat: warmGlass });
  win.position.set(3.16, 1.65, -0.5);
  win.rotation.y = -Math.PI * 0.5;
  group.add(win);

  const beam = buildSunbeam({ color: 0xffe4b8, opacity: 0.08, radiusTop: 0.55, radiusBottom: 2.1, height: 5.5 });
  beam.position.set(1.4, 1.4, -0.5);
  beam.rotation.z = 0.75;
  group.add(beam);

  return { group, tvRig };
}
