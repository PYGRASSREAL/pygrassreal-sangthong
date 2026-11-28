// =============================================================================
// PYGRASSREAL SANGTHONG - 3D SCENE CORE & GRAPHICS ENGINE
// Three.js Scene, Camera, WebGLRenderer, OrbitControls, Clock,
// Atmospheric Lighting & Shadows, World Collision Registry
// =============================================================================

const threeLayer = document.getElementById('threejs-layer');

// 1. Core Three.js Scene & Fog
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x38bdf8); // Fallback Medium Sky Blue
scene.fog = new THREE.FogExp2(0x38bdf8, 0.0016); // Soft Atmospheric Horizon Haze

// 2. Camera Setup
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 1.0, 6.0);

// 3. WebGL Renderer with High-Fidelity Tone Mapping & Optimized Soft Shadows
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: false,
  powerPreference: 'high-performance'
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
threeLayer.appendChild(renderer.domElement);

// 4. Clock & Camera Controls
const clock = new THREE.Clock();

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.autoRotate = false;
controls.minDistance = 2.0;
controls.maxDistance = 25.0;
controls.maxPolarAngle = Math.PI / 2 - 0.05;

// =============================================================================
// 5. ATMOSPHERIC LIGHTING & RADIANT SUNLIGHT WITH SHADOW MAPS
// =============================================================================

// แสง Ambient อบอุ่นสไตล์เกาะเขตร้อน
const ambientLight = new THREE.AmbientLight(0xfff3e0, 0.75);
scene.add(ambientLight);

// แสงแดดส่องตรงลงมาจากดวงอาทิตย์บนท้องฟ้า พร้อมระบบเงาตกกระทบบนพื้นดินรอบเกาะ
const dirLight1 = new THREE.DirectionalLight(0xfffaea, 1.65);
dirLight1.position.set(36, 32, -30);
dirLight1.castShadow = true;
dirLight1.shadow.camera.left = -55;
dirLight1.shadow.camera.right = 55;
dirLight1.shadow.camera.top = 55;
dirLight1.shadow.camera.bottom = -55;
dirLight1.shadow.camera.near = 1.0;
dirLight1.shadow.camera.far = 160;
dirLight1.shadow.mapSize.width = 1024;
dirLight1.shadow.mapSize.height = 1024;
dirLight1.shadow.bias = -0.0005;
dirLight1.shadow.normalBias = 0.04;
dirLight1.target.position.set(0, -1.0, 0);
scene.add(dirLight1);
scene.add(dirLight1.target);

// แสงสะท้อนสีฟ้าจากท้องฟ้าและน้ำทะเล (Sky Bounce Light)
const dirLight2 = new THREE.DirectionalLight(0x38bdf8, 0.45);
dirLight2.position.set(-15, 6, 12);
scene.add(dirLight2);

// แสงสีทองส่องสะท้อนใต้ฐานแท่นบูชา
const groundLight = new THREE.PointLight(0xd4af37, 0.8, 8);
groundLight.position.set(0, -0.7, 0);
scene.add(groundLight);

// =============================================================================
// 6. WORLD COLLISION SYSTEM (ระบบตรวจจับและป้องกันการเดินทะลุสิ่งกีดขวาง 3 มิติ)
// รองรับทั้งกำแพงทรงกระบอก และแท่น 3 มิติที่สามารถก้าว/กระโดดขึ้นไปเหยียบได้ (3D Steppable Platform)
// =============================================================================
window.worldColliders = [];

function registerWorldCollider(x, z, r, name = 'obstacle', options = {}) {
  const col = {
    x,
    z,
    r,
    name,
    isPlatform: !!options.isPlatform,
    baseY: options.baseY !== undefined ? options.baseY : null,
    topY: options.topY !== undefined ? options.topY : null,
    stepHeight: options.stepHeight !== undefined ? options.stepHeight : 0.45,
    getHeightAt: typeof options.getHeightAt === 'function' ? options.getHeightAt : null
  };
  window.worldColliders.push(col);
  return col;
}
