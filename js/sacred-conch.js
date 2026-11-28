// =============================================================================
// PYGRASSREAL SANGTHONG - SACRED CONCH & PEDESTAL ENGINE
// Sacred Golden Conch Pedestal, Procedural Parametric Conch Shell,
// 3D Gaussian Splats Particle Cloud & Material Toggles
// =============================================================================

// =============================================================================
// 1. SACRED GOLDEN CONCH PEDESTAL (แท่นบูชาหอยสังข์ทองคำ 2 ชั้น)
// =============================================================================
const pedestalGroup = new THREE.Group();
pedestalGroup.position.y = -1.0;
scene.add(pedestalGroup);
registerWorldCollider(0.0, 0.0, 2.3, 'pedestal', {
  isPlatform: true,
  baseY: -1.0,
  topY: -1.0 + 0.28,
  stepHeight: 0.35,
  getHeightAt: function(px, pz) {
    const d = Math.hypot(px, pz);
    return d > 1.7 ? (-1.0 + 0.16) : (-1.0 + 0.28);
  }
});

// Tier 1: Wide Dark Metallic Base
const baseGeo = new THREE.CylinderGeometry(2.1, 2.3, 0.16, 64);
const baseMat = new THREE.MeshStandardMaterial({
  color: 0x121722,
  metalness: 0.9,
  roughness: 0.2
});
const baseMesh = new THREE.Mesh(baseGeo, baseMat);
baseMesh.position.y = 0.08;
pedestalGroup.add(baseMesh);

// Tier 1: 24k Gold Beveled Rim
const rimGeo = new THREE.TorusGeometry(2.2, 0.035, 16, 64);
const goldRimMat = new THREE.MeshStandardMaterial({
  color: 0xffd700,
  metalness: 0.96,
  roughness: 0.12
});
const rimMesh = new THREE.Mesh(rimGeo, goldRimMat);
rimMesh.rotation.x = Math.PI / 2;
rimMesh.position.y = 0.16;
pedestalGroup.add(rimMesh);

// Tier 2: Upper Podium Sanctum
const topGeo = new THREE.CylinderGeometry(1.6, 1.8, 0.12, 64);
const topMat = new THREE.MeshStandardMaterial({
  color: 0x181f2e,
  metalness: 0.85,
  roughness: 0.22
});
const topMesh = new THREE.Mesh(topGeo, topMat);
topMesh.position.y = 0.22;
pedestalGroup.add(topMesh);

// Tier 2: Sacred Golden Mandala Plate
const mandalaGeo = new THREE.CircleGeometry(1.58, 64);
const mandalaMat = new THREE.MeshStandardMaterial({
  color: 0xd4af37,
  metalness: 0.94,
  roughness: 0.16,
  side: THREE.DoubleSide
});
const mandalaMesh = new THREE.Mesh(mandalaGeo, mandalaMat);
mandalaMesh.rotation.x = -Math.PI / 2;
mandalaMesh.position.y = 0.282;
pedestalGroup.add(mandalaMesh);

// Glowing Inner Lotus Ring
const innerRingGeo = new THREE.RingGeometry(1.18, 1.22, 64);
const innerRingMat = new THREE.MeshBasicMaterial({
  color: 0xffd700,
  side: THREE.DoubleSide
});
const innerRingMesh = new THREE.Mesh(innerRingGeo, innerRingMat);
innerRingMesh.rotation.x = -Math.PI / 2;
innerRingMesh.position.y = 0.285;
pedestalGroup.add(innerRingMesh);

// =============================================================================
// 2. ORNATE GOLDEN SACRED CONCH: REAL 3DGS SPLAT (.spz) + 1:1 COLLISION (.glb)
// =============================================================================
const CONCH_SCALE = 4.2;
const mainGroup = new THREE.Group();
mainGroup.position.set(0, 0.36, 0);
scene.add(mainGroup);

// ลงทะเบียน World Collision ของตัวหอยสังข์บนแท่นบูชา (เดินชนไม่ทะลุตัวหอยสังข์)
registerWorldCollider(0.0, 0.0, 1.65, 'ornate_golden_conch', {
  isPlatform: false,
  baseY: -0.72,
  topY: 1.38
});

const goldMaterial = new THREE.MeshStandardMaterial({
  color: 0xffd700,
  metalness: 0.65,
  roughness: 0.25,
  emissive: 0x4a3000,
  emissiveIntensity: 0.45,
  wireframe: true,
  transparent: true,
  opacity: 0.55
});

let conchMesh = null;
const conchColliderGroup = new THREE.Group();
conchColliderGroup.visible = false; // ซ่อนตาข่าย Hitbox ไว้เป็นค่าเริ่มต้น เปิดดูได้ผ่านปุ่ม View Collision
mainGroup.add(conchColliderGroup);

// A. โหลด 1:1 Collision Mesh (50,989 Triangles, Draco-compressed 142 KB)
if (typeof THREE.GLTFLoader !== 'undefined') {
  const conchLoader = new THREE.GLTFLoader();
  if (typeof THREE.DRACOLoader !== 'undefined') {
    const draco = new THREE.DRACOLoader();
    draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.4.3/');
    conchLoader.setDRACOLoader(draco);
  }
  conchLoader.load(
    'assets/models/ornate_golden_conch_collider.glb?v=20261128_full',
    (gltf) => {
      const colModel = gltf.scene;
      colModel.traverse((child) => {
        if (child.isMesh) {
          child.material = goldMaterial;
          conchMesh = child;
        }
      });
      colModel.scale.setScalar(CONCH_SCALE);
      // จัดกึ่งกลางแกน Y ของ Collider (0.2448) ให้ซ้อนทับ 1:1 กับจุด 3DGS Splat
      colModel.position.set(0, -0.2448 * CONCH_SCALE, 0);
      conchColliderGroup.add(colModel);
      console.log('🛡️ Ornate Golden Conch 1:1 Collision Hitbox (50,989 tris) ready!');
    },
    undefined,
    (err) => {
      console.warn('Ornate Golden Conch Collider load note:', err);
    }
  );
}

// B. โหลด Real 3DGS Gaussian Splatting (261,005 Splats จาก ornate-golden-conch.py3s)
const G3D = window['Gaussian Splats 3D'] || window.GaussianSplats3D;
let conchSplatViewer = null;

async function mountRealGoldenConchSplat() {
  if (!G3D || !G3D.DropInViewer) {
    console.warn('GaussianSplats3D DropInViewer unavailable, showing wireframe fallback.');
    conchColliderGroup.visible = true;
    return;
  }
  try {
    const resp = await fetch('assets/models/ornate_golden_conch.splatgz?v=20261128_full');
    if (!resp.ok) throw new Error('HTTP ' + resp.status);

    let splatBuffer;
    if (typeof DecompressionStream !== 'undefined' && resp.body) {
      const ds = new DecompressionStream('gzip');
      const decompressedResp = new Response(resp.body.pipeThrough(ds));
      splatBuffer = await decompressedResp.arrayBuffer();
    } else {
      throw new Error('DecompressionStream unsupported');
    }

    const blob = new Blob([splatBuffer], { type: 'application/octet-stream' });
    const blobUrl = URL.createObjectURL(blob);

    conchSplatViewer = new G3D.DropInViewer({
      sharedMemoryForWorkers: typeof SharedArrayBuffer !== 'undefined',
      gpuAcceleratedSort: false,
      integerBasedSort: true,
      antialiased: true,
      focalAdjustment: 1.0
    });
    conchSplatViewer.renderOrder = 20;
    if (conchSplatViewer.callbackMesh) conchSplatViewer.callbackMesh.renderOrder = 19;
    mainGroup.add(conchSplatViewer);

    await conchSplatViewer.addSplatScene(blobUrl, {
      format: G3D.SceneFormat.Splat,
      splatAlphaRemovalThreshold: 12,
      scale: [CONCH_SCALE, CONCH_SCALE, CONCH_SCALE],
      showLoadingUI: false
    });

    if (conchSplatViewer.splatMesh) {
      conchSplatViewer.splatMesh.renderOrder = 20;
    }

    URL.revokeObjectURL(blobUrl);
    console.log('🐚✨ Ornate Golden Conch Real 3DGS Splat (261k splats) mounted on pedestal!');
  } catch (err) {
    console.warn('Ornate Golden Conch 3DGS load note:', err);
    conchColliderGroup.visible = true;
    goldMaterial.wireframe = false;
  }
}
mountRealGoldenConchSplat();

// Soft Radial Glow Texture สำหรับละอองออร่าทองคำรอบหอยสังข์
let conchGlowTexture = null;
function getConchGlowTexture() {
  if (conchGlowTexture) return conchGlowTexture;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.35, 'rgba(255, 236, 153, 0.72)');
  grad.addColorStop(0.75, 'rgba(245, 158, 11, 0.22)');
  grad.addColorStop(1, 'rgba(245, 158, 11, 0.0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  conchGlowTexture = new THREE.CanvasTexture(c);
  return conchGlowTexture;
}

// ละอองออร่าทองคำโปรยรอบหอยสังข์ (หมุนสวนทางรอบนอกเบาๆ ใน app.js)
const particleCloud = new THREE.Group();
mainGroup.add(particleCloud);

const auraCount = 420;
const auraGeo = new THREE.BufferGeometry();
const auraPos = new Float32Array(auraCount * 3);
const auraCol = new Float32Array(auraCount * 3);
for (let i = 0; i < auraCount; i++) {
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(Math.random() * 2 - 1);
  const r = 2.15 + Math.random() * 1.1;
  auraPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  auraPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.58;
  auraPos[i * 3 + 2] = r * Math.cos(phi);
  auraCol[i * 3] = 1.0;
  auraCol[i * 3 + 1] = 0.84 + Math.random() * 0.16;
  auraCol[i * 3 + 2] = 0.25;
}
auraGeo.setAttribute('position', new THREE.BufferAttribute(auraPos, 3));
auraGeo.setAttribute('color', new THREE.BufferAttribute(auraCol, 3));
const auraMat = new THREE.PointsMaterial({
  size: 0.052,
  map: getConchGlowTexture(),
  vertexColors: true,
  transparent: true,
  opacity: 0.6,
  depthWrite: false,
  blending: THREE.AdditiveBlending
});
const auraPoints = new THREE.Points(auraGeo, auraMat);
auraPoints.renderOrder = 22;
particleCloud.add(auraPoints);

// Studio Action Toggles
function toggleGoldenForm() {
  particleCloud.visible = !particleCloud.visible;
}

function toggleWireframe() {
  conchColliderGroup.visible = !conchColliderGroup.visible;
}
