import * as THREE from 'three';
import { addInkEdges, getMaterialLibrary } from '../materials.js';
import { buildRoomShell, buildWindowUnit } from '../builders/architecture.js';
import { buildFramedPhoto, buildSunbeam, buildSkyDome } from '../props.js';

export const lightingPreset = {
  skyHex: 0x5c85b8,
  fogColor: 0x2d2a26,
  fogDensity: 0.011,
  hemiSky: 0xc9bba8,
  hemiGround: 0x42352b,
  hemiIntensity: 0.68,
  sunColor: 0xffe7bd,
  sunIntensity: 0.78,
  sunPos: [6, 9, 5],
};

export function getGroundY(x, z) {
  return 0.0;
}

export function buildSet04HouseHallwayPhotos() {
  const group = new THREE.Group();
  group.name = 'set_04_house_hallway_photos';
  const mats = getMaterialLibrary();

  group.add(buildSkyDome('#547FB3', '#B8CEE3'));

  const wallMat = mats.plaster('#B5A287', [3, 2], 401);
  const floorMat = mats.woodPlanks('#5C3D28', [3, 4], 402);
  const trimMat = mats.woodPlanks('#3E2617', [2, 1], 403);
  const warmGlass = mats.windowGlass({ warmLit: true, seed: 404 });

  const rw = 7.0, rh = 3.2, rd = 7.6;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(rw, rd), floorMat);
  floor.rotation.x = -Math.PI * 0.5;
  floor.receiveShadow = true;
  group.add(floor);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(rw, rd), trimMat);
  ceiling.rotation.x = Math.PI * 0.5;
  ceiling.position.y = rh;
  group.add(ceiling);

  const backWall = addInkEdges(new THREE.Mesh(new THREE.PlaneGeometry(rw, rh), wallMat));
  backWall.position.set(0, rh * 0.5, -rd * 0.5);
  backWall.receiveShadow = true;
  group.add(backWall);

  const leftWall = addInkEdges(new THREE.Mesh(new THREE.PlaneGeometry(rd, rh), wallMat));
  leftWall.rotation.y = Math.PI * 0.5;
  leftWall.position.set(-rw * 0.5, rh * 0.5, 0);
  leftWall.receiveShadow = true;
  group.add(leftWall);

  const rightWall = addInkEdges(new THREE.Mesh(new THREE.PlaneGeometry(rd, rh), wallMat));
  rightWall.rotation.y = -Math.PI * 0.5;
  rightWall.position.set(rw * 0.5, rh * 0.5, 0);
  rightWall.receiveShadow = true;
  group.add(rightWall);

  const baseboard = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(rw, 0.16, 0.06), trimMat));
  baseboard.position.set(0, 0.08, -rd * 0.5 + 0.03);
  group.add(baseboard);

  // Runner carpet down the hallway
  const runner = addInkEdges(new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.02, 6.2),
    mats.plaster('#6B2D2D', [1, 4], 405)
  ));
  runner.position.set(0, 0.01, -0.3);
  runner.receiveShadow = true;
  group.add(runner);

  // Console table under the main photo wall
  const wood = mats.woodPlanks('#482E1C', [3, 1], 406);
  const consoleTable = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.82, 0.56), wood));
  consoleTable.position.set(0, 0.41, -3.45);
  consoleTable.castShadow = true;
  consoleTable.receiveShadow = true;
  group.add(consoleTable);

  // Vintage framed photographs lining both walls and back wall
  const backPhotos = [
    [-2.4, 2.05, 1], [-1.5, 1.55, 2], [-1.5, 2.32, 3],
    [1.5, 1.55, 4], [1.5, 2.32, 5], [2.4, 2.05, 6],
    [-2.4, 1.25, 7], [2.4, 1.25, 8],
  ];
  for (const [px, py, s] of backPhotos) {
    const ph = buildFramedPhoto({ variant: 'vintage', seed: s, width: 0.58, height: 0.44 });
    ph.position.set(px, py, -3.74);
    group.add(ph);
  }

  for (let i = 0; i < 4; i++) {
    const phL = buildFramedPhoto({ variant: 'vintage', seed: 10 + i, width: 0.56, height: 0.42 });
    phL.position.set(-3.44, 1.75 + (i % 2) * 0.35, -2.2 + i * 1.35);
    phL.rotation.y = Math.PI * 0.5;
    group.add(phL);

    const phR = buildFramedPhoto({ variant: 'vintage', seed: 20 + i, width: 0.56, height: 0.42 });
    phR.position.set(3.44, 1.75 + ((i + 1) % 2) * 0.35, -2.2 + i * 1.35);
    phR.rotation.y = -Math.PI * 0.5;
    group.add(phR);
  }

  // HERO CENTERPIECE: "Na última fotografia, tirada naquela mesma manhã..."
  const heroPhoto = buildFramedPhoto({
    variant: 'creepy_group',
    seed: 99,
    width: 1.32,
    height: 0.96,
  });
  heroPhoto.position.set(0, 1.65, -3.72);
  group.add(heroPhoto);

  const spotPt = new THREE.PointLight(0xffe7b8, 1.9, 6.5, 1.4);
  spotPt.position.set(0, 2.75, -2.6);
  group.add(spotPt);

  const brass = mats.darkMetal(0x8c6d32, 407);
  for (const sx of [-0.95, 0.95]) {
    const sconce = addInkEdges(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.22, 10), brass));
    sconce.position.set(sx, 1.95, -3.68);
    group.add(sconce);
  }

  const win = buildWindowUnit({ width: 1.15, height: 1.3, frameMat: trimMat, glassMat: warmGlass });
  win.position.set(-3.46, 1.7, 0.8);
  win.rotation.y = Math.PI * 0.5;
  group.add(win);

  const beam = buildSunbeam({ color: 0xffe9c2, opacity: 0.08, radiusTop: 0.5, radiusBottom: 2.3, height: 6.0 });
  beam.position.set(-1.3, 1.4, 0.8);
  beam.rotation.z = -0.78;
  group.add(beam);

  return { group, heroPhoto };
}
