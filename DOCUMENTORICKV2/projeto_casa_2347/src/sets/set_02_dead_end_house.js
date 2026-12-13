import * as THREE from 'three';
import { addInkEdges, getMaterialLibrary } from '../materials.js';
import { buildDetailedBuilding, buildWindowUnit, buildDoorUnit } from '../builders/architecture.js';
import { buildStylizedTree, buildGrassField } from '../builders/nature.js';
import { buildSkyDome, buildSunbeam, buildVintageTV } from '../props.js';
import { createPRNG, randRange } from '../prng.js';

export const lightingPreset = {
  skyHex: 0x6ea6e6,
  fogColor: 0xcfe2f5,
  fogDensity: 0.011,
  hemiSky: 0xd6ebff,
  hemiGround: 0x73634e,
  hemiIntensity: 0.95,
  sunColor: 0xfff1d4,
  sunIntensity: 1.85,
  sunPos: [12, 18, 14],
};

export function getGroundY(x, z) {
  return 0.0;
}

export function buildSet02DeadEndHouse() {
  const group = new THREE.Group();
  group.name = 'set_02_dead_end_house';
  const mats = getMaterialLibrary();
  const rng = createPRNG(202);

  group.add(buildSkyDome('#5E9BE0', '#D2E5F7'));

  // Lush meadow ground
  const grassGround = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 70),
    mats.gravelDirt('#5A7B47', '#6E8F58', [14, 14], 21)
  );
  grassGround.rotation.x = -Math.PI * 0.5;
  grassGround.receiveShadow = true;
  group.add(grassGround);

  // Dead-end asphalt street leading to the house
  const roadMat = mats.asphalt([2, 10], 22);
  const street = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.05, 22), roadMat));
  street.position.set(0, 0.025, 8.5);
  street.receiveShadow = true;
  group.add(street);

  // Gravel walkway from street to front door
  const path = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.06, 5.2), mats.gravelDirt('#9B8972', '#B5A38C', [1, 3], 23)));
  path.position.set(0, 0.03, -3.4);
  path.receiveShadow = true;
  group.add(path);

  // THE MYSTERIOUS HOUSE at the dead end (z = -9.2)
  const houseGroup = new THREE.Group();
  houseGroup.name = 'mysterious_house';
  houseGroup.position.set(0, 0, -9.2);

  const houseWall = mats.plaster('#DFD3BE', [3, 2], 24);
  const houseRoof = mats.roofTiles('#4E3830', [3, 2], 25);
  const woodTrim = mats.woodPlanks('#5A3D28', [2, 1], 26);
  const doorWood = mats.woodPlanks('#3E271A', [1, 2], 27);
  const warmGlass = mats.windowGlass({ warmLit: true, seed: 28 });
  const brass = mats.darkMetal(0xc49b3b, 29);

  const body = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.6, 5.8), houseWall));
  body.position.y = 2.3;
  body.castShadow = true;
  body.receiveShadow = true;
  houseGroup.add(body);

  const roof = addInkEdges(new THREE.Mesh(new THREE.ConeGeometry(5.5, 2.5, 4), houseRoof));
  roof.position.y = 5.85;
  roof.rotation.y = Math.PI * 0.25;
  roof.castShadow = true;
  houseGroup.add(roof);

  // Porch deck + posts + awning
  const porch = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.28, 1.8), woodTrim));
  porch.position.set(0, 0.14, 3.6);
  porch.receiveShadow = true;
  houseGroup.add(porch);

  for (const sx of [-1.6, 1.6]) {
    const post = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.5, 0.16), woodTrim));
    post.position.set(sx, 1.5, 4.3);
    post.castShadow = true;
    houseGroup.add(post);
  }
  const awning = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.18, 2.0), houseRoof));
  awning.position.set(0, 2.75, 3.7);
  awning.rotation.x = 0.12;
  houseGroup.add(awning);

  // Front door with proper wood materials
  const doorFrame = buildDoorUnit({
    width: 1.05,
    height: 2.15,
    frameMat: woodTrim,
    doorMat: doorWood,
    handleMat: brass,
  });
  doorFrame.position.set(0, 0.28, 2.92);
  houseGroup.add(doorFrame);

  // Open windows with warm glowing interior light & shutters
  for (const wx of [-2.05, 2.05]) {
    const win = buildWindowUnit({
      width: 1.15,
      height: 1.25,
      frameMat: woodTrim,
      glassMat: warmGlass,
    });
    win.position.set(wx, 2.05, 2.92);
    houseGroup.add(win);

    for (const sh of [-1, 1]) {
      const shutter = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.2, 0.08), woodTrim));
      shutter.position.set(wx + sh * 0.76, 2.05, 2.98);
      shutter.rotation.y = sh * -0.35;
      houseGroup.add(shutter);
    }
  }

  // Visible glowing TV inside the right window
  const tvRig = buildVintageTV();
  tvRig.group.scale.setScalar(0.75);
  tvRig.group.position.set(2.05, 1.52, 2.55);
  houseGroup.add(tvRig.group);

  const porchGlow = new THREE.PointLight(0xffcb78, 3.2, 10, 1.5);
  porchGlow.position.set(0, 2.1, 3.5);
  houseGroup.add(porchGlow);

  const beam = buildSunbeam({ color: 0xfff0c4, opacity: 0.08, radiusTop: 1.0, radiusBottom: 3.4, height: 10 });
  beam.position.set(-1.5, 4.5, 3.5);
  beam.rotation.z = -0.35;
  houseGroup.add(beam);

  group.add(houseGroup);

  // Picket fence along the dead-end lot
  const fenceMat = mats.woodPlanks('#EAE4D8', [1, 1], 30);
  for (let fx = -9; fx <= 9; fx += 0.65) {
    if (Math.abs(fx) < 1.25) continue;
    const picket = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.05, 0.06), fenceMat));
    picket.position.set(fx, 0.525, -5.4);
    picket.castShadow = true;
    group.add(picket);
  }

  // Neighboring houses with proper material objects
  const plinthMat = mats.stoneBlocks('#6E737B', '#282B30', [2, 1], 31);
  const trimMat = mats.plaster('#EAE2D3', [2, 1], 32);
  const coolGlass = mats.windowGlass({ warmLit: false, seed: 33 });

  const neighborL = buildDetailedBuilding({
    width: 4.8,
    depth: 5.0,
    stories: 1,
    wallMat: mats.plaster('#C9B39B', [2, 2], 34),
    plinthMat,
    trimMat,
    roofMat: mats.roofTiles('#4A5568', [3, 2], 35),
    doorMat: doorWood,
    glassMat: coolGlass,
    warmGlassMat: warmGlass,
  });
  neighborL.position.set(-6.4, 0, 5.5);
  neighborL.rotation.y = Math.PI * 0.5;
  group.add(neighborL);

  const neighborR = buildDetailedBuilding({
    width: 4.8,
    depth: 5.0,
    stories: 1,
    wallMat: mats.plaster('#B3C2CC', [2, 2], 36),
    plinthMat,
    trimMat,
    roofMat: mats.roofTiles('#5C3D31', [3, 2], 37),
    doorMat: doorWood,
    glassMat: coolGlass,
    warmGlassMat: warmGlass,
  });
  neighborR.position.set(6.4, 0, 6.2);
  neighborR.rotation.y = -Math.PI * 0.5;
  group.add(neighborR);

  // Stylized trees framing the cul-de-sac
  const barkMat = mats.treeBark('#4E392C', [2, 3], 401);
  const trees = [
    [-5.8, -6.5], [5.8, -6.5], [-7.5, -13.5], [7.5, -13.5], [0, -17.5], [-6.5, 12.0], [6.5, 12.0],
  ];
  trees.forEach(([tx, tz], i) => {
    const tr = buildStylizedTree({
      height: randRange(rng, 5.8, 7.6),
      barkMat,
      leafHex: '#4E8C34',
      seed: 400 + i,
    });
    tr.position.set(tx, 0, tz);
    group.add(tr);
  });

  // Dense instanced grass tufts ONLY on lawns (excluded from asphalt street & gravel path & house footprint)
  const grass = buildGrassField({
    count: 420,
    area: { minX: -14, maxX: 14, minZ: -16, maxZ: 14 },
    excludeFn: (x, z) =>
      (Math.abs(x) < 2.9 && z > -2.6) ||
      (Math.abs(x) < 1.1 && z > -6.0 && z <= -2.6) ||
      (Math.abs(x) < 4.2 && z <= -5.8 && z > -12.5),
    getGroundY,
    baseHex: '#4A8230',
    tipHex: '#7DB844',
    seed: 209,
  });
  group.add(grass);

  return { group, houseGroup, tvRig };
}
