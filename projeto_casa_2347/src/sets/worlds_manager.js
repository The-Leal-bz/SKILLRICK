import * as THREE from 'three';
import { getMaterialLibrary } from '../materials.js';
import { buildTownSquareSet } from './set_01_town_square.js';
import { buildDeadendStreetSet } from './set_02_deadend_street.js';
import { buildHouseLivingRoomSet } from './set_03_house_livingroom.js';
import { buildPhotoGallerySet } from './set_04_photo_gallery.js';
import { buildBedroomNightSet } from './set_05_bedroom_night.js';

export function getGroundY(setId, x, z) {
  if (setId === 'set_town_square') {
    return z < 1.7 ? 0.14 : 0.0;
  }
  if (setId === 'set_deadend_street') {
    return Math.abs(x) > 2.6 ? 0.14 : 0.0;
  }
  return 0.0;
}

function createSkyDomeTexture(topHex, midHex, botHex) {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, topHex);
  g.addColorStop(0.55, midHex);
  g.addColorStop(1.0, botHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 16, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildAllWorlds(scene) {
  const lib = getMaterialLibrary();

  const skyTexDay = createSkyDomeTexture('#5C9BE6', '#A7CEF2', '#E4F0FA');
  const skyTexNight = createSkyDomeTexture('#18233D', '#2A3B59', '#5A6782');
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTexDay, side: THREE.BackSide, fog: false });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(130, 20, 14), skyMat);
  scene.add(skyDome);

  const sets = {
    set_town_square: buildTownSquareSet(lib),
    set_deadend_street: buildDeadendStreetSet(lib),
    set_house_livingroom: buildHouseLivingRoomSet(lib),
    set_photo_gallery: buildPhotoGallerySet(lib),
    set_bedroom_night: buildBedroomNightSet(lib),
  };

  for (const g of Object.values(sets)) {
    g.visible = false;
    scene.add(g);
  }

  return {
    sets,
    setActive(setId) {
      for (const [id, g] of Object.entries(sets)) {
        g.visible = id === setId;
      }
    },
    updateLighting(t, setId, isNightOverride, sunLight, hemi, sceneObj) {
      if (setId === 'set_town_square' || (setId === 'set_deadend_street' && isNightOverride)) {
        skyDome.visible = true;
        skyMat.map = skyTexNight;
        skyMat.needsUpdate = true;
        sceneObj.background.setHex(0x22304a);
        sceneObj.fog.color.setHex(0x3a4a66);
        sceneObj.fog.density = 0.015;
        hemi.color.setHex(0x7e96bd);
        hemi.groundColor.setHex(0x3b342c);
        hemi.intensity = 0.78;
        sunLight.color.setHex(0xc4d6f2);
        sunLight.intensity = 1.35;
        sunLight.position.set(-8, 14, 8);
      } else if (setId === 'set_deadend_street') {
        skyDome.visible = true;
        skyMat.map = skyTexDay;
        skyMat.needsUpdate = true;
        sceneObj.background.setHex(0xc6dcf2);
        sceneObj.fog.color.setHex(0xc6dcf2);
        sceneObj.fog.density = 0.010;
        hemi.color.setHex(0xcbe3ff);
        hemi.groundColor.setHex(0x756854);
        hemi.intensity = 0.92;
        sunLight.color.setHex(0xfff4de);
        sunLight.intensity = 1.95;
        sunLight.position.set(10, 16, 10);
      } else if (setId === 'set_bedroom_night') {
        skyDome.visible = false;
        sceneObj.background.setHex(0x141b29);
        sceneObj.fog.color.setHex(0x1b2436);
        sceneObj.fog.density = 0.012;
        hemi.color.setHex(0x6d84ad);
        hemi.groundColor.setHex(0x2a2624);
        hemi.intensity = 0.65;
        sunLight.color.setHex(0x9ec0f0);
        sunLight.intensity = 1.05;
        sunLight.position.set(-4, 7, 5);
      } else {
        // Interiors: livingroom & photo_gallery
        skyDome.visible = false;
        sceneObj.background.setHex(0x2b3845);
        sceneObj.fog.color.setHex(0x2b3845);
        sceneObj.fog.density = 0.009;
        hemi.color.setHex(0xbfd4e8);
        hemi.groundColor.setHex(0x3d454f);
        hemi.intensity = 0.80;
        sunLight.color.setHex(0xffe6ba);
        sunLight.intensity = 1.65;
        sunLight.position.set(5, 8, 6);
      }
    },
  };
}
