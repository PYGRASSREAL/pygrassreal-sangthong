// =============================================================================
// PYGRASSREAL SANGTHONG - ENVIRONMENT & NATURE ENGINE
// Gradient Sky Dome, Radiant 3D Sun, 360° Orbiting Clouds,
// World Terrain Elevation & Grid, Low-Poly Ocean & Shoreline Foam
// =============================================================================

// =============================================================================
// 1. GRADIENT SKY DOME (ท้องฟ้าไล่เฉดสี: สีฟ้าขาว ไป สีฟ้าปานกลาง สดใส สบายตา)
// =============================================================================
const skyGeo = new THREE.SphereGeometry(650, 32, 24);
const skyMat = new THREE.ShaderMaterial({
  uniforms: {
    topColor: { value: new THREE.Color(0xd6f0ff) },    // สีฟ้าขาว ละมุน สดใสด้านบน (White-Blue)
    bottomColor: { value: new THREE.Color(0x38bdf8) }  // สีฟ้าปานกลางด้านล่างขอบฟ้า (Medium Sky Blue)
  },
  vertexShader: `
    varying vec3 vWorldPosition;
    void main() {
      vec4 worldPosition = modelMatrix * vec4(position, 1.0);
      vWorldPosition = worldPosition.xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform vec3 topColor;
    uniform vec3 bottomColor;
    varying vec3 vWorldPosition;
    void main() {
      float h = normalize(vWorldPosition).y;
      // ไล่เฉดสีจากสีฟ้าขาวด้านบน (h > 0) ลงมาเป็นสีฟ้าปานกลางด้านล่าง (h ~ 0)
      float factor = clamp((h + 0.05) * 1.45, 0.0, 1.0);
      float smoothFactor = smoothstep(0.0, 1.0, factor);
      vec3 skyColor = mix(bottomColor, topColor, smoothFactor);
      gl_FragColor = vec4(skyColor, 1.0);
    }
  `,
  side: THREE.BackSide,
  depthWrite: false
});
const skyDome = new THREE.Mesh(skyGeo, skyMat);
scene.add(skyDome);

// =============================================================================
// 2. VISIBLE 3D RADIANT SUN (ดวงอาทิตย์ 3 มิติ เปล่งประกายสีทองสดใสบนท้องฟ้าด้านหน้า)
// =============================================================================
const sunGroup = new THREE.Group();
sunGroup.position.set(30.0, 23.5, -26.0); // อยู่บนท้องฟ้าด้านบนขวาเหนือเรือนไทย สวยงามและไม่บังมุมมอง!

// แกนกลางดวงอาทิตย์สีขาวนวลสว่างจ้า (White-hot Solar Core)
const sunCoreGeo = new THREE.SphereGeometry(2.6, 24, 24);
const sunCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
const sunCore = new THREE.Mesh(sunCoreGeo, sunCoreMat);
sunGroup.add(sunCore);

// รัศมีเปลวสุริยะสีทองอร่ามชั้นใน (Radiant Golden Inner Corona)
const sunGlow1Geo = new THREE.SphereGeometry(4.2, 24, 24);
const sunGlow1Mat = new THREE.MeshBasicMaterial({
  color: 0xffea55,
  transparent: true,
  opacity: 0.65,
  blending: THREE.AdditiveBlending
});
const sunGlow1 = new THREE.Mesh(sunGlow1Geo, sunGlow1Mat);
sunGlow1.renderOrder = -15;
sunGroup.add(sunGlow1);

// ออร่าประกายแสงสีส้มทองแผ่กว้างชั้นนอก (Warm Orange-Gold Outer Halo)
const sunGlow2Geo = new THREE.SphereGeometry(7.2, 24, 24);
const sunGlow2Mat = new THREE.MeshBasicMaterial({
  color: 0xff8800,
  transparent: true,
  opacity: 0.35,
  blending: THREE.AdditiveBlending
});
const sunGlow2 = new THREE.Mesh(sunGlow2Geo, sunGlow2Mat);
sunGlow2.renderOrder = -15;
sunGroup.add(sunGlow2);

// แสงแฟลร์ทรงวงแหวนสุริยะ (Celestial Sunburst Flare Ring)
const sunRingGeo = new THREE.TorusGeometry(4.8, 0.18, 16, 48);
const sunRingMat = new THREE.MeshBasicMaterial({
  color: 0xffe680,
  transparent: true,
  opacity: 0.5,
  blending: THREE.AdditiveBlending
});
const sunRing = new THREE.Mesh(sunRingGeo, sunRingMat);
sunRing.renderOrder = -15;
sunRing.rotation.y = 0.4;
sunGroup.add(sunRing);

scene.add(sunGroup);

// =============================================================================
// 3. 360° PROCEDURAL ORBITING CLOUDS (เมฆขาวปุยก้อนเล็กน่ารัก 360 องศา หมุนรอบโลก)
// =============================================================================
const cloudSkyDome = new THREE.Group();
scene.add(cloudSkyDome);

const cloudMaterial = new THREE.MeshLambertMaterial({
  color: 0xffffff,
  emissive: 0xffffff,
  emissiveIntensity: 0.35,
  transparent: true,
  opacity: 0.58, // โปร่งแสง มองทะลุเห็นท้องฟ้า ภูเขา และสภาพแวดล้อมด้านหลังได้อย่างสวยงาม
  depthWrite: false
});

// แชร์ Geometry ก้อนเมฆเพียง 1 ชิ้นเพื่อลดภาระ VRAM และ Draw Calls
const sharedCloudPuffGeo = new THREE.DodecahedronGeometry(1, 0);

// ฟังก์ชันสร้างเมฆก้อนเล็ก สไตล์ Low-Poly กะทัดรัด ประสิทธิภาพสูง
function createSmallCloud(scale = 1.0) {
  const cloud = new THREE.Group();
  const puffCount = 4;
  for (let i = 0; i < puffCount; i++) {
    const r = (0.85 + Math.random() * 0.45) * scale;
    const mesh = new THREE.Mesh(sharedCloudPuffGeo, cloudMaterial);
    mesh.scale.setScalar(r);
    mesh.position.set(
      (i - puffCount * 0.5) * 1.15 * scale + (Math.random() - 0.5) * 0.3 * scale,
      (Math.random() - 0.5) * 0.45 * scale,
      (Math.random() - 0.5) * 0.8 * scale
    );
    mesh.castShadow = false; // เมฆอยู่นอกขอบเขตเงา ไม่ต้องคำนวณ Shadow Map
    mesh.renderOrder = -12;
    cloud.add(mesh);
  }
  return cloud;
}

// กระจายเมฆวงกว้างรอบท้องฟ้า 360 องศา (ลดจำนวนจาก 64 เหลือ 28 กลุ่มเพื่อความลื่นไหล 60 FPS)
const totalClouds = 28;
for (let i = 0; i < totalClouds; i++) {
  const baseAngle = (i / totalClouds) * Math.PI * 2;
  const angle = baseAngle + (Math.random() - 0.5) * 0.18;

  const tier = i % 3;
  let radius, elevation, s;
  if (tier === 0) {
    radius = 85.0 + Math.random() * 25.0;
    elevation = 14.0 + Math.random() * 6.0;
    s = 0.95 + Math.random() * 0.35;
  } else if (tier === 1) {
    radius = 115.0 + Math.random() * 30.0;
    elevation = 18.0 + Math.random() * 8.0;
    s = 1.35 + Math.random() * 0.45;
  } else {
    radius = 150.0 + Math.random() * 35.0;
    elevation = 22.0 + Math.random() * 10.0;
    s = 1.75 + Math.random() * 0.55;
  }

  const c = createSmallCloud(s);
  c.position.set(
    Math.cos(angle) * radius,
    elevation,
    Math.sin(angle) * radius
  );
  c.rotation.y = angle + Math.PI / 2;
  cloudSkyDome.add(c);
}

// เมฆหมุนรอบโลก 360 องศาอย่างต่อเนื่อง นุ่มนวลรอบเกาะ
function updateClouds(delta) {
  if (cloudSkyDome) {
    cloudSkyDome.rotation.y += delta * 0.025;
  }
}

// =============================================================================
// 4. 3D WORLD TERRAIN: EXPANDED DRY TROPICAL ISLAND (ยกดินทรายสูงพ้นน้ำ)
// =============================================================================

// คำนวณความสูงของพื้นผิวโลก (ยกพื้นทรายสูงพ้นน้ำ ไม่มีน้ำเข้ามาข้างใน)
function getTerrainHeight(x, z) {
  const dist = Math.sqrt(x * x + z * z);
  const coastRadius = 75.0; // รัศมีเกาะกว้างขวาง 150 ม.

  // พื้นที่เกาะทั้งหมด (รัศมี 58 ม.) ราบเรียบและยกสูงเด่นชัด (-1.0) อยู่สูงกว่าระดับน้ำตลอดเวลา
  if (dist < 58.0) {
    return -1.0;
  }

  if (dist < coastRadius) {
    // ทางลาดลงสู่ชายหาดรอบนอก ค่อยๆ ลาดลงเฉพาะขอบเกาะช่วงสุดท้าย
    const t = (dist - 58.0) / (coastRadius - 58.0);
    return -1.0 - Math.pow(t, 2.0) * 0.85; // ค่อยๆ ลาดลงจาก -1.0 สู่ -1.85
  } else {
    // ท้องทะเลรอบเกาะ ลึกลงไป
    const depth = Math.min((dist - coastRadius) * 0.22, 3.5);
    return -2.4 - depth;
  }
}

// ผืนแผ่นดินโลกสีทรายครีมผิวคน 3 มิติ (Expanded Sand Terrain) ขนาด 300 x 300 ม.
const terrainGeo = new THREE.PlaneGeometry(300, 300, 64, 64);
terrainGeo.rotateX(-Math.PI / 2);
const terrainPositions = terrainGeo.attributes.position;
for (let i = 0; i < terrainPositions.count; i++) {
  const tx = terrainPositions.getX(i);
  const tz = terrainPositions.getZ(i);
  terrainPositions.setY(i, getTerrainHeight(tx, tz));
}
terrainGeo.computeVertexNormals();

const terrainMat = new THREE.MeshStandardMaterial({
  color: 0xdcb082, // Warm Human Skin / Peachy-Tan Sand Cream (สีครีมผิวคน/สีทรายแท้ ไม่ขาวโพลน)
  metalness: 0.03,
  roughness: 0.88,
  flatShading: true // Low-poly faceted sand
});
const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
terrainMesh.receiveShadow = true;
scene.add(terrainMesh);

// ตารางพิกัดโลกสีทองทรายโปร่งแสง (Subtle Sand Gold Grid) ป้องกัน Z-Fighting กับผิวดิน
const gridHelper = new THREE.GridHelper(70, 140, 0xd4af37, 0x8a7043);
gridHelper.position.y = -0.99;
if (gridHelper.material) {
  gridHelper.material.transparent = true;
  gridHelper.material.opacity = 0.28;
  gridHelper.material.depthWrite = false;
}
gridHelper.renderOrder = -8;
scene.add(gridHelper);

// =============================================================================
// 5. LOW-POLY LIVING OCEAN (ผืนน้ำทะเล 3 มิติ ปรับลดจำนวน Vertex ให้ลื่นไหล)
// =============================================================================
const oceanGeo = new THREE.PlaneGeometry(1000, 1000, 48, 48);
oceanGeo.rotateX(-Math.PI / 2);

const oceanPosAttr = oceanGeo.attributes.position;
const oceanInitialX = new Float32Array(oceanPosAttr.count);
const oceanInitialY = new Float32Array(oceanPosAttr.count);
const oceanInitialZ = new Float32Array(oceanPosAttr.count);

for (let i = 0; i < oceanPosAttr.count; i++) {
  oceanInitialX[i] = oceanPosAttr.getX(i);
  oceanInitialY[i] = -2.15; // ระดับน้ำทะเลอยู่ต่ำรอบนอกเกาะเท่านั้น (-2.15) น้ำไม่เข้ามาท่วมบนเกาะเด็ดขาด
  oceanInitialZ[i] = oceanPosAttr.getZ(i);
  oceanPosAttr.setY(i, -2.15);
}
oceanGeo.computeVertexNormals();

const oceanMat = new THREE.MeshStandardMaterial({
  color: 0x0ea5e9, // Tropical Azure / Turquoise Ocean
  roughness: 0.16,
  metalness: 0.14,
  transparent: true,
  opacity: 0.84,
  flatShading: true,
  side: THREE.DoubleSide
});

const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
oceanMesh.receiveShadow = false;
oceanMesh.renderOrder = -10; // วาดผืนน้ำทะเลก่อนวัตถุ 3DGS Splat เสมอ ไม่ให้ทับซ้อน
scene.add(oceanMesh);

// อัปเดตระลอกคลื่นทะเลแบบ Low-Poly (Throttle ~30Hz และคำนวณ Normal ~15Hz ลด CPU ลงกว่า 80%)
let oceanFrameCounter = 0;
function updateLowPolyWater(elapsedTime) {
  oceanFrameCounter++;
  if (oceanFrameCounter % 2 !== 0) return;

  const pos = oceanGeo.attributes.position;
  const arr = pos.array;
  const count = pos.count;
  for (let i = 0; i < count; i++) {
    const ox = oceanInitialX[i];
    const oz = oceanInitialZ[i];
    const wave =
      Math.sin(elapsedTime * 1.6 + ox * 0.28 + oz * 0.18) * 0.13 +
      Math.cos(elapsedTime * 1.2 - ox * 0.16 + oz * 0.24) * 0.09 +
      Math.sin(elapsedTime * 2.1 + oz * 0.35) * 0.04;
    arr[i * 3 + 1] = oceanInitialY[i] + wave;
  }
  pos.needsUpdate = true;
  if (oceanFrameCounter % 4 === 0) {
    oceanGeo.computeVertexNormals();
  }
}

// =============================================================================
// 6. ANIMATED SHORELINE SEA FOAM (ฟองคลื่นสีขาวซัดซ่าริมหาดทรายรอบเกาะ 3 มิติ)
// =============================================================================
const FOAM_SEGMENTS = 96;
const FOAM_ROWS = 3; // 3 แถวสร้างความหนา 2 สเต็ปของฟองคลื่น
const foamVertexCount = (FOAM_SEGMENTS + 1) * FOAM_ROWS;
const foamPositions = new Float32Array(foamVertexCount * 3);
const foamIndices = [];
const foamCos = new Float32Array(FOAM_SEGMENTS + 1);
const foamSin = new Float32Array(FOAM_SEGMENTS + 1);

for (let s = 0; s <= FOAM_SEGMENTS; s++) {
  const angle = (s / FOAM_SEGMENTS) * Math.PI * 2;
  foamCos[s] = Math.cos(angle);
  foamSin[s] = Math.sin(angle);
}

for (let s = 0; s < FOAM_SEGMENTS; s++) {
  for (let r = 0; r < FOAM_ROWS - 1; r++) {
    const i0 = s * FOAM_ROWS + r;
    const i1 = (s + 1) * FOAM_ROWS + r;
    const i2 = (s + 1) * FOAM_ROWS + (r + 1);
    const i3 = s * FOAM_ROWS + (r + 1);
    foamIndices.push(i0, i1, i2);
    foamIndices.push(i0, i2, i3);
  }
}

const foamGeo = new THREE.BufferGeometry();
foamGeo.setAttribute('position', new THREE.BufferAttribute(foamPositions, 3));
foamGeo.setIndex(foamIndices);

const foamMat = new THREE.MeshBasicMaterial({
  color: 0xffffff,
  transparent: true,
  opacity: 0.88,
  side: THREE.DoubleSide,
  depthWrite: false
});

const foamMesh = new THREE.Mesh(foamGeo, foamMat);
foamMesh.renderOrder = -9;
scene.add(foamMesh);

const foamMat2 = new THREE.MeshBasicMaterial({
  color: 0xe0f7ff,
  transparent: true,
  opacity: 0.52,
  side: THREE.DoubleSide,
  depthWrite: false
});
const foamGeo2 = foamGeo.clone();
const foamMesh2 = new THREE.Mesh(foamGeo2, foamMat2);
foamMesh2.renderOrder = -9;
scene.add(foamMesh2);

let foamFrameCounter = 0;
function updateShorelineFoam(elapsedTime) {
  foamFrameCounter++;
  if (foamFrameCounter % 2 !== 0) return;

  const pos1 = foamGeo.attributes.position;
  const pos2 = foamGeo2.attributes.position;
  const arr1 = pos1.array;
  const arr2 = pos2.array;

  for (let s = 0; s <= FOAM_SEGMENTS; s++) {
    const angle = (s / FOAM_SEGMENTS) * Math.PI * 2;
    const cosA = foamCos[s];
    const sinA = foamSin[s];

    const wave1 = Math.sin(elapsedTime * 2.2 + angle * 4.0) * 1.6 + Math.cos(elapsedTime * 1.5 - angle * 2.5) * 0.9;
    const wave2 = Math.sin(elapsedTime * 2.2 + angle * 4.0 + 1.2) * 1.4 + Math.cos(elapsedTime * 1.5 - angle * 2.5 + 0.8) * 0.7;

    const baseR = 73.5;

    for (let r = 0; r < FOAM_ROWS; r++) {
      const idx = (s * FOAM_ROWS + r) * 3;
      const rad1 = r === 0 ? (baseR - 3.2 + wave1 * 1.3) : (r === 1 ? (baseR - 0.4 + wave1 * 0.9) : (baseR + 3.4 + wave1 * 0.5));
      const x1 = cosA * rad1;
      const z1 = sinA * rad1;
      const sandY1 = getTerrainHeight(x1, z1);
      const waterY1 = -2.15 + Math.sin(elapsedTime * 1.6 + x1 * 0.28 + z1 * 0.18) * 0.13;
      arr1[idx] = x1;
      arr1[idx + 1] = Math.max(sandY1, waterY1) + 0.038;
      arr1[idx + 2] = z1;

      const rad2 = r === 0 ? (baseR - 2.2 + wave2 * 1.1) : (r === 1 ? (baseR + 0.5 + wave2 * 0.7) : (baseR + 3.8 + wave2 * 0.4));
      const x2 = cosA * rad2;
      const z2 = sinA * rad2;
      const sandY2 = getTerrainHeight(x2, z2);
      const waterY2 = -2.15 + Math.sin(elapsedTime * 1.6 + x2 * 0.28 + z2 * 0.18) * 0.13;
      arr2[idx] = x2;
      arr2[idx + 1] = Math.max(sandY2, waterY2) + 0.035;
      arr2[idx + 2] = z2;
    }
  }

  foamMat.opacity = 0.82 + Math.sin(elapsedTime * 2.2) * 0.12;
  foamMat2.opacity = 0.46 + Math.cos(elapsedTime * 2.2 + 0.5) * 0.10;

  pos1.needsUpdate = true;
  pos2.needsUpdate = true;
}
