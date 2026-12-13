import * as THREE from 'three';
import { addInkEdges } from '../materials.js';
import { buildRoomShell } from '../builders/architecture.js';

function drawTVScreen(ctx, w, h, t, mode) {
  ctx.fillStyle = '#091116';
  ctx.fillRect(0, 0, w, h);

  if (mode === 'cctv') {
    // 2x2 Security Camera Grid showing sleeping townspeople!
    const halfW = w * 0.5;
    const halfH = h * 0.5;
    const cams = [
      { label: 'CAM 01 - QUARTO A', color: '#1B3A35', figColor: '#D6E8DF' },
      { label: 'CAM 02 - QUARTO B', color: '#173330', figColor: '#CEE2D8' },
      { label: 'CAM 03 - SALA SUL', color: '#1A3632', figColor: '#D0E5DB' },
      { label: 'CAM 04 - RUA 04', color: '#142C29', figColor: '#C5DDD1' },
    ];

    cams.forEach((cam, idx) => {
      const ox = (idx % 2) * halfW;
      const oy = Math.floor(idx / 2) * halfH;
      ctx.fillStyle = cam.color;
      ctx.fillRect(ox + 4, oy + 4, halfW - 8, halfH - 8);

      // Bed & sleeping person silhouette in night-vision green/cyan
      ctx.fillStyle = '#0D1E1B';
      ctx.fillRect(ox + 26, oy + halfH - 58, halfW - 52, 34);
      ctx.fillStyle = cam.figColor;
      // Sleeping head on pillow
      ctx.beginPath();
      ctx.arc(ox + 58, oy + halfH - 64, 17, 0, Math.PI * 2);
      ctx.fill();
      // Blanket body breathing gently
      const breath = Math.sin(t * 2.1 + idx * 1.4) * 2.5;
      ctx.beginPath();
      ctx.roundRect(ox + 72, oy + halfH - 72 + breath * 0.4, halfW - 110, 26, 12);
      ctx.fill();

      // Label + blinking REC dot
      ctx.fillStyle = '#7FFFD4';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(cam.label, ox + 12, oy + 22);

      if (Math.floor(t * 2) % 2 === 0) {
        ctx.fillStyle = '#FF4242';
        ctx.beginPath();
        ctx.arc(ox + halfW - 20, oy + 18, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Grid divider
    ctx.strokeStyle = '#04080A';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(halfW, 0);
    ctx.lineTo(halfW, h);
    ctx.moveTo(0, halfH);
    ctx.lineTo(w, halfH);
    ctx.stroke();
  } else if (mode === 'voice') {
    // Eerie pulsing voice waveform & watching eye
    ctx.fillStyle = '#0E0A14';
    ctx.fillRect(0, 0, w, h);

    // Subtle scanlines
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for (let y = 0; y < h; y += 6) {
      ctx.fillRect(0, y, w, 2);
    }

    // Center pulsing audio waveform
    const bars = 26;
    const bw = (w - 60) / bars;
    for (let i = 0; i < bars; i++) {
      const amp =
        0.22 +
        0.65 *
          Math.abs(Math.sin(t * 9.5 + i * 0.55) * Math.cos(t * 4.2 - i * 0.3)) *
          (1 - Math.abs(i - bars * 0.5) / (bars * 0.6));
      const bh = amp * (h * 0.55);
      ctx.fillStyle = i % 2 === 0 ? '#FF4B4B' : '#7AE7FF';
      ctx.fillRect(30 + i * bw, h * 0.5 - bh * 0.5, bw - 4, bh);
    }

    ctx.fillStyle = '#FF5252';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('23:47 // OBSERVANDO', w * 0.5, 32);
    ctx.textAlign = 'left';
  }

  // CRT scanline overlay
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let y = 0; y < h; y += 4) {
    ctx.fillRect(0, y, w, 1.5);
  }
}

export function buildHouseLivingRoomSet(lib) {
  const group = new THREE.Group();
  group.name = 'set_house_livingroom';

  const matFloor = lib.woodPlanks('#6D4B30', [4, 4], 303);
  const matWall = lib.plaster('#9E9587', [3, 2], 110);
  const matTrim = lib.woodPlanks('#4A3321', [2, 1], 308);
  const matGlass = lib.windowGlass({ warmLit: false, seed: 805 });
  const matWoodDark = lib.woodPlanks('#4A3222', [2, 2], 309);
  const matFabric = lib.plaster('#5B4A4A', [2, 2], 111);
  const matPlastic = new THREE.MeshStandardMaterial({ color: 0x202328, roughness: 0.45, metalness: 0.25 });

  const shell = buildRoomShell({
    width: 8.5,
    depth: 7.5,
    height: 3.2,
    floorMat: matFloor,
    wallMat: matWall,
    trimMat: matTrim,
    glassMat: matGlass,
  });
  group.add(shell);

  // Rug in center
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.03, 2.4),
    lib.plaster('#7A3E36', [2, 2], 112)
  );
  rug.position.set(0, 0.015, -0.5);
  rug.receiveShadow = true;
  addInkEdges(rug);
  group.add(rug);

  // Retro CRT TV Stand + TV at (0, 0, -2.5)
  const tvStand = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.68, 0.65), matWoodDark);
  tvStand.position.set(0, 0.34, -2.5);
  tvStand.castShadow = true;
  tvStand.receiveShadow = true;
  addInkEdges(tvStand);
  group.add(tvStand);

  const tvCabinet = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.84, 0.62), matPlastic);
  tvCabinet.position.set(0, 0.68 + 0.42, -2.5);
  tvCabinet.castShadow = true;
  addInkEdges(tvCabinet);
  group.add(tvCabinet);

  // TV Antenna (rabbit ears)
  [-0.22, 0.22].forEach((ax, i) => {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.55, 6), matPlastic);
    ant.position.set(ax, 1.72, -2.5);
    ant.rotation.z = i === 0 ? 0.38 : -0.38;
    group.add(ant);
  });

  // Animated TV Screen CanvasTexture
  const tvCanvas = document.createElement('canvas');
  tvCanvas.width = 512;
  tvCanvas.height = 384;
  const tvCtx = tvCanvas.getContext('2d');
  const tvTex = new THREE.CanvasTexture(tvCanvas);
  tvTex.colorSpace = THREE.SRGBColorSpace;
  const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.88, 0.64),
    new THREE.MeshBasicMaterial({ map: tvTex })
  );
  tvScreen.position.set(0, 1.11, -2.18);
  group.add(tvScreen);

  // TV Glow Light
  const tvGlow = new THREE.PointLight(0x66e8d4, 2.2, 6.5, 1.5);
  tvGlow.position.set(0, 1.15, -1.6);
  group.add(tvGlow);

  // Armchair on the left
  const chairBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 0.95), matFabric);
  chairBase.position.set(-2.3, 0.225, -1.2);
  chairBase.rotation.y = 0.45;
  chairBase.castShadow = true;
  addInkEdges(chairBase);
  group.add(chairBase);

  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.72, 0.24), matFabric);
  chairBack.position.set(-2.55, 0.65, -1.48);
  chairBack.rotation.y = 0.45;
  chairBack.castShadow = true;
  addInkEdges(chairBack);
  group.add(chairBack);

  // Side table + warm lamp
  const sideTable = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.62, 0.65), matWoodDark);
  sideTable.position.set(2.2, 0.31, -2.2);
  sideTable.castShadow = true;
  addInkEdges(sideTable);
  group.add(sideTable);

  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.28, 0.28, 12),
    new THREE.MeshBasicMaterial({ color: 0xffe4a0 })
  );
  lampShade.position.set(2.2, 0.92, -2.2);
  addInkEdges(lampShade);
  group.add(lampShade);

  const roomWarmLight = new THREE.PointLight(0xffcb78, 1.6, 8, 1.5);
  roomWarmLight.position.set(2.2, 1.1, -2.2);
  group.add(roomWarmLight);

  group.userData.updateTV = (t, mode = 'cctv') => {
    drawTVScreen(tvCtx, tvCanvas.width, tvCanvas.height, t, mode);
    tvTex.needsUpdate = true;
    tvGlow.color.setHex(mode === 'voice' ? 0xff5a5a : 0x66e8d4);
  };

  return group;
}
