// =============================================================================
// PYGRASSREAL SANGTHONG - WALKABLE CHARACTER SYSTEM (เหมือนใน Odyssey)
// Rigged GLTF Loader, SkinnedMesh Materials, AnimationMixer (Idle/Walk/Run/Jump),
// Omni-Keyboard (KeyW/Thai/Arrows) + Touch Controller, Ground Clamping, Follow Cam
// =============================================================================

const charGroup = new THREE.Group();
charGroup.name = 'charGroup';
scene.add(charGroup);

let characterModel = null;
let characterMixer = null;
const charActions = {};
let activeCharAction = null;
const charPos = new THREE.Vector3(0, -1.0, 2.8);
window.charPos = charPos;
window.charGroup = charGroup;
const charVelocity = new THREE.Vector3(0, 0, 0);
let charRotation = Math.PI; // หันหน้ามองไปทางแท่นบูชาหอยสังข์
let isCharGrounded = true;
let jumpCount = 0;
const MAX_JUMPS = 2; // กระโดด / เหาะกลางอากาศได้ 2 ที
let isFollowCam = true;

charGroup.position.copy(charPos);
charGroup.rotation.y = charRotation;

// =============================================================================
// PROCEDURAL ASTRONAUT / SANGTHONG CHARACTER FALLBACK (ปรากฏทันที 0ms)
// การันตีว่าตัวละครจะปรากฏในฉาก 100% เสมอ ไม่หาย ไม่ค้าง แม้ไฟล์ GLTF กำลังดาวน์โหลด
// =============================================================================
const fallbackCharMesh = new THREE.Group();
fallbackCharMesh.name = 'fallbackAvatar';

// 1. หมวกอวกาศสีขาวพร้อมกระจกสะท้อนสีทอง 24K (Golden Conch Visor)
const helmetGeo = new THREE.SphereGeometry(0.24, 16, 16);
const helmetMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.15 });
const helmetMesh = new THREE.Mesh(helmetGeo, helmetMat);
helmetMesh.position.set(0, 1.25, 0);
helmetMesh.castShadow = true;
fallbackCharMesh.add(helmetMesh);

const visorGeo = new THREE.SphereGeometry(0.16, 16, 16, 0, Math.PI);
const visorMat = new THREE.MeshStandardMaterial({ color: 0xffd700, roughness: 0.15, metalness: 0.95 });
const visorMesh = new THREE.Mesh(visorGeo, visorMat);
visorMesh.position.set(0, 1.25, 0.13);
visorMesh.rotation.y = Math.PI / 2;
fallbackCharMesh.add(visorMesh);

// 2. ลำตัวชุดอวกาศ
const torsoGeo = new THREE.BoxGeometry(0.44, 0.52, 0.28);
const suitMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.55, metalness: 0.20 });
const torsoMesh = new THREE.Mesh(torsoGeo, suitMat);
torsoMesh.position.set(0, 0.85, 0);
torsoMesh.castShadow = true;
fallbackCharMesh.add(torsoMesh);

// 3. เป้ยังชีพด้านหลัง (Life Support Backpack)
const packGeo = new THREE.BoxGeometry(0.32, 0.44, 0.16);
const packMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4, metalness: 0.3 });
const packMesh = new THREE.Mesh(packGeo, packMat);
packMesh.position.set(0, 0.88, -0.20);
packMesh.castShadow = true;
fallbackCharMesh.add(packMesh);

// 4. แขนและขา พร้อมตัวแปรสำหรับอนิเมชันแกว่งขณะเดิน
const limbMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.55 });
const fallbackArmL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.45, 8), limbMat);
fallbackArmL.position.set(-0.28, 0.85, 0);
fallbackArmL.castShadow = true;
fallbackCharMesh.add(fallbackArmL);

const fallbackArmR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.45, 8), limbMat);
fallbackArmR.position.set(0.28, 0.85, 0);
fallbackArmR.castShadow = true;
fallbackCharMesh.add(fallbackArmR);

const fallbackLegL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.60, 8), limbMat);
fallbackLegL.position.set(-0.14, 0.30, 0);
fallbackLegL.castShadow = true;
fallbackCharMesh.add(fallbackLegL);

const fallbackLegR = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.60, 8), limbMat);
fallbackLegR.position.set(0.14, 0.30, 0);
fallbackLegR.castShadow = true;
fallbackCharMesh.add(fallbackLegR);

charGroup.add(fallbackCharMesh);

// สถานะการกดปุ่มควบคุม
const keyState = { w: false, a: false, s: false, d: false, shift: false, space: false };

// เอฟเฟกต์ละอองดอกไม้ 5 กลีบ (ดอกชบา / บัวสวรรค์ 3D Flower Particles) และแสงดอกไม้วิ้งๆ (Sparkling Blossom Finale)
const activeJumpParticleBursts = [];
let jumpParticleTexture = null;
let twinkleStarTexture = null;

function getTwinkleStarTexture() {
  if (twinkleStarTexture) return twinkleStarTexture;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d');
  g.translate(32, 32);

  // แสงรัศมีสีทองฟุ้งตรงกลาง
  const glow = g.createRadialGradient(0, 0, 1, 0, 0, 30);
  glow.addColorStop(0, 'rgba(255, 255, 255, 1)');
  glow.addColorStop(0.25, 'rgba(254, 240, 138, 0.85)');
  glow.addColorStop(0.6, 'rgba(251, 191, 36, 0.25)');
  glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  g.fillStyle = glow;
  g.beginPath();
  g.arc(0, 0, 30, 0, Math.PI * 2);
  g.fill();

  // ดาวประกาย 4 แฉกวิ้งๆ
  g.fillStyle = 'rgba(255, 255, 255, 0.98)';
  for (let i = 0; i < 2; i++) {
    g.save();
    g.rotate((i * Math.PI) / 2);
    g.beginPath();
    g.moveTo(0, -28);
    g.quadraticCurveTo(3, -3, 28, 0);
    g.quadraticCurveTo(3, 3, 0, 28);
    g.quadraticCurveTo(-3, 3, -28, 0);
    g.quadraticCurveTo(-3, -3, 0, -28);
    g.fill();
    g.restore();
  }

  twinkleStarTexture = new THREE.CanvasTexture(c);
  return twinkleStarTexture;
}

function getJumpParticleTexture() {
  if (jumpParticleTexture) return jumpParticleTexture;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d');
  g.translate(32, 32);

  // แสงฟุ้งนวลรอบดอกไม้ (Soft Blossom Halo)
  const halo = g.createRadialGradient(0, 0, 4, 0, 0, 31);
  halo.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
  halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
  g.fillStyle = halo;
  g.beginPath();
  g.arc(0, 0, 31, 0, Math.PI * 2);
  g.fill();

  // วาดกลีบดอกไม้ 5 กลีบ (5-Petal Hibiscus / Thai Blossom)
  const petalCount = 5;
  for (let i = 0; i < petalCount; i++) {
    g.save();
    g.rotate((i / petalCount) * Math.PI * 2);
    const pGrad = g.createRadialGradient(0, -14, 2, 0, -14, 13);
    pGrad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
    pGrad.addColorStop(0.75, 'rgba(255, 240, 245, 0.92)');
    pGrad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    g.fillStyle = pGrad;
    g.beginPath();
    g.ellipse(0, -15, 7.8, 12.5, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  // เกสรดอกไม้สีทองอร่ามตรงกลาง
  const centerGrad = g.createRadialGradient(0, 0, 0, 0, 0, 6.5);
  centerGrad.addColorStop(0, 'rgba(255, 245, 157, 1)');
  centerGrad.addColorStop(0.7, 'rgba(255, 215, 0, 0.95)');
  centerGrad.addColorStop(1, 'rgba(255, 215, 0, 0)');
  g.fillStyle = centerGrad;
  g.beginPath();
  g.arc(0, 0, 6.5, 0, Math.PI * 2);
  g.fill();

  jumpParticleTexture = new THREE.CanvasTexture(c);
  window.getFlowerParticleTexture = getJumpParticleTexture;
  return jumpParticleTexture;
}
window.getFlowerParticleTexture = getJumpParticleTexture;

function triggerAirJumpEffect(x, y, z, isSecondJump = true) {
  if (typeof scene === 'undefined' || !scene) return;
  const count = isSecondJump ? 46 : 20;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const vel = new Float32Array(count * 3);
  const phases = new Float32Array(count);

  const cHibiscus = new THREE.Color(0xf43f5e); // แดงชบาเจ้าเงาะ
  const cLotus = new THREE.Color(0xf472b6);    // ชมพูบัวสวรรค์
  const cGold = new THREE.Color(0xfbbf24);     // เหลืองทองคำมงคล
  const cIvory = new THREE.Color(0xfff1f2);    // ขาวนวลกลีบดอกแก้ว

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
    const rad = isSecondJump ? (0.14 + Math.random() * 0.35) : (0.12 + Math.random() * 0.28);
    pos[i * 3] = x + Math.cos(angle) * rad;
    pos[i * 3 + 1] = y + 0.1 + Math.random() * 0.18;
    pos[i * 3 + 2] = z + Math.sin(angle) * rad;

    const speedOut = isSecondJump ? (1.3 + Math.random() * 2.0) : (0.85 + Math.random() * 1.2);
    vel[i * 3] = Math.cos(angle) * speedOut;
    vel[i * 3 + 1] = isSecondJump ? (-0.2 + Math.random() * 1.8) : (0.5 + Math.random() * 1.3);
    vel[i * 3 + 2] = Math.sin(angle) * speedOut;
    phases[i] = Math.random() * Math.PI * 2;

    const rCol = Math.random();
    const chosen = rCol < 0.38 ? cHibiscus : (rCol < 0.72 ? cLotus : (rCol < 0.90 ? cGold : cIvory));
    col[i * 3] = chosen.r;
    col[i * 3 + 1] = chosen.g;
    col[i * 3 + 2] = chosen.b;
  }

  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

  const mat = new THREE.PointsMaterial({
    size: isSecondJump ? 0.42 : 0.32,
    map: getJumpParticleTexture(),
    vertexColors: true,
    transparent: true,
    opacity: 0.96,
    alphaTest: 0.05,
    depthWrite: false,
    blending: THREE.NormalBlending
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);

  activeJumpParticleBursts.push({
    points,
    geo,
    mat,
    vel,
    phases,
    count,
    life: 0,
    maxLife: isSecondJump ? 0.95 : 0.65,
    gravityScale: 1.0,
    twinkle: false
  });
}

/**
 * เอฟเฟคแสงดอกไม้วิ้งๆ ตอนเต้นเสร็จ / จบการเสก (Victory Finale)
 * ผสมทั้งกลีบดอกไม้ 5 กลีบลอยวนขึ้นฟ้า และประกายแสงดาวสีทองระยิบระยับ (Additive Twinkle)
 */
function triggerSparklingFlowerFinale(x, y, z, isGrandFinale = true) {
  if (typeof scene === 'undefined' || !scene) return;

  // 1. ชั้นละอองดอกไม้ 5 กลีบลอยวนขึ้นฟ้า (Golden & Hibiscus Blossoms)
  const flowerCount = isGrandFinale ? 42 : 16;
  const fGeo = new THREE.BufferGeometry();
  const fPos = new Float32Array(flowerCount * 3);
  const fCol = new Float32Array(flowerCount * 3);
  const fVel = new Float32Array(flowerCount * 3);
  const fPhases = new Float32Array(flowerCount);

  const cGold = new THREE.Color(0xffd700);
  const cLightGold = new THREE.Color(0xfef08a);
  const cHibiscus = new THREE.Color(0xf43f5e);
  const cLotus = new THREE.Color(0xf472b6);

  for (let i = 0; i < flowerCount; i++) {
    const angle = (i / flowerCount) * Math.PI * 2 + Math.random() * 0.4;
    const rad = isGrandFinale ? (0.25 + Math.random() * 0.65) : (0.2 + Math.random() * 0.45);
    fPos[i * 3] = x + Math.cos(angle) * rad;
    fPos[i * 3 + 1] = y + 0.1 + Math.random() * 0.95;
    fPos[i * 3 + 2] = z + Math.sin(angle) * rad;

    const speedOut = isGrandFinale ? (0.65 + Math.random() * 1.15) : (0.4 + Math.random() * 0.7);
    fVel[i * 3] = Math.cos(angle) * speedOut;
    fVel[i * 3 + 1] = isGrandFinale ? (1.1 + Math.random() * 1.65) : (0.7 + Math.random() * 1.1);
    fVel[i * 3 + 2] = Math.sin(angle) * speedOut;
    fPhases[i] = Math.random() * Math.PI * 2;

    const r = Math.random();
    const chosen = r < 0.42 ? cGold : (r < 0.70 ? cLightGold : (r < 0.86 ? cHibiscus : cLotus));
    fCol[i * 3] = chosen.r;
    fCol[i * 3 + 1] = chosen.g;
    fCol[i * 3 + 2] = chosen.b;
  }

  fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
  fGeo.setAttribute('color', new THREE.BufferAttribute(fCol, 3));

  const fMat = new THREE.PointsMaterial({
    size: isGrandFinale ? 0.38 : 0.28,
    map: getJumpParticleTexture(),
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    alphaTest: 0.05,
    depthWrite: false,
    blending: THREE.NormalBlending
  });

  const fPoints = new THREE.Points(fGeo, fMat);
  scene.add(fPoints);
  activeJumpParticleBursts.push({
    points: fPoints,
    geo: fGeo,
    mat: fMat,
    vel: fVel,
    phases: fPhases,
    count: flowerCount,
    life: 0,
    maxLife: isGrandFinale ? 1.85 : 1.35,
    gravityScale: 0.22,
    swirlSpeed: 2.2,
    twinkle: false
  });

  // 2. ชั้นประกายแสงดาววิ้งๆ สีทองอร่าม (Additive Twinkle Stars)
  const starCount = isGrandFinale ? 52 : 22;
  const sGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(starCount * 3);
  const sCol = new Float32Array(starCount * 3);
  const sVel = new Float32Array(starCount * 3);
  const sPhases = new Float32Array(starCount);

  const cPureWhite = new THREE.Color(0xffffff);
  const cAmber = new THREE.Color(0xfbbf24);

  for (let i = 0; i < starCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const rad = isGrandFinale ? (0.18 + Math.random() * 0.85) : (0.15 + Math.random() * 0.65);
    sPos[i * 3] = x + Math.cos(angle) * rad;
    sPos[i * 3 + 1] = y + 0.05 + Math.random() * 1.25;
    sPos[i * 3 + 2] = z + Math.sin(angle) * rad;

    const speedOut = isGrandFinale ? (0.45 + Math.random() * 0.95) : (0.25 + Math.random() * 0.6);
    sVel[i * 3] = Math.cos(angle) * speedOut;
    sVel[i * 3 + 1] = isGrandFinale ? (0.85 + Math.random() * 1.4) : (0.55 + Math.random() * 0.95);
    sVel[i * 3 + 2] = Math.sin(angle) * speedOut;
    sPhases[i] = Math.random() * Math.PI * 2;

    const r = Math.random();
    const chosen = r < 0.45 ? cLightGold : (r < 0.80 ? cAmber : cPureWhite);
    sCol[i * 3] = chosen.r;
    sCol[i * 3 + 1] = chosen.g;
    sCol[i * 3 + 2] = chosen.b;
  }

  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  sGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));

  const sMat = new THREE.PointsMaterial({
    size: isGrandFinale ? 0.32 : 0.24,
    map: getTwinkleStarTexture(),
    vertexColors: true,
    transparent: true,
    opacity: 1.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const sPoints = new THREE.Points(sGeo, sMat);
  scene.add(sPoints);
  activeJumpParticleBursts.push({
    points: sPoints,
    geo: sGeo,
    mat: sMat,
    vel: sVel,
    phases: sPhases,
    count: starCount,
    life: 0,
    maxLife: isGrandFinale ? 1.95 : 1.45,
    gravityScale: 0.08,
    swirlSpeed: 2.8,
    twinkle: true,
    baseSize: isGrandFinale ? 0.32 : 0.24
  });
}
window.triggerSparklingFlowerFinale = triggerSparklingFlowerFinale;

function updateJumpParticles(delta) {
  for (let b = activeJumpParticleBursts.length - 1; b >= 0; b--) {
    const burst = activeJumpParticleBursts[b];
    burst.life += delta;
    const t = burst.life / burst.maxLife;
    if (t >= 1.0) {
      scene.remove(burst.points);
      burst.geo.dispose();
      burst.mat.dispose();
      activeJumpParticleBursts.splice(b, 1);
      continue;
    }

    const arr = burst.geo.attributes.position.array;
    const vel = burst.vel;
    const phases = burst.phases;
    const gScale = burst.gravityScale !== undefined ? burst.gravityScale : 1.0;
    const swirl = burst.swirlSpeed || 0;
    for (let i = 0; i < burst.count; i++) {
      const idx = i * 3;
      const sway = Math.sin(burst.life * 6.5 + phases[i]) * 0.45 * delta;
      const swirlX = swirl > 0 ? Math.cos(burst.life * swirl + phases[i]) * 0.25 * delta : 0;
      const swirlZ = swirl > 0 ? Math.sin(burst.life * swirl + phases[i]) * 0.25 * delta : 0;
      arr[idx] += vel[idx] * delta + sway + swirlX;
      arr[idx + 1] += vel[idx + 1] * delta;
      arr[idx + 2] += vel[idx + 2] * delta - sway + swirlZ;
      vel[idx] *= 0.96;
      vel[idx + 1] -= 1.35 * gScale * delta;
      vel[idx + 2] *= 0.96;
    }
    burst.geo.attributes.position.needsUpdate = true;

    const fadeAlpha = t < 0.7 ? 0.96 : Math.max(0, (1.0 - t) / 0.3) * 0.96;
    if (burst.twinkle) {
      // เอฟเฟคกระพริบวิ้งๆ เป็นจังหวะ
      const pulse = 0.62 + 0.38 * Math.sin(burst.life * 18.0);
      burst.mat.opacity = fadeAlpha * pulse;
      if (burst.baseSize) {
        burst.mat.size = burst.baseSize * (0.85 + 0.35 * Math.sin(burst.life * 14.0));
      }
    } else {
      burst.mat.opacity = fadeAlpha;
    }
  }
}

// =============================================================================
// DUAL AVATAR RITUAL CONJURING SYSTEM
// 1. ร่างต้นฉบับ: พระสังข์ทอง (Prince Sang) - character.glb
// 2. ร่างร่ายมนต์เสก 3D: เจ้าเงาะร่ายมนต์ (Hibiscus Dancer Boy) - character_dancer.glb
// =============================================================================
let dancerModel = null;
let dancerMixer = null;
let dancerAction = null;
let isConjuringRitual = false;

let idleDanceTimer = 0;
const IDLE_DANCE_THRESHOLD = 8.0; // ไม่ได้เดินนาน 8 วินาที จะเริ่มเต้น Thriller Part 3 อัตโนมัติ
let isVictoryActive = false;
let victoryTimer = 0;

function startConjuringRitual() {
  if (isConjuringRitual) return;
  isConjuringRitual = true;
  idleDanceTimer = 0;
  isVictoryActive = false;

  // เอฟเฟกต์แสงมนตราสีทองกระจายรอบตัว (Transformation Flash)
  triggerAirJumpEffect(charPos.x, charPos.y + 0.45, charPos.z, true);

  if (characterModel) characterModel.visible = false;
  if (dancerModel) {
    dancerModel.visible = true;
    if (dancerAction) {
      dancerAction.reset().fadeIn(0.2).play();
    }
  }
  if (typeof showCharFloatingBubble === 'function') {
    showCharFloatingBubble('🔮 Chanting Jindamani Mantra... Conjuring 3DGS! ✨');
  }
}
window.startConjuringRitual = startConjuringRitual;

function finishConjuringRitual() {
  if (!isConjuringRitual && (!dancerModel || !dancerModel.visible)) {
    // ถ้าไม่ได้อยู่ในโหมดสลับร่าง ให้แสดงท่าดีใจฉลองทันที
    triggerCharacterVictory(3.5);
    return;
  }
  isConjuringRitual = false;

  // เอฟเฟกต์ "เงาะถอดรูป" สลับร่างกลับเป็นพระสังข์ทองต้นฉบับ
  triggerAirJumpEffect(charPos.x, charPos.y + 0.45, charPos.z, true);

  if (dancerModel) {
    dancerModel.visible = false;
    if (dancerAction) dancerAction.fadeOut(0.2);
  }
  if (characterModel) {
    characterModel.visible = true; // กลับสู่ร่างต้นฉบับ พระสังข์ทอง!
  }

  // พระสังข์ทองชูมือแสดงท่าดีใจฉลองชัยชนะ (Victory Idle) หลังเสกเสร็จทันที!
  triggerCharacterVictory(3.5);
  if (typeof showCharFloatingBubble === 'function') {
    showCharFloatingBubble('✨ Golden Reveal! 3DGS Conjured Successfully! Hooray! 🐚');
  }
}
window.finishConjuringRitual = finishConjuringRitual;
window.isConjuringRitualActive = function () { return isConjuringRitual; };

function triggerCharacterVictory(duration = 3.5) {
  if (!charActions.victory) return;
  isVictoryActive = true;
  victoryTimer = duration;
  idleDanceTimer = 0;
  playCharacterAction('victory', 0.2);
  // ปล่อยเอฟเฟคแสงดอกไม้วิ้งๆ ตอนเต้นร่ายมนต์เสกเสร็จ / จบท่าดีใจ
  triggerSparklingFlowerFinale(charPos.x, charPos.y + 0.35, charPos.z, true);
  if (typeof showCharFloatingBubble === 'function') {
    showCharFloatingBubble('✨ 3DGS Conjuring Complete! Victory! ✨');
  }
}
window.triggerCharacterVictory = triggerCharacterVictory;

// วาปกลับไปที่แท่นบูชาหอยสังข์ทองตรงกลาง พร้อมเอฟเฟคแสงดอกไม้วิ้งๆ ทั้งจุดต้นทางและปลายทาง
function warpToSacredConch() {
  if (typeof triggerSparklingFlowerFinale === 'function') {
    triggerSparklingFlowerFinale(charPos.x, charPos.y + 0.35, charPos.z, true);
  }

  charPos.set(0, -1.0, 3.2);
  charVelocity.set(0, 0, 0);
  isCharGrounded = true;
  jumpCount = 0;
  idleDanceTimer = 0;
  isVictoryActive = false;
  charRotation = Math.PI;
  charGroup.position.copy(charPos);
  charGroup.rotation.y = charRotation;
  playCharacterAction('idle', 0.15);

  if (typeof camera !== 'undefined' && typeof controls !== 'undefined' && controls) {
    camera.position.set(0, 0.85, 7.6);
    controls.target.set(0, 0.05, 0.8);
    controls.update();
  }

  if (typeof triggerSparklingFlowerFinale === 'function') {
    triggerSparklingFlowerFinale(charPos.x, charPos.y + 0.4, charPos.z, true);
    triggerSparklingFlowerFinale(0, -0.45, 0, false);
  }
  if (typeof playBirdChirp === 'function') {
    playBirdChirp();
  }
  if (typeof showCharFloatingBubble === 'function') {
    showCharFloatingBubble('✨ Warped to the Sacred Golden Conch! 🐚');
  }
}
window.warpToSacredConch = warpToSacredConch;

// On-screen Virtual Key Trigger (เมาส์ / จอสัมผัส)
function setVirtualKey(key, isDown) {
  if (keyState[key] === isDown) return;
  keyState[key] = isDown;

  const el = document.getElementById('key-' + key);
  if (el) el.classList.toggle('pressed', isDown);

  if (key === 'space' && isDown) {
    // ท่าตีลังกา (Flip): เมื่อกด Shift + Spacebar
    const isSprintFlip = keyState.shift && charActions.flip;
    if (isCharGrounded) {
      jumpCount = 1;
      isCharGrounded = false;
      if (isSprintFlip) {
        charVelocity.y = 5.2;
        playCharacterAction('flip', 0.08);
        triggerAirJumpEffect(charPos.x, charPos.y, charPos.z, true);
      } else {
        charVelocity.y = 4.8;
        playCharacterAction('jumping', 0.1);
        triggerAirJumpEffect(charPos.x, charPos.y, charPos.z, false);
      }
    } else if (jumpCount < MAX_JUMPS) {
      jumpCount = MAX_JUMPS;
      charVelocity.y = 5.4; // แรงส่งเหาะกลางอากาศครั้งที่ 2
      isCharGrounded = false;
      if (isSprintFlip && charActions.flip) {
        charActions.flip.reset().fadeIn(0.08).play();
        activeCharAction = charActions.flip;
      } else if (charActions.jumping) {
        charActions.jumping.reset().fadeIn(0.08).play();
        activeCharAction = charActions.jumping;
      }
      triggerAirJumpEffect(charPos.x, charPos.y, charPos.z, true);
    }
  }
}

let wasFollowBeforeFocus = false;

// สลับโหมดกล้อง: Follow Cam (เกาะหลังตัวละคร) <-> Orbit 360° (หมุนอิสระรอบตัวละคร)
function toggleCameraMode() {
  isFollowCam = !isFollowCam;
  if (!isFollowCam) {
    wasFollowBeforeFocus = false;
  }
  const btn = document.getElementById('btn-cam-mode');
  const text = document.getElementById('cam-mode-text');
  if (btn && text) {
    btn.classList.toggle('active', isFollowCam);
    text.innerText = isFollowCam ? 'Follow' : 'Orbit';
  }
  if (typeof controls !== 'undefined' && controls) {
    controls.target.set(charPos.x, charPos.y + 0.9, charPos.z);
  }
}

// โฟกัสกล้องไปที่โมเดลที่คลิกเลือกในคลัง 3D Bag ทันที (สลับเข้าโหมด Orbit เพื่อไม่ให้กล้องเด้งกลับตัวละคร)
window.focusCameraOnPosition = function (x, y, z) {
  if (isFollowCam) {
    toggleCameraMode();
    wasFollowBeforeFocus = true;
  }
  if (typeof controls !== 'undefined' && controls && typeof camera !== 'undefined' && camera) {
    const ty = y + 0.85;
    const offset = camera.position.clone().sub(controls.target);
    const len = offset.length();
    if (len < 3.5 || len > 9.0) {
      offset.set(0, 2.2, 5.2);
    }
    controls.target.set(x, ty, z);
    camera.position.set(x + offset.x, Math.max(y + 1.2, ty + offset.y), z + offset.z);
    controls.update();
  }
};

// คืนกล้องกลับสู่โหมด Follow ที่ตัวละคร เมื่อยกเลิกการเลือกหรือปิดหน้าต่าง Bag
window.returnCameraToCharacterFollow = function () {
  if (!wasFollowBeforeFocus || isFollowCam) return;
  wasFollowBeforeFocus = false;
  toggleCameraMode();
  if (typeof controls !== 'undefined' && controls && typeof camera !== 'undefined' && camera && typeof charPos !== 'undefined') {
    const ty = charPos.y + 0.9;
    const offset = camera.position.clone().sub(controls.target);
    const len = offset.length();
    if (len < 3.0 || len > 9.0) {
      offset.set(0, 2.2, 5.2);
    }
    controls.target.set(charPos.x, ty, charPos.z);
    camera.position.set(charPos.x + offset.x, Math.max(charPos.y + 1.0, ty + offset.y), charPos.z + offset.z);
    controls.update();
  }
};

// Keyboard Input Event Listeners (รองรับทั้ง KeyW, W เล็ก/ใหญ่, ภาษาไทย ไ/ฟ/ห/ก, ลูกศร)
function handleKeyEvent(e, isDown) {
  if (!window.is3DActive) return;
  if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;

  const code = e.code;
  const k = (e.key || '').toLowerCase();

  // W / เหาะเดินหน้า / ลูกศรขึ้น (รองรับคีย์บอร์ดไทยตัว 'ไ')
  if (code === 'KeyW' || k === 'w' || k === 'ไ' || code === 'ArrowUp') {
    setVirtualKey('w', isDown);
  }
  // A / เลี้ยวซ้าย / ลูกศรซ้าย (รองรับคีย์บอร์ดไทยตัว 'ฟ')
  if (code === 'KeyA' || k === 'a' || k === 'ฟ' || code === 'ArrowLeft') {
    setVirtualKey('a', isDown);
  }
  // S / ถอยหลัง / ลูกศรลง (รองรับคีย์บอร์ดไทยตัว 'ห')
  if (code === 'KeyS' || k === 's' || k === 'ห' || code === 'ArrowDown') {
    setVirtualKey('s', isDown);
  }
  // D / เลี้ยวขวา / ลูกศรขวา (รองรับคีย์บอร์ดไทยตัว 'ก')
  if (code === 'KeyD' || k === 'd' || k === 'ก' || code === 'ArrowRight') {
    setVirtualKey('d', isDown);
  }
  // H / วาปกลับไปที่จุดตำแหน่งหอยสังข์ทองคำ (รองรับคีย์บอร์ดไทยตัว '้')
  if (code === 'KeyH' || k === 'h' || k === '้') {
    if (isDown) warpToSacredConch();
  }
  // C / สลับมุมกล้อง Follow Cam <-> Orbit 360° (รองรับคีย์บอร์ดไทยตัว 'แ')
  if (code === 'KeyC' || k === 'c' || k === 'แ') {
    if (isDown) toggleCameraMode();
  }
  // T / ท่าเต้น Thriller Dance (รองรับคีย์บอร์ดไทยตัว 'ะ')
  if (code === 'KeyT' || k === 't' || k === 'ะ') {
    if (isDown && charActions.dance) {
      if (activeCharAction === charActions.dance) playCharacterAction('idle', 0.2);
      else playCharacterAction('dance', 0.2);
    }
  }
  // V / ท่าดีใจ Victory Idle (รองรับคีย์บอร์ดไทยตัว 'อ')
  if (code === 'KeyV' || k === 'v' || k === 'อ') {
    if (isDown && charActions.victory) {
      if (activeCharAction === charActions.victory) playCharacterAction('idle', 0.2);
      else playCharacterAction('victory', 0.2);
    }
  }
  // F / ท่าตีลังกา Running Forward Flip (รองรับคีย์บอร์ดไทยตัว 'ด')
  if (code === 'KeyF' || k === 'f' || k === 'ด') {
    if (isDown && charActions.flip) {
      charActions.flip.reset().play();
      activeCharAction = charActions.flip;
    }
  }
  // Shift / วิ่งสปีด
  if (code === 'ShiftLeft' || code === 'ShiftRight' || k === 'shift') {
    setVirtualKey('shift', isDown);
  }
  // Spacebar / กระโดด
  if (code === 'Space' || k === ' ') {
    if (isDown) e.preventDefault();
    setVirtualKey('space', isDown);
  }
}

window.addEventListener('keydown', (e) => handleKeyEvent(e, true));
window.addEventListener('keyup', (e) => handleKeyEvent(e, false));

// เมื่อคลิกที่หน้าจอ 3D ให้ปลด Focus จาก Textarea ป้อน Prompt เพื่อให้กด WASD เดินได้ทันที
if (renderer && renderer.domElement) {
  renderer.domElement.addEventListener('pointerdown', () => {
    if (document.activeElement && (document.activeElement.tagName === 'TEXTAREA' || document.activeElement.tagName === 'INPUT')) {
      document.activeElement.blur();
    }
  });
}

// ฟังก์ชันสลับแอนิเมชันอย่างราบรื่น (Cross-fade Action)
function playCharacterAction(name, duration = 0.15) {
  const key = name.toLowerCase();
  const target = charActions[key];
  if (!target || activeCharAction === target) return;
  if (activeCharAction) {
    activeCharAction.fadeOut(duration);
  }
  target.reset().fadeIn(duration);
  if (key === 'running') target.setEffectiveTimeScale(1.35);
  else if (key === 'walking') target.setEffectiveTimeScale(1.25);
  else target.setEffectiveTimeScale(1.0);
  target.play();
  activeCharAction = target;
}

// โหลดโมเดลตัวละคร 3D (Rigged Astronaut จาก Odyssey)
if (typeof THREE.GLTFLoader !== 'undefined') {
  const gltfLoader = new THREE.GLTFLoader();
  if (typeof THREE.DRACOLoader !== 'undefined') {
    const dracoLoader = new THREE.DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.4.3/');
    gltfLoader.setDRACOLoader(dracoLoader);
  }
  gltfLoader.load('assets/models/character.glb?v=20261128_super_light', (gltf) => {
    characterModel = gltf.scene;

    // ตั้งค่า SkinnedMesh: เปิด skinning = true เพื่อให้กระดูกขยับร่างจริง ไม่ค้าง T-pose
    characterModel.traverse((child) => {
      if (child.isMesh) {
        if (child.isSkinnedMesh) {
          child.frustumCulled = false;
        }
        child.castShadow = true;
        child.receiveShadow = true;

        if (child.material) {
          // ถ้าโมเดลมี Texture ติดมา (เช่น ตัวละครพระสังข์ทอง) ให้รักษา Texture เดิมไว้ 100%
          child.material.skinning = true;
          if (child.material.map) {
            child.material.map.encoding = THREE.sRGBEncoding;
            child.material.roughness = 0.65;
            child.material.metalness = 0.10;
          }
          child.material.needsUpdate = true;
        }
      }
    });

    // รักษาการหมุนปกติของกระดูก GLTF
    characterModel.rotation.set(0, 0, 0);

    // ผูกระบบ AnimationMixer
    characterMixer = new THREE.AnimationMixer(characterModel);
    gltf.animations.forEach((clip) => {
      charActions[clip.name.toLowerCase()] = characterMixer.clipAction(clip);
    });

    charActions.idle = charActions.idle || Object.values(charActions)[0];
    charActions.walking = charActions.walking || charActions.run || charActions.idle;
    charActions.running = charActions.running || charActions.walking;
    charActions.jumping = charActions.jumping || charActions.jump || charActions.idle;

    if (charActions.jumping && charActions.jumping !== charActions.idle) {
      charActions.jumping.setLoop(THREE.LoopOnce, 1);
      charActions.jumping.clampWhenFinished = true;
    }
    if (charActions.flip) {
      charActions.flip.setLoop(THREE.LoopOnce, 1);
      charActions.flip.clampWhenFinished = true;
    }

    // เมื่อเต้น Thriller Part 3 เสร็จ 1 รอบ ให้ปล่อยเอฟเฟคแสงดอกไม้วิ้งๆ ตอนเต้นเสร็จพอดี (ไม่ใช่ระหว่างเต้น)
    characterMixer.addEventListener('loop', (e) => {
      if (e.action === charActions.dance) {
        triggerSparklingFlowerFinale(charPos.x, charPos.y + 0.35, charPos.z, true);
      }
    });

    // เริ่มเล่นแอนิเมชัน Idle ทันที (ขยับหายใจ ทรงตัว ยืน 2 ขา สง่างาม)
    playCharacterAction('idle', 0);
    characterMixer.update(0.01);

    // คำนวณความสูงโมเดลจากตำแหน่งกระดูกหัวถึงเท้า และปรับสเกลมาตรฐาน 1.35 ม.
    const head = characterModel.getObjectByName('mixamorigHead') || characterModel.getObjectByName('mixamorig:Head');
    const footL = characterModel.getObjectByName('mixamorigLeftFoot') || characterModel.getObjectByName('mixamorig:LeftFoot');
    const footR = characterModel.getObjectByName('mixamorigRightFoot') || characterModel.getObjectByName('mixamorig:RightFoot');

    characterModel.scale.set(1, 1, 1);
    characterModel.position.set(0, 0, 0);
    characterModel.updateMatrixWorld(true);

    let scaleFactor = 0.0256;
    let footY = 3.69;

    if (head && (footL || footR)) {
      const pHead = new THREE.Vector3();
      const pFootL = new THREE.Vector3();
      const pFootR = new THREE.Vector3();
      head.getWorldPosition(pHead);
      if (footL) footL.getWorldPosition(pFootL);
      if (footR) footR.getWorldPosition(pFootR);
      footY = footL && footR ? Math.min(pFootL.y, pFootR.y) : (footL ? pFootL.y : pFootR.y);
      const measuredHeight = pHead.y - footY;
      if (measuredHeight > 0.1) {
        // ปรับขนาดตัวละครให้เล็กลงและสมส่วนพอดี (สูง 0.88 เมตร สไตล์กุมารพระสังข์ทอง)
        scaleFactor = 0.88 / measuredHeight;
      }
    }

    characterModel.scale.setScalar(scaleFactor);
    characterModel.position.set(0, 0, 0);
    characterModel.updateMatrixWorld(true);

    // คำนวณขอบล่างสุดของพื้นรองเท้า (Exact Boot Sole Bottom) จากโครงสร้างเรขาคณิตจริง
    let safeBottomY = 0;
    try {
      const charBBox = new THREE.Box3().setFromObject(characterModel);
      if (isFinite(charBBox.min.y) && !isNaN(charBBox.min.y)) {
        safeBottomY = charBBox.min.y;
      }
    } catch (e) {
      console.warn('Bounding box computation note:', e);
    }
    // ปรับให้ระนาบใต้พื้นรองเท้าสัมผัสพอดีระดับผิวดิน 0.000 (เท้าติดดินสนิท ไม่จมทะลุดิน)
    characterModel.position.y = -safeBottomY;
    characterModel.updateMatrixWorld(true);

    // เมื่อโมเดล GLTF พร้อมใช้งานอย่างสมบูรณ์ ให้นำ fallback avatar ออกอย่างนุ่มนวล
    if (fallbackCharMesh && fallbackCharMesh.parent) {
      fallbackCharMesh.parent.remove(fallbackCharMesh);
    }

    characterModel.visible = !isConjuringRitual;
    charGroup.add(characterModel);
  }, undefined, (err) => {
    console.warn('Character GLTF load note (using fallback avatar):', err);
  });

  // โหลดโมเดลร่างร่ายมนต์เสก 3DGS: เจ้าเงาะร่ายมนต์ (Hibiscus Dancer Boy)
  gltfLoader.load('assets/models/character_dancer.glb?v=20261128_super_light', (dGltf) => {
    dancerModel = dGltf.scene;
    dancerModel.visible = isConjuringRitual; // แสดงเฉพาะตอนกำลังร่ายมนต์เสก 3DGS

    dancerModel.traverse((child) => {
      if (child.isMesh) {
        if (child.isSkinnedMesh) child.frustumCulled = false;
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material) {
          child.material.skinning = true;
          if (child.material.map) {
            child.material.map.encoding = THREE.sRGBEncoding;
            child.material.roughness = 0.65;
            child.material.metalness = 0.05;
          }
          child.material.needsUpdate = true;
        }
      }
    });

    dancerMixer = new THREE.AnimationMixer(dancerModel);
    if (dGltf.animations && dGltf.animations.length > 0) {
      dancerAction = dancerMixer.clipAction(dGltf.animations[0]);
      dancerAction.setLoop(THREE.LoopRepeat);
      dancerAction.setEffectiveTimeScale(1.0);
    }

    // สเกลความสูงให้เท่ากับพระสังข์ทอง (0.88 เมตร)
    const head = dancerModel.getObjectByName('mixamorigHead') || dancerModel.getObjectByName('mixamorig:Head');
    const footL = dancerModel.getObjectByName('mixamorigLeftFoot') || dancerModel.getObjectByName('mixamorig:LeftFoot');
    const footR = dancerModel.getObjectByName('mixamorigRightFoot') || dancerModel.getObjectByName('mixamorig:RightFoot');

    dancerModel.scale.set(1, 1, 1);
    dancerModel.position.set(0, 0, 0);
    dancerModel.updateMatrixWorld(true);

    let dScale = 0.0256;
    let dFootY = 0;
    if (head && (footL || footR)) {
      const pHead = new THREE.Vector3();
      const pFootL = new THREE.Vector3();
      const pFootR = new THREE.Vector3();
      head.getWorldPosition(pHead);
      if (footL) footL.getWorldPosition(pFootL);
      if (footR) footR.getWorldPosition(pFootR);
      dFootY = footL && footR ? Math.min(pFootL.y, pFootR.y) : (footL ? pFootL.y : pFootR.y);
      const measuredHeight = pHead.y - dFootY;
      if (measuredHeight > 0.1) {
        dScale = 0.88 / measuredHeight;
      }
    }
    dancerModel.scale.setScalar(dScale);
    dancerModel.position.set(0, 0, 0);
    dancerModel.updateMatrixWorld(true);

    let dSafeBottomY = 0;
    try {
      const bbox = new THREE.Box3().setFromObject(dancerModel);
      if (isFinite(bbox.min.y) && !isNaN(bbox.min.y)) dSafeBottomY = bbox.min.y;
    } catch (e) { }
    dancerModel.position.y = -dSafeBottomY;

    charGroup.add(dancerModel);
    console.log('✅ Ritual Dancer Model (เจ้าเงาะร่ายมนต์เสก 3DGS) ready in charGroup!');
  }, undefined, (err) => {
    console.warn('Dancer model load note:', err);
  });
}

// เวกเตอร์ช่วยคำนวณการเคลื่อนที่ตามมุมกล้อง (Camera-Relative Movement)
const camForward = new THREE.Vector3();
const camRight = new THREE.Vector3();
const worldUp = new THREE.Vector3(0, 1, 0);

const followTarget = new THREE.Vector3();
const followStep = new THREE.Vector3();

// =============================================================================
// COLLISION RESOLUTION SYSTEM (ป้องกันการเดินทะลุสิ่งกีดขวาง 3 มิติ และ Wall Sliding)
// รองรับการสไลด์ตามแนวผิวโขดหิน ผนังถ้ำ ลำต้นมะพร้าว และขอบหาดทราย ไม่ติดขัด ไม่กระตุก
// พร้อมรองรับแท่น 3 มิติ (3D Steppable Platforms) เช่น กองไฟ และแท่นหอยสังข์ ให้สามารถก้าวและกระโดดเหยียบได้จริง
// =============================================================================
function worldToShapeLocal(px, pz, col) {
  const sc = col.scale || 1;
  const ry = col.rotY || 0;
  const cosR = Math.cos(ry);
  const sinR = Math.sin(ry);
  const wx = px - col.x;
  const wz = pz - col.z;
  return {
    lx: (wx * cosR - wz * sinR) / sc,
    lz: (wx * sinR + wz * cosR) / sc,
    sc,
    cosR,
    sinR
  };
}

function resolveCharacterCollision(targetX, targetZ, charRadius = 0.45, currentY = (typeof charPos !== 'undefined' ? charPos.y : -1.0)) {
  let px = targetX;
  let pz = targetZ;

  const colliders = window.worldColliders;
  if (colliders && colliders.length > 0) {
    // แก้ไขการชนและให้สไลด์ตามแนวผิววัตถุอย่างนุ่มนวล (Iterative Wall Sliding Resolution แนบสนิท ไม่ทะลุหิน)
    for (let iter = 0; iter < 4; iter++) {
      let collided = false;
      for (let i = 0; i < colliders.length; i++) {
        const col = colliders[i];

        // 1:1 Shape-conforming mesh footprint & height-aware collision (supports jumping onto .py3s surfaces)
        if (col.shapePoints && col.shapePoints.length > 0) {
          const xf = worldToShapeLocal(px, pz, col);
          let lx = xf.lx;
          let lz = xf.lz;
          const localCharR = charRadius / xf.sc;
          const colBaseY = col.baseY !== null ? col.baseY : -1.0;
          const stepTol = col.stepHeight || 0.25;
          let hitShape = false;

          for (let p = 0; p < col.shapePoints.length; p++) {
            const pt = col.shapePoints[p];
            if (col.isPlatform && pt.maxY !== undefined) {
              const cellSurfaceY = colBaseY + pt.maxY * xf.sc;
              if (currentY >= cellSurfaceY - stepTol) {
                continue;
              }
            }
            const pdx = lx - pt.x;
            const pdz = lz - pt.z;
            const pMin = pt.r + localCharR;
            const pDistSq = pdx * pdx + pdz * pdz;
            if (pDistSq < pMin * pMin) {
              hitShape = true;
              collided = true;
              const pDist = Math.sqrt(pDistSq);
              if (pDist > 0.0001) {
                const overlap = pMin - pDist;
                lx += (pdx / pDist) * overlap;
                lz += (pdz / pDist) * overlap;
              } else {
                lx += pMin;
              }
            }
          }
          if (hitShape) {
            px = col.x + (lx * xf.cosR + lz * xf.sinR) * xf.sc;
            pz = col.z + (-lx * xf.sinR + lz * xf.cosR) * xf.sc;
          }
          continue;
        }

        const dx = px - col.x;
        const dz = pz - col.z;
        const minDist = col.r + charRadius;
        const distSq = dx * dx + dz * dz;

        if (distSq < minDist * minDist) {
          // ตรวจสอบว่าวัตถุนี้เป็นแท่นที่สามารถก้าวหรือกระโดดเหยียบได้ (3D Steppable Platform) หรือไม่
          if (col.isPlatform) {
            const surfaceY = typeof col.getHeightAt === 'function'
              ? col.getHeightAt(px, pz)
              : (col.topY !== null ? col.topY : (col.baseY !== null ? col.baseY + 0.5 : 0));

            // ถ้าตัวละครอยู่ในระดับความสูงที่ก้าวขึ้นได้ (Step-up) หรือลอยตัวอยู่เหนือระดับแท่น
            const stepTolerance = col.stepHeight || 0.45;
            if (currentY >= surfaceY - stepTolerance) {
              // อนุญาตให้เดินหรือกระโดดขึ้นไปเหยียบบนแท่นได้ โดยไม่ผลักตัวละครออกในแนวราบ
              continue;
            }
          }

          collided = true;
          const dist = Math.sqrt(distSq);
          if (dist > 0.0001) {
            const overlap = minDist - dist;
            // ผลักตัวละครออกตามแนวเวกเตอร์ตั้งฉากกับผิววัตถุ (Normal Push-out)
            px += (dx / dist) * overlap;
            pz += (dz / dist) * overlap;
          } else {
            // กรณีพิกัดซ้อนทับจุดศูนย์กลางพอดี ให้ผลักออกตามแกน X
            px += minDist;
          }
        }
      }
      if (!collided) break;
    }
  }

  // =============================================================================
  // ตรวจสอบและป้องกันการเดิน/วิ่งทะลุตัวสัตว์ป่า (กวาง และ วัวป่า) อย่างเข้มงวด 100%
  // ผลักตัวละครให้อยู่นอกรัศมีตัวสัตว์ พร้อมให้สไลด์ตามแนวข้างลำตัวได้อย่างนุ่มนวล
  // =============================================================================
  if (window.activeWildAnimals && window.activeWildAnimals.length > 0) {
    for (let a = 0; a < window.activeWildAnimals.length; a++) {
      const animal = window.activeWildAnimals[a];
      if (!animal || !animal.ai) continue;

      const dx = px - animal.position.x;
      const dz = pz - animal.position.z;
      // ระยะปลอดภัย: รัศมีตัวสัตว์ (วัว ~1.05ม., กวาง ~0.75ม.) + รัศมีตัวละคร (0.45ม.) + ระยะเผื่อพิเศษ 0.15ม.
      const safeDist = animal.ai.radius + charRadius + 0.15;
      const distSq = dx * dx + dz * dz;

      if (distSq < safeDist * safeDist) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const overlap = safeDist - dist;
          px += (dx / dist) * overlap;
          pz += (dz / dist) * overlap;
        } else {
          px += safeDist;
        }
      }
    }
  }

  // ป้องกันการเดินทะลุตกขอบหาดทรายลงสู่ทะเลลึก (Island Shoreline Boundary Clamping)
  const islandDist = Math.hypot(px, pz);
  const maxIslandRadius = 72.5; // ขอบหาดทรายขาวปลอดภัย
  if (islandDist > maxIslandRadius) {
    px = (px / islandDist) * maxIslandRadius;
    pz = (pz / islandDist) * maxIslandRadius;
  }

  return { x: px, z: pz };
}

// ตัวแปรและฟังก์ชันจัดการปฏิกิริยาเมื่อเดินหรือกระโดดเหยียบกองไฟ (Campfire Stepping Reaction)
let campfireStandTimer = 0;
let lastCampfireChirpTime = 0;

function handleCampfireStepping(delta) {
  campfireStandTimer += delta;

  // ปล่อยสะเก็ดไฟเบาๆ ที่เท้าเป็นระยะขณะเหยียบกองไฟ
  if (Math.random() < 0.2) {
    if (typeof window.triggerCampfireSparks === 'function') {
      window.triggerCampfireSparks(charPos.x, charPos.y, charPos.z);
    }
  }

  // ถ้ายืนเหยียบกองไฟนานเกิน 1.4 วินาที (ไฟเริ่มลวกเท้า)
  if (campfireStandTimer > 1.4 && performance.now() - lastCampfireChirpTime > 6500) {
    lastCampfireChirpTime = performance.now();
    if (typeof playBirdChirp === 'function') playBirdChirp();
    if (typeof showMynaFloatingBubble === 'function') {
      showMynaFloatingBubble('Ouch!! Watch your step near the campfire! 🔥');
    }
    if (typeof appendMynaMessage === 'function') {
      appendMynaMessage('Whoa, hot! Careful near the campfire, Master! Standing on the fire too long might burn your boots! 🔥🐤', 'bot');
    }
    // ตัวละครสะดุ้งกระโดดดีดตัวขึ้นเล็กน้อย (Ouch Hot-Hop Reaction)
    jumpCount = 1;
    charVelocity.y = 3.8;
    isCharGrounded = false;
    playCharacterAction('jumping', 0.1);
  }
}

function resetCampfireStepping() {
  campfireStandTimer = 0;
}

// ฟังก์ชันอัปเดตการเคลื่อนที่ ฟิสิกส์ และกล้องของตัวละคร
function updateCharacterPhysics(delta) {
  if (!charGroup) return;

  // 1. คำนวณทิศทางการเคลื่อนที่ตามมุมกล้อง
  camera.getWorldDirection(camForward);
  camForward.y = 0;
  camForward.normalize();

  camRight.crossVectors(camForward, worldUp).normalize();

  let moveX = 0;
  let moveZ = 0;

  if (keyState.w) {
    moveX += camForward.x;
    moveZ += camForward.z;
  }
  if (keyState.s) {
    moveX -= camForward.x;
    moveZ -= camForward.z;
  }
  if (keyState.a) {
    moveX -= camRight.x;
    moveZ -= camRight.z;
  }
  if (keyState.d) {
    moveX += camRight.x;
    moveZ += camRight.z;
  }

  const inputLen = Math.sqrt(moveX * moveX + moveZ * moveZ);
  const isMoving = inputLen > 0.01;

  if (isMoving) {
    moveX /= inputLen;
    moveZ /= inputLen;

    const moveSpeed = keyState.shift ? 9.6 : 4.8;
    const proposedX = charPos.x + moveX * moveSpeed * delta;
    const proposedZ = charPos.z + moveZ * moveSpeed * delta;

    // คำนวณการชนสิ่งกีดขวาง 3 มิติ และป้องกันการเดินทะลุ 100% พร้อมระบบ Wall Sliding & 3D Platform Stepping
    const resolved = resolveCharacterCollision(proposedX, proposedZ, 0.45, charPos.y);
    charPos.x = resolved.x;
    charPos.z = resolved.z;

    // หมุนตัวละครหันหน้าไปทางทิศที่กำลังก้าวเดิน
    charRotation = Math.atan2(moveX, moveZ);
    charGroup.rotation.y = THREE.MathUtils.lerp(charGroup.rotation.y, charRotation, 0.2);
  } else {
    // ป้องกันการถูกดันหรือการกระตุกทะลุแม้ในขณะยืนเฉยๆ
    const resolved = resolveCharacterCollision(charPos.x, charPos.z, 0.45, charPos.y);
    charPos.x = resolved.x;
    charPos.z = resolved.z;
  }

  // ส่งแรงพุ่งม้วนตัวไปข้างหน้าขณะตีลังกากลางอากาศ (Forward Flip Momentum)
  if (!isCharGrounded && activeCharAction === charActions.flip) {
    const flipThrust = (keyState.shift ? 7.2 : 5.0) * delta;
    const fwdX = Math.sin(charRotation);
    const fwdZ = Math.cos(charRotation);
    charPos.x += fwdX * flipThrust;
    charPos.z += fwdZ * flipThrust;
  }

  // 2. ฟิสิกส์แรงโน้มถ่วงและการเกาะพื้นโลก + แท่น 3 มิติ (Terrain & Platform Clamping)
  let effectiveGroundY = getTerrainHeight(charPos.x, charPos.z);
  let activePlatform = null;

  const colliders = window.worldColliders;
  if (colliders && colliders.length > 0) {
    for (let i = 0; i < colliders.length; i++) {
      const col = colliders[i];
      if (!col.isPlatform) continue;

      if (col.shapePoints && col.shapePoints.length > 0) {
        const xf = worldToShapeLocal(charPos.x, charPos.z, col);
        const colBaseY = col.baseY !== null ? col.baseY : -1.0;
        const stepTol = col.stepHeight || 0.35;
        const reachPad = 0.22 / xf.sc;

        for (let p = 0; p < col.shapePoints.length; p++) {
          const pt = col.shapePoints[p];
          if (pt.maxY === undefined) continue;
          const dx = xf.lx - pt.x;
          const dz = xf.lz - pt.z;
          const maxReach = pt.r + reachPad;
          if (dx * dx + dz * dz <= maxReach * maxReach) {
            const surfaceY = colBaseY + pt.maxY * xf.sc;
            if (charPos.y >= surfaceY - stepTol && surfaceY > effectiveGroundY) {
              effectiveGroundY = surfaceY;
              activePlatform = col;
            }
          }
        }
        continue;
      }

      {
        const distToCenter = Math.hypot(charPos.x - col.x, charPos.z - col.z);
        if (distToCenter <= col.r + 0.18) {
          const surfaceY = typeof col.getHeightAt === 'function'
            ? col.getHeightAt(charPos.x, charPos.z)
            : (col.topY !== null ? col.topY : (col.baseY !== null ? col.baseY + 0.5 : effectiveGroundY));

          // ถ้าตัวละครยืนอยู่ หรือลอยตัวลงมาในระยะเหยียบ
          if (charPos.y >= surfaceY - (col.stepHeight || 0.45)) {
            if (surfaceY > effectiveGroundY) {
              effectiveGroundY = surfaceY;
              activePlatform = col;
            }
          }
        }
      }
    }
  }

  // ค่อยๆ ปรับระดับความสูงเมื่อก้าวขึ้นแท่นอย่างนุ่มนวล (Smooth Step-Up Assist)
  if (isCharGrounded && effectiveGroundY > charPos.y && effectiveGroundY - charPos.y <= 0.45) {
    charPos.y = THREE.MathUtils.lerp(charPos.y, effectiveGroundY, Math.min(1.0, 16.0 * delta));
  }

  // คำนวณความเร็วแกนดิ่งและแรงโน้มถ่วง
  charVelocity.y -= 16.0 * delta;
  charPos.y += charVelocity.y * delta;

  if (charPos.y <= effectiveGroundY) {
    const wasAirborne = !isCharGrounded && charVelocity.y < -1.8;
    charPos.y = effectiveGroundY;
    charVelocity.y = 0;
    isCharGrounded = true;
    jumpCount = 0;

    // ถ้าตกลงมากระทบแท่นกองไฟ ให้แสดงเอฟเฟกต์สะเก็ดไฟทันที
    if (wasAirborne && activePlatform && activePlatform.name === 'campfire') {
      if (typeof window.triggerCampfireSparks === 'function') {
        window.triggerCampfireSparks(charPos.x, charPos.y, charPos.z);
      }
    }

    // เมื่อลงสู่พื้นจากการตีลังกา ให้กลับสู่ท่าวิ่ง/เดิน/ยืนอย่างนุ่มนวล
    if (activeCharAction === charActions.flip) {
      playCharacterAction(isMoving ? (keyState.shift ? 'running' : 'walking') : 'idle', 0.15);
    }
  }

  // ปฏิกิริยาเมื่อเหยียบหรือยืนบนกองไฟ
  if (activePlatform && activePlatform.name === 'campfire') {
    handleCampfireStepping(delta);
  } else {
    resetCampfireStepping();
  }

  charGroup.position.copy(charPos);

  // 1. ตรวจสอบการนับเวลาสำหรับท่าดีใจ (Victory Pose หลังเสกเสร็จ)
  if (isVictoryActive) {
    victoryTimer -= delta;
    if (victoryTimer <= 0 || isMoving) {
      isVictoryActive = false;
    }
  }

  // 2. ตรวจสอบเวลาเมื่อไม่ได้เดิน (AFK Timer) -> เต้น Thriller Part 3 หลัง 8 วินาที
  if (!isMoving && isCharGrounded && !isVictoryActive) {
    idleDanceTimer += delta;
    if (idleDanceTimer >= IDLE_DANCE_THRESHOLD && charActions.dance) {
      if (activeCharAction !== charActions.dance) {
        playCharacterAction('dance', 0.35);
        if (typeof showCharFloatingBubble === 'function' && idleDanceTimer < IDLE_DANCE_THRESHOLD + 0.15) {
          showCharFloatingBubble('🎵 Idle for a while... Time to dance Thriller! 🕺');
        }
      }
    }
  } else {
    // ถ้าผู้ใช้กดเดินหรือขยับตัวออกจากท่าเต้น ให้ปล่อยแสงดอกไม้วิ้งๆ ตอนเต้นเสร็จแล้วหยุดเต้น
    if (activeCharAction === charActions.dance) {
      triggerSparklingFlowerFinale(charPos.x, charPos.y + 0.35, charPos.z, true);
      playCharacterAction(isMoving ? (keyState.shift ? 'running' : 'walking') : 'idle', 0.15);
    }
    idleDanceTimer = 0;
  }

  // 3. กำหนดท่าทางแอนิเมชันตามสถานะ
  function locomotionAction() {
    if (isVictoryActive && !isMoving) return 'victory';
    if (!isCharGrounded) {
      if (activeCharAction === charActions.flip && !charActions.flip.paused) return 'flip';
      return 'jumping';
    }
    if (isMoving) return keyState.shift ? 'running' : 'walking';
    if (activeCharAction === charActions.dance && idleDanceTimer >= IDLE_DANCE_THRESHOLD) return 'dance';
    return 'idle';
  }
  playCharacterAction(locomotionAction(), 0.15);

  // 4. อัปเดตโครงกระดูก AnimationMixer หรือ Fallback Avatar
  if (isConjuringRitual && dancerMixer) {
    dancerMixer.update(delta);
  } else if (characterMixer) {
    characterMixer.update(delta);
  } else if (fallbackCharMesh && fallbackCharMesh.parent) {
    if (isMoving) {
      const swing = Math.sin(performance.now() * (keyState.shift ? 0.020 : 0.015)) * 0.50;
      if (typeof fallbackArmL !== 'undefined') fallbackArmL.rotation.x = swing;
      if (typeof fallbackArmR !== 'undefined') fallbackArmR.rotation.x = -swing;
      if (typeof fallbackLegL !== 'undefined') fallbackLegL.rotation.x = -swing;
      if (typeof fallbackLegR !== 'undefined') fallbackLegR.rotation.x = swing;
    } else {
      if (typeof fallbackArmL !== 'undefined') fallbackArmL.rotation.x = 0;
      if (typeof fallbackArmR !== 'undefined') fallbackArmR.rotation.x = 0;
      if (typeof fallbackLegL !== 'undefined') fallbackLegL.rotation.x = 0;
      if (typeof fallbackLegR !== 'undefined') fallbackLegR.rotation.x = 0;
    }
  }

  // 5. กล้องติดตามตัวละครมุมมองบุคคลที่ 3 (Follow Cam แบบเดียวกับใน Odyssey: เคลื่อนตามตำแหน่งตัวละครอย่างนุ่มนวล โดยไม่เหวี่ยงมุมกล้องหรือซูมมุดตัว)
  if (isFollowCam && typeof controls !== 'undefined' && controls && camera) {
    const targetY = charPos.y + 0.65;
    const desiredTarget = followTarget.set(charPos.x, targetY, charPos.z);

    // Smooth frame-rate independent follow (exponential decay damping)
    const lerpRate = 1.0 - Math.exp(-9.0 * delta);
    const targetDelta = followStep.subVectors(desiredTarget, controls.target);
    const step = targetDelta.multiplyScalar(lerpRate);

    controls.target.add(step);
    camera.position.add(step);
  }

  // 6. อัปเดตนกขุนทองแสนรู้ (Smart AI Myna Bird) และละออง Particle กระโดดเหาะ
  if (activeJumpParticleBursts.length > 0) {
    updateJumpParticles(delta);
  }
  if (typeof updateMynaBird === 'function') {
    updateMynaBird(delta, isMoving);
  }
}

