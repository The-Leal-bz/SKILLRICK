import * as THREE from 'three';
import { addInkEdges } from '../materials.js';
import { buildDetailedBuilding } from '../builders/architecture.js';
import { buildStylizedTree, buildGrassField } from '../builders/nature.js';

function createClockFaceTexture(hourStr = '23:47') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#FFF7DF';
  ctx.beginPath();
  ctx.arc(128, 128, 120, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 10;
  ctx.strokeStyle = '#181412';
  ctx.stroke();

  // Tick marks
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92);
    ctx.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108);
    ctx.lineWidth = i % 3 === 0 ? 7 : 4;
    ctx.stroke();
  }

  // Hands frozen at 23:47 (11:47)
  // Hour hand near 12 (-pi/2 - 0.11)
  ctx.strokeStyle = '#181412';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(128 + Math.cos(-Math.PI / 2 - 0.12) * 56, 128 + Math.sin(-Math.PI / 2 - 0.12) * 56);
  ctx.stroke();

  // Minute hand at 47 min
  const minAngle = -Math.PI / 2 + (47 / 60) * Math.PI * 2;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(128 + Math.cos(minAngle) * 86, 128 + Math.sin(minAngle) * 86);
  ctx.stroke();

  // Center pin
  ctx.fillStyle = '#B83B32';
  ctx.beginPath();
  ctx.arc(128, 128, 9, 0, Math.PI * 2);
  ctx.fill();

  // Digital badge below center for instant readability
  ctx.fillStyle = '#181412';
  ctx.fillRect(72, 152, 112, 34);
  ctx.fillStyle = '#FF5B4D';
  ctx.font = 'bold 26px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(hourStr, 128, 170);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildTownSquareSet(lib) {
  const group = new THREE.Group();
  group.name = 'set_town_square';

  const matStone = lib.stoneBlocks('#8C8B88', '#222428', [8, 8], 201);
  const matAsphalt = lib.asphalt([6, 4], 701);
  const matSidewalk = lib.stoneBlocks('#A8A39A', '#262420', [10, 2], 204);
  const matPlinth = lib.stoneBlocks('#66625C', '#1D1B18', [3, 1], 206);
  const matWall1 = lib.plaster('#C9BEAC', [2, 2], 101);
  const matWall2 = lib.plaster('#B3BDC4', [2, 2], 102);
  const matWall3 = lib.plaster('#C9B09E', [2, 2], 103);
  const matTrim = lib.plaster('#E6DFD3', [1, 1], 108);
  const matRoofSlate = lib.roofTiles('#465161', [3, 3], 603);
  const matRoofTerra = lib.roofTiles('#9E4C3A', [3, 3], 601);
  const matWood = lib.woodPlanks('#6E4B32', [2, 2], 301);
  const matBark = lib.treeBark('#453226', [2, 3], 501);
  const matGlassDark = lib.windowGlass({ warmLit: false, seed: 801 });
  const matGlassWarm = lib.windowGlass({ warmLit: true, seed: 802 });
  const matMetal = new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.45, metalness: 0.55 });

  // Ground plaza & street
  const plaza = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), matStone);
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.y = -0.02;
  plaza.receiveShadow = true;
  group.add(plaza);

  const road = new THREE.Mesh(new THREE.BoxGeometry(46, 0.06, 8.5), matAsphalt);
  road.position.set(0, 0.0, 4.2);
  road.receiveShadow = true;
  group.add(road);

  const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(46, 0.14, 7.0), matSidewalk);
  sidewalk.position.set(0, 0.07, -1.8);
  sidewalk.receiveShadow = true;
  addInkEdges(sidewalk);
  group.add(sidewalk);

  // Clock Tower (hero landmark at z = -8.5)
  const tower = buildDetailedBuilding({
    width: 4.2,
    depth: 4.2,
    stories: 3,
    storyHeight: 3.1,
    wallMat: matWall1,
    plinthMat: matPlinth,
    trimMat: matTrim,
    roofMat: matRoofSlate,
    doorMat: matWood,
    glassMat: matGlassDark,
    warmGlassMat: matGlassWarm,
  });
  tower.position.set(0, 0.14, -8.5);
  group.add(tower);

  // Belfry box on top of tower for the Clock Face (zero window overlap!)
  const belfry = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.6, 3.2), matWall1);
  belfry.position.set(0, 10.6, -8.5);
  belfry.castShadow = true;
  addInkEdges(belfry);
  group.add(belfry);

  const belfryRoof = new THREE.Mesh(new THREE.ConeGeometry(2.55, 1.8, 4), matRoofSlate);
  belfryRoof.rotation.y = Math.PI / 4;
  belfryRoof.position.set(0, 12.8, -8.5);
  addInkEdges(belfryRoof);
  group.add(belfryRoof);

  // Illuminated Clock Face on front of belfry
  const clockTex = createClockFaceTexture('23:47');
  const clockMat = new THREE.MeshBasicMaterial({ map: clockTex });
  const clockFace = new THREE.Mesh(new THREE.CircleGeometry(1.08, 28), clockMat);
  clockFace.position.set(0, 10.6, -6.88);
  group.add(clockFace);

  const clockRim = new THREE.Mesh(new THREE.TorusGeometry(1.10, 0.08, 10, 28), matMetal);
  clockRim.position.set(0, 10.6, -6.88);
  group.add(clockRim);

  // Flanking townhouses
  const leftHouse = buildDetailedBuilding({
    width: 6.2,
    depth: 5.2,
    stories: 2,
    storyHeight: 3.0,
    wallMat: matWall2,
    plinthMat: matPlinth,
    trimMat: matTrim,
    roofMat: matRoofSlate,
    doorMat: matWood,
    glassMat: matGlassDark,
    warmGlassMat: matGlassWarm,
  });
  leftHouse.position.set(-6.8, 0.14, -7.2);
  group.add(leftHouse);

  const rightHouse = buildDetailedBuilding({
    width: 6.0,
    depth: 5.2,
    stories: 2,
    storyHeight: 3.0,
    wallMat: matWall3,
    plinthMat: matPlinth,
    trimMat: matTrim,
    roofMat: matRoofTerra,
    doorMat: matWood,
    glassMat: matGlassDark,
    warmGlassMat: matGlassWarm,
  });
  rightHouse.position.set(6.8, 0.14, -7.2);
  group.add(rightHouse);

  // Streetlamps with warm glow
  const lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });
  [-3.8, 3.8].forEach((lx) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.3, 8), matMetal);
    post.position.set(lx, 0.14 + 1.65, -0.4);
    post.castShadow = true;
    addInkEdges(post);
    group.add(post);

    const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.32), lampGlowMat);
    lantern.position.set(lx, 0.14 + 3.45, -0.4);
    addInkEdges(lantern);
    group.add(lantern);
  });

  const lampLight = new THREE.PointLight(0xffcf7a, 2.4, 14, 1.4);
  lampLight.position.set(0, 4.2, -1.0);
  group.add(lampLight);

  // Stylized trees & grass around tree beds only
  const tree1 = buildStylizedTree({ height: 5.4, barkMat: matBark, leafHex: '#2E4C38', seed: 911 });
  tree1.position.set(-4.8, 0.14, -3.5);
  group.add(tree1);

  const tree2 = buildStylizedTree({ height: 5.8, barkMat: matBark, leafHex: '#35543E', seed: 912 });
  tree2.position.set(4.9, 0.14, -3.6);
  group.add(tree2);

  const grass = buildGrassField({
    count: 90,
    area: { minX: -7, maxX: 7, minZ: -5.2, maxZ: -2.2 },
    excludeFn: (x) => Math.abs(x) < 3.6,
    getGroundY: () => 0.14,
    baseHex: '#2C4A32',
    tipHex: '#466B4A',
    seed: 951,
  });
  group.add(grass);

  return group;
}
