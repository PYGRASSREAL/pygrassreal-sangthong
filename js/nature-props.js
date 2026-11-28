// =============================================================================
// PYGRASSREAL SANGTHONG - WORLD PROPS & ARCHITECTURE ENGINE
// Coconut Palm Trees, Distant Mountains, Traditional Thai House,
// Stone Cave & Moss Boulders, Animated Campfire, Beach Grass Tufts
// =============================================================================

// =============================================================================
// =============================================================================
// 1. PROCEDURAL COCONUT PALM TREES (ต้นมะพร้าว 3D สไตล์ Low-Poly ดีไซน์สมจริง)
// =============================================================================

// ฟังก์ชันสร้างเรขาคณิตใบมะพร้าวแบบ 3 มิติ โค้งสยาย มีร่องพับตัว V อ่อนช้อย (3D Curved Palm Frond Geometry)
function createPalmFrondGeo(length = 3.2, maxWidth = 0.72, arch = 0.45, droop = 1.35) {
  const steps = 8;
  const positions = [];
  const indices = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const dist = t * length;
    // โค้งยกตัวขึ้นเล็กน้อยที่โคนใบ แล้วทอดโค้งโน้มลงสู่ปลายใบอย่างอ่อนช้อยเป็นธรรมชาติ
    const y = Math.sin(t * Math.PI * 0.45) * arch - Math.pow(t, 1.8) * droop;
    // ความกว้างของใบ: คอดที่โคน บานกว้างตรงกลาง และเรียวแหลมที่ปลายใบ
    const w = Math.sin(t * Math.PI) * (maxWidth * 0.5) + (i === steps ? 0.02 : 0.05);
    // ร่องพับรูปตัว V (V-Groove) ตลอดแนวก้านใบมะพร้าว
    const vFold = -0.12 * Math.sin(t * Math.PI);

    // จุดกึ่งกลางก้านใบ (Center Spine)
    positions.push(0, y, dist);
    // ขอบใบด้านซ้าย (Left Leaflet Edge)
    positions.push(-w, y + vFold, dist);
    // ขอบใบด้านขวา (Right Leaflet Edge)
    positions.push(w, y + vFold, dist);
  }

  for (let i = 0; i < steps; i++) {
    const c0 = i * 3, l0 = i * 3 + 1, r0 = i * 3 + 2;
    const c1 = (i + 1) * 3, l1 = (i + 1) * 3 + 1, r1 = (i + 1) * 3 + 2;

    // ด้านซ้าย (2 สามเหลี่ยม)
    indices.push(c0, l0, l1);
    indices.push(c0, l1, c1);
    // ด้านขวา (2 สามเหลี่ยม)
    indices.push(c0, r1, r0);
    indices.push(c0, c1, r1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// Geometry แคชใบมะพร้าว 3 ระดับเพื่อประสิทธิภาพสูงสุด 60 FPS
const frondTier1Geo = createPalmFrondGeo(3.4, 0.76, 0.42, 1.55); // ชั้นล่าง: ใบใหญ่โน้มลง
const frondTier2Geo = createPalmFrondGeo(2.9, 0.68, 0.52, 1.15); // ชั้นกลาง: โค้งแผ่รอบทิศ
const frondTier3Geo = createPalmFrondGeo(2.3, 0.54, 0.65, 0.70); // ชั้นบน: ยอดอ่อนชูรับแดด

// Materials คุณภาพสูงสำหรับต้นมะพร้าว
const palmTrunkMat1 = new THREE.MeshStandardMaterial({
  color: 0x6e4526, // เปลือกไม้ต้นมะพร้าวสีน้ำตาลทองอบอุ่น
  roughness: 0.88,
  metalness: 0.05,
  flatShading: true
});
const palmTrunkMat2 = new THREE.MeshStandardMaterial({
  color: 0x58351b, // ปล้องไม้มะพร้าวสีเข้มสลับลายวงปี
  roughness: 0.90,
  metalness: 0.05,
  flatShading: true
});
const palmFrondMat1 = new THREE.MeshStandardMaterial({
  color: 0x256a29, // ใบแก่สีเขียวเข้มสมบูรณ์
  roughness: 0.68,
  metalness: 0.05,
  side: THREE.DoubleSide,
  flatShading: true
});
const palmFrondMat2 = new THREE.MeshStandardMaterial({
  color: 0x2e7d32, // ใบกลางสีเขียวป่าเขตร้อน
  roughness: 0.65,
  metalness: 0.05,
  side: THREE.DoubleSide,
  flatShading: true
});
const palmFrondMat3 = new THREE.MeshStandardMaterial({
  color: 0x43a047, // ยอดใบอ่อนสีเขียวสดใสรับแสงตะวัน
  roughness: 0.62,
  metalness: 0.05,
  side: THREE.DoubleSide,
  flatShading: true
});
const palmNutMat1 = new THREE.MeshStandardMaterial({
  color: 0x54391e, // มะพร้าวแก่สีน้ำตาล
  roughness: 0.80,
  flatShading: true
});
const palmNutMat2 = new THREE.MeshStandardMaterial({
  color: 0x4b5826, // มะพร้าวหนุ่มสีเขียวมะกอก
  roughness: 0.75,
  flatShading: true
});

function createCoconutTree(x, z, scale = 1.0, leanAngle = 0.24, leanDir = 0) {
  const treeGroup = new THREE.Group();
  const groundY = getTerrainHeight(x, z);
  treeGroup.position.set(x, groundY, z);
  treeGroup.scale.setScalar(scale);

  // ลงทะเบียนลำต้นมะพร้าวเป็นสิ่งกีดขวาง ป้องกันการเดินทะลุลำต้น
  registerWorldCollider(x, z, 0.85 * scale, 'palm_tree');

  // 1. โคนต้นฝังลงในทราย (Flared Root Base Collar)
  const baseGeo = new THREE.CylinderGeometry(0.40, 0.48, 0.35, 8);
  const baseMesh = new THREE.Mesh(baseGeo, palmTrunkMat2);
  baseMesh.position.set(0, 0.12, 0);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  treeGroup.add(baseMesh);

  // 2. Trunk (ลำต้นมะพร้าวเรียวโค้งเป็นปล้องอย่างเป็นธรรมชาติ)
  const segments = 10;
  const trunkHeight = 6.2;
  const trunkBaseRadius = 0.34;
  const trunkTopRadius = 0.17;

  // คำนวณพิกัดแต่ละปล้องตามแนวโค้งพาลาโบลิก (Smooth Parabolic Lean Curve)
  const points = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const curveAmount = Math.sin(t * Math.PI * 0.5) * leanAngle * 2.6;
    const px = Math.cos(leanDir) * curveAmount;
    const pz = Math.sin(leanDir) * curveAmount;
    const py = t * trunkHeight;
    points.push(new THREE.Vector3(px, py, pz));
  }

  for (let i = 0; i < segments; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    const t = i / segments;
    const rBottom = THREE.MathUtils.lerp(trunkBaseRadius, trunkTopRadius, t);
    const rTop = THREE.MathUtils.lerp(trunkBaseRadius, trunkTopRadius, (i + 1) / segments);

    const segLen = p1.distanceTo(p2);
    const segGeo = new THREE.CylinderGeometry(rTop, rBottom, segLen, 8);
    const segMesh = new THREE.Mesh(segGeo, i % 2 === 0 ? palmTrunkMat1 : palmTrunkMat2);
    segMesh.castShadow = true;
    segMesh.receiveShadow = true;

    // วางกึ่งกลางระหว่าง p1 และ p2 พร้อมหมุนให้ตรงทิศทางลำต้น
    const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
    segMesh.position.copy(mid);

    const dir = new THREE.Vector3().subVectors(p2, p1).normalize();
    segMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    treeGroup.add(segMesh);
  }

  const crownPos = points[segments].clone();

  // 3. ยอดคอต้นมะพร้าว (Heart of Palm / Crown Bulb)
  const bulbGeo = new THREE.SphereGeometry(0.25, 8, 6);
  const bulbMesh = new THREE.Mesh(bulbGeo, palmTrunkMat2);
  bulbMesh.position.copy(crownPos);
  treeGroup.add(bulbMesh);

  // 4. Coconuts (ผลมะพร้าวเป็นทะลายห้อยใต้พุ่มใบ)
  const nutCount = 5 + Math.floor(Math.random() * 3);
  for (let n = 0; n < nutCount; n++) {
    const nutAng = (n / nutCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
    const nutGeo = new THREE.DodecahedronGeometry(0.15, 1);
    const nutMesh = new THREE.Mesh(nutGeo, n % 2 === 0 ? palmNutMat1 : palmNutMat2);
    nutMesh.scale.set(0.9, 1.15, 0.9); // ทรงไข่กลมรีเหมือนลูกมะพร้าวสด
    nutMesh.position.set(
      crownPos.x + Math.cos(nutAng) * 0.26,
      crownPos.y - 0.12 - Math.random() * 0.12,
      crownPos.z + Math.sin(nutAng) * 0.26
    );
    nutMesh.rotation.set(Math.random(), Math.random(), Math.random());
    nutMesh.castShadow = true;
    treeGroup.add(nutMesh);
  }

  // 5. Fronds (พุ่มใบมะพร้าว 3 ชั้น โค้งสยาย 360 องศา รัศมี 3 เมตรเศษ)
  const frondCrown = new THREE.Group();
  frondCrown.position.copy(crownPos);

  // Tier 1: ชั้นล่าง (6 ใบใหญ่ โค้งโน้มลงสู่พื้นดิน)
  const t1Count = 6;
  for (let f = 0; f < t1Count; f++) {
    const angle = (f / t1Count) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
    const frondMesh = new THREE.Mesh(frondTier1Geo, palmFrondMat1);
    frondMesh.castShadow = true;
    frondMesh.receiveShadow = true;
    frondMesh.rotation.y = angle;
    frondMesh.rotation.x = -0.22 + (Math.random() - 0.5) * 0.08; // โน้มลง
    frondMesh.rotation.z = (Math.random() - 0.5) * 0.12;
    frondCrown.add(frondMesh);
  }

  // Tier 2: ชั้นกลาง (6 ใบกลาง แผ่กว้างสลับมุมกับชั้นล่าง)
  const t2Count = 6;
  const t2Offset = Math.PI / t2Count;
  for (let f = 0; f < t2Count; f++) {
    const angle = (f / t2Count) * Math.PI * 2 + t2Offset + (Math.random() - 0.5) * 0.2;
    const frondMesh = new THREE.Mesh(frondTier2Geo, palmFrondMat2);
    frondMesh.castShadow = true;
    frondMesh.receiveShadow = true;
    frondMesh.position.y = 0.08;
    frondMesh.rotation.y = angle;
    frondMesh.rotation.x = 0.15 + (Math.random() - 0.5) * 0.08; // แผ่ออกขนานฟ้า
    frondMesh.rotation.z = (Math.random() - 0.5) * 0.12;
    frondCrown.add(frondMesh);
  }

  // Tier 3: ชั้นบน (4 ใบยอดอ่อน ชูขึ้นรับแสงแดด)
  const t3Count = 4;
  for (let f = 0; f < t3Count; f++) {
    const angle = (f / t3Count) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
    const frondMesh = new THREE.Mesh(frondTier3Geo, palmFrondMat3);
    frondMesh.castShadow = true;
    frondMesh.receiveShadow = true;
    frondMesh.position.y = 0.16;
    frondMesh.rotation.y = angle;
    frondMesh.rotation.x = 0.55 + (Math.random() - 0.5) * 0.1; // ชูตั้งชันขึ้น
    frondMesh.rotation.z = (Math.random() - 0.5) * 0.12;
    frondCrown.add(frondMesh);
  }

  treeGroup.add(frondCrown);
  scene.add(treeGroup);
  return treeGroup;
}

// ปลูกดงต้นมะพร้าวริมหาดทรายรอบนอกและแนวป่าหลังเกาะแก้วพิสดาร
// ปรับขนาดเล็ก กลาง ใหญ่ สลับกันอย่างมีมิติธรรมชาติ (สเกลตั้งแต่ 0.72m ถึง 1.62m)
const treePlacements = [
  // แนวหาดฝั่งตะวันตกและทิศเหนือด้านหลังเกาะ (West & North Shores)
  { x: -38.0, z: -22.0, scale: 1.62, lean: 0.28, dir: -2.3 }, // ต้นแม่สูงใหญ่ โค้งรับลมทะเล
  { x: -35.5, z: -24.5, scale: 0.75, lean: 0.18, dir: -2.1 }, // ต้นลูกเล็กๆ เคียงข้าง
  { x: -32.0, z: -35.0, scale: 1.20, lean: 0.30, dir: -2.5 }, // ต้นขนาดกลาง
  { x: -44.0, z: -8.0,  scale: 1.48, lean: 0.24, dir: -1.9 }, // ต้นสูงสง่าริมน้ำ
  { x: -41.5, z: -5.5,  scale: 0.78, lean: 0.16, dir: -1.7 }, // ต้นอ่อนต้นเตี้ย
  { x: -46.0, z: 2.0,   scale: 1.15, lean: 0.25, dir: -2.7 }, // ต้นขนาดกลางริมหาดตะวันตก
  { x: -43.0, z: 6.0,   scale: 0.72, lean: 0.19, dir: -2.5 }, // ต้นเล็กดงทราย
  { x: 24.0,  z: -32.0, scale: 1.55, lean: 0.26, dir: -0.9 }, // ต้นแม่สูงใหญ่หลังเกาะ
  { x: 21.5,  z: -34.0, scale: 0.76, lean: 0.20, dir: -1.1 }, // ต้นลูกต้นเล็ก
  { x: 38.0,  z: -22.0, scale: 1.35, lean: 0.27, dir: -0.4 }, // ต้นกลาง-สูง
  { x: 18.0,  z: -18.0, scale: 1.10, lean: 0.22, dir: 1.2 },  // ต้นกลาง
  { x: -10.0, z: -25.0, scale: 0.85, lean: 0.24, dir: -1.2 }, // ต้นเล็กเชิงเขา
  { x: 14.0,  z: -28.0, scale: 1.42, lean: 0.23, dir: 0.8 },  // ต้นสูง
  { x: 11.5,  z: -30.0, scale: 0.74, lean: 0.18, dir: 0.6 }   // ต้นเล็กข้างทาง
];

treePlacements.forEach((t) => {
  createCoconutTree(t.x, t.z, t.scale, t.lean, t.dir);
});

// =============================================================================
// 2. 3D DISTANT MOUNTAIN RANGES & TROPICAL KARST PEAKS (แนวเทือกเขาและเกาะหินปูน)
// =============================================================================
const mountainGroup = new THREE.Group();
scene.add(mountainGroup);

const mountainStoneMat = new THREE.MeshStandardMaterial({
  color: 0x527a94,
  roughness: 0.92,
  metalness: 0.04,
  flatShading: true
});
const mountainGreenMat = new THREE.MeshStandardMaterial({
  color: 0x3d7e58,
  roughness: 0.88,
  metalness: 0.02,
  flatShading: true
});
const mountainFarMat = new THREE.MeshStandardMaterial({
  color: 0x5b93b5,
  roughness: 0.95,
  metalness: 0.0,
  flatShading: true
});

function createMassifMountain(x, z, width, height) {
  const g = new THREE.Group();
  g.position.set(x, -2.15, z);

  const baseGeo = new THREE.ConeGeometry(width, height, 7, 2);
  const pos = baseGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const py = pos.getY(i);
    if (py < height * 0.5) {
      pos.setX(i, pos.getX(i) * (1.0 + Math.sin(i * 1.5) * 0.25));
      pos.setZ(i, pos.getZ(i) * (1.0 + Math.cos(i * 1.9) * 0.25));
    }
  }
  baseGeo.computeVertexNormals();
  const baseMesh = new THREE.Mesh(baseGeo, mountainFarMat);
  baseMesh.position.y = height * 0.5;
  baseMesh.receiveShadow = true;
  g.add(baseMesh);

  const capGeo = new THREE.ConeGeometry(width * 0.54, height * 0.58, 7, 1);
  const capMesh = new THREE.Mesh(capGeo, mountainGreenMat);
  capMesh.position.y = height * 0.69;
  capMesh.rotation.y = 0.35;
  capMesh.receiveShadow = true;
  g.add(capMesh);

  const subH = height * 0.68;
  const subW = width * 0.55;
  const subGeo = new THREE.ConeGeometry(subW, subH, 6, 1);
  const subMesh = new THREE.Mesh(subGeo, mountainFarMat);
  subMesh.position.set(width * 0.44, subH * 0.48, -width * 0.15);
  subMesh.receiveShadow = true;
  g.add(subMesh);

  mountainGroup.add(g);
  return g;
}

function createKarstPillar(x, z, width, height) {
  const g = new THREE.Group();
  g.position.set(x, -2.15, z);

  const pillarGeo = new THREE.CylinderGeometry(width * 0.38, width * 0.68, height, 6, 2);
  const pos = pillarGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    pos.setX(i, pos.getX(i) * (1.0 + Math.sin(i * 1.8) * 0.18));
    pos.setZ(i, pos.getZ(i) * (1.0 + Math.cos(i * 2.3) * 0.18));
  }
  pillarGeo.computeVertexNormals();
  const pillarMesh = new THREE.Mesh(pillarGeo, mountainStoneMat);
  pillarMesh.position.y = height * 0.5;
  pillarMesh.receiveShadow = true;
  g.add(pillarMesh);

  const bushGeo = new THREE.DodecahedronGeometry(width * 0.46, 1);
  const bushMesh = new THREE.Mesh(bushGeo, mountainGreenMat);
  bushMesh.position.y = height * 0.98;
  bushMesh.receiveShadow = true;
  g.add(bushMesh);

  mountainGroup.add(g);
  return g;
}

function createSmallIslet(x, z, width, height) {
  const g = new THREE.Group();
  g.position.set(x, -2.15, z);

  const rockGeo = new THREE.ConeGeometry(width, height, 5, 1);
  const rockMesh = new THREE.Mesh(rockGeo, mountainStoneMat);
  rockMesh.position.y = height * 0.5;
  rockMesh.receiveShadow = true;
  g.add(rockMesh);

  const mossGeo = new THREE.ConeGeometry(width * 0.52, height * 0.45, 5, 1);
  const mossMesh = new THREE.Mesh(mossGeo, mountainGreenMat);
  mossMesh.position.y = height * 0.78;
  mossMesh.receiveShadow = true;
  g.add(mossMesh);

  mountainGroup.add(g);
  return g;
}

// จัดวางภูเขาและเกาะหินปูนในระยะห่างไกลลิบตา (240 - 410 ม.)
createMassifMountain(-190.0, -340.0, 68, 34);
createMassifMountain(-105.0, -380.0, 75, 38);
createMassifMountain(-25.0, -360.0, 60, 30);
createKarstPillar(-145.0, -290.0, 18, 26);
createKarstPillar(-65.0, -310.0, 16, 24);
createSmallIslet(-110.0, -240.0, 16, 12);
createSmallIslet(-35.0, -250.0, 14, 10);

createMassifMountain(115.0, -370.0, 70, 36);
createMassifMountain(210.0, -330.0, 62, 32);
createKarstPillar(75.0, -290.0, 18, 28);
createKarstPillar(165.0, -300.0, 16, 24);
createSmallIslet(85.0, -240.0, 15, 12);
createSmallIslet(140.0, -250.0, 13, 10);

createMassifMountain(-350.0, -60.0, 66, 34);
createMassifMountain(-320.0, 150.0, 60, 30);
createMassifMountain(350.0, -50.0, 66, 34);
createMassifMountain(320.0, 140.0, 58, 30);
createMassifMountain(-130.0, 360.0, 70, 35);
createMassifMountain(65.0, 390.0, 74, 37);
createMassifMountain(200.0, 340.0, 64, 32);

createKarstPillar(-285.0, 50.0, 18, 25);
createKarstPillar(285.0, 60.0, 17, 24);
createSmallIslet(-230.0, -130.0, 15, 11);
createSmallIslet(230.0, -120.0, 14, 10);
createSmallIslet(10.0, 290.0, 15, 12);


// =============================================================================
// TROPICAL BEACH VEGETATION & FORMATIONS
// =============================================================================
// =============================================================================
// 6. TROPICAL BEACH GRASS TUFTS (กอหญ้าเขียวบนผืนทรายครีมและริมโขดหิน)
// =============================================================================
function createGrassTuft(x, z, scale = 1.0) {
  const grassGroup = new THREE.Group();
  const groundY = getTerrainHeight(x, z);
  grassGroup.position.set(x, groundY, z);
  grassGroup.scale.setScalar(scale);

  const grassMat = new THREE.MeshStandardMaterial({
    color: 0x388e3c,
    roughness: 0.65,
    metalness: 0.05,
    flatShading: true,
    side: THREE.DoubleSide
  });

  const count = 5 + Math.floor(Math.random() * 3);
  for (let i = 0; i < count; i++) {
    const bladeGeo = new THREE.ConeGeometry(0.07, 0.75 + Math.random() * 0.35, 3);
    const blade = new THREE.Mesh(bladeGeo, grassMat);
    const ang = (i / count) * Math.PI * 2 + Math.random() * 0.3;
    blade.position.set(Math.cos(ang) * 0.12, 0.38, Math.sin(ang) * 0.12);
    blade.rotation.x = (Math.random() - 0.5) * 0.45;
    blade.rotation.z = (Math.random() - 0.5) * 0.45;
    blade.castShadow = true;
    blade.receiveShadow = true;
    grassGroup.add(blade);
  }

  scene.add(grassGroup);
  return grassGroup;
}

// ปลูกกอหญ้าตามจุดสำคัญรอบเกาะและหน้าถ้ำ/เรือนไทย
const grassCoords = [
  [16.5, -6.0], [19.0, -7.5], [17.0, -10.5], [19.5, -9.0],
  [-16.0, -8.0], [-18.5, -7.5], [-15.5, -11.0], [-20.0, -12.5],
  [12.0, 15.0], [14.5, 12.0], [-12.0, 16.0], [-15.0, 14.0],
  [0.0, 18.0], [-5.0, 20.0], [6.0, 19.0],
  [-22.0, -4.0], [-25.0, -2.0], [22.0, -3.0], [24.0, 2.0]
];

grassCoords.forEach(([gx, gz]) => {
  createGrassTuft(gx, gz, 0.85 + Math.random() * 0.4);
});

// =============================================================================
// 7. TROPICAL CANOPY SHADE TREES & LUSH JUNGLE BUSHES (ต้นไม้ใหญ่ร่มเงาและพุ่มไม้ป่าเขตร้อน)
// พุ่มไม้ใบเขียวมรกต พุ่มดอกไม้ป่าเขตร้อน พุ่มเฟิร์น และต้นหูกวางร่มรื่นสไตล์ Low-Poly
// =============================================================================
const bushMatEmerald = new THREE.MeshStandardMaterial({
  color: 0x2e7d32, // เขียวมรกตสดใส
  roughness: 0.72,
  metalness: 0.05,
  flatShading: true
});
const bushMatForest = new THREE.MeshStandardMaterial({
  color: 0x1b5e20, // เขียวป่าเข้มลึก
  roughness: 0.78,
  metalness: 0.05,
  flatShading: true
});
const bushMatLime = new THREE.MeshStandardMaterial({
  color: 0x558b2f, // เขียวอ่อนสดชื่นรับแสงตะวัน
  roughness: 0.68,
  metalness: 0.05,
  flatShading: true
});
const flowerRedMat = new THREE.MeshStandardMaterial({
  color: 0xe53935, // ดอกชบาสีแดงสดใส
  roughness: 0.55,
  flatShading: true
});
const flowerGoldMat = new THREE.MeshStandardMaterial({
  color: 0xffb300, // ดอกไม้ป่าสีเหลืองทอง
  roughness: 0.55,
  flatShading: true
});
const treeBarkMat = new THREE.MeshStandardMaterial({
  color: 0x4e3620, // เปลือกไม้ต้นไม้ใหญ่สีน้ำตาลอบอุ่น
  roughness: 0.88,
  metalness: 0.05,
  flatShading: true
});

// ฟังก์ชันสร้างพุ่มไม้ป่าเขตร้อน (Tropical Jungle Bush / Shrub)
function createTropicalBush(x, z, scale = 1.0, type = 'lush') {
  const bushGroup = new THREE.Group();
  const groundY = getTerrainHeight(x, z);
  bushGroup.position.set(x, groundY, z);
  bushGroup.scale.setScalar(scale);

  // กิ่งไม้สั้นๆ โผล่จากพื้นทราย
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.45, 5), treeBarkMat);
  stem.position.y = 0.20;
  stem.castShadow = true;
  bushGroup.add(stem);

  if (type === 'fern') {
    // พุ่มเฟิร์นป่า (Tropical Jungle Ferns) สยายใบแผ่ออกรอบทิศ
    const fernCount = 7;
    for (let i = 0; i < fernCount; i++) {
      const ang = (i / fernCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
      const frondGeo = createPalmFrondGeo(1.4, 0.38, 0.25, 0.45);
      const frond = new THREE.Mesh(frondGeo, (i % 2 === 0 ? bushMatEmerald : bushMatLime));
      frond.position.set(0, 0.15, 0);
      frond.rotation.y = ang;
      frond.rotation.x = -0.32;
      frond.castShadow = true;
      bushGroup.add(frond);
    }
  } else {
    // พุ่มไม้ทรงกลมหลายเหลี่ยม Low-Poly คลัสเตอร์หนานุ่ม (Low-Poly Foliage Cluster)
    const clusterPuffs = [
      { x: 0.0, y: 0.55, z: 0.0, r: 0.55, mat: bushMatEmerald },
      { x: -0.35, y: 0.42, z: 0.20, r: 0.42, mat: bushMatForest },
      { x: 0.38, y: 0.45, z: -0.15, r: 0.44, mat: bushMatLime },
      { x: 0.12, y: 0.40, z: 0.35, r: 0.38, mat: bushMatEmerald },
      { x: -0.25, y: 0.38, z: -0.30, r: 0.40, mat: bushMatForest },
      { x: 0.0, y: 0.82, z: 0.05, r: 0.35, mat: bushMatLime }
    ];

    clusterPuffs.forEach(p => {
      const geo = new THREE.DodecahedronGeometry(p.r, 1);
      const mesh = new THREE.Mesh(geo, p.mat);
      mesh.position.set(p.x, p.y, p.z);
      mesh.scale.set(1.0 + (Math.random() - 0.5) * 0.15, 0.9 + (Math.random() - 0.5) * 0.15, 1.0 + (Math.random() - 0.5) * 0.15);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      bushGroup.add(mesh);
    });

    // ดอกไม้ป่าประดับตามพุ่มไม้
    if (type === 'flowering_red' || type === 'flowering_gold') {
      const flowerMat = (type === 'flowering_red') ? flowerRedMat : flowerGoldMat;
      const flowerCount = 6;
      for (let f = 0; f < flowerCount; f++) {
        const ang = (f / flowerCount) * Math.PI * 2 + Math.random() * 0.3;
        const flGeo = new THREE.DodecahedronGeometry(0.09, 0);
        const flMesh = new THREE.Mesh(flGeo, flowerMat);
        const rad = 0.45 + Math.random() * 0.25;
        flMesh.position.set(Math.cos(ang) * rad, 0.50 + Math.random() * 0.35, Math.sin(ang) * rad);
        bushGroup.add(flMesh);
      }
    }
  }

  scene.add(bushGroup);
  return bushGroup;
}

// ฟังก์ชันสร้างต้นไม้ใหญ่ทรงร่มเงา (Tropical Coastal Canopy Shade Tree)
function createCanopyTree(x, z, scale = 1.0) {
  const treeGroup = new THREE.Group();
  const groundY = getTerrainHeight(x, z);
  treeGroup.position.set(x, groundY, z);
  treeGroup.scale.setScalar(scale);

  // ลงทะเบียน Collider ป้องกันการเดินทะลุลำต้นไม้ใหญ่
  registerWorldCollider(x, z, 0.95 * scale, 'canopy_tree');

  // 1. รากค้ำยันโคนต้นไม้ใหญ่ (Buttress Roots)
  for (let r = 0; r < 4; r++) {
    const ang = (r / 4) * Math.PI * 2 + 0.3;
    const rootGeo = new THREE.ConeGeometry(0.35, 1.4, 5);
    const rootMesh = new THREE.Mesh(rootGeo, treeBarkMat);
    rootMesh.position.set(Math.cos(ang) * 0.55, 0.45, Math.sin(ang) * 0.55);
    rootMesh.rotation.z = Math.cos(ang) * 0.28;
    rootMesh.rotation.x = -Math.sin(ang) * 0.28;
    rootMesh.castShadow = true;
    treeGroup.add(rootMesh);
  }

  // 2. ลำต้นหลัก (Main Trunk)
  const trunkGeo = new THREE.CylinderGeometry(0.42, 0.65, 4.2, 8);
  const trunkMesh = new THREE.Mesh(trunkGeo, treeBarkMat);
  trunkMesh.position.set(0, 2.1, 0);
  trunkMesh.castShadow = true;
  treeGroup.add(trunkMesh);

  // 3. กิ่งก้านใหญ่แผ่ออกรองรับพุ่มใบ
  const branchCoords = [
    { x: -0.9, y: 3.8, z: 0.5, rx: 0.35, rz: 0.45 },
    { x: 0.8, y: 3.9, z: -0.6, rx: -0.32, rz: -0.42 },
    { x: 0.2, y: 4.1, z: 0.9, rx: 0.42, rz: -0.15 }
  ];
  branchCoords.forEach(b => {
    const bGeo = new THREE.CylinderGeometry(0.22, 0.32, 2.2, 6);
    const bMesh = new THREE.Mesh(bGeo, treeBarkMat);
    bMesh.position.set(b.x * 0.6, b.y * 0.85, b.z * 0.6);
    bMesh.rotation.x = b.rx;
    bMesh.rotation.z = b.rz;
    bMesh.castShadow = true;
    treeGroup.add(bMesh);
  });

  // 4. พุ่มใบไม้ Low-Poly เป็นชั้นๆ แผ่กว้างร่มรื่น (Tiered Canopy Foliage)
  const canopyBlobs = [
    { x: 0.0, y: 4.8, z: 0.0, s: 2.1, mat: bushMatForest },
    { x: -1.3, y: 4.4, z: 0.7, s: 1.7, mat: bushMatEmerald },
    { x: 1.2, y: 4.5, z: -0.8, s: 1.8, mat: bushMatLime },
    { x: 0.3, y: 4.7, z: 1.4, s: 1.6, mat: bushMatEmerald },
    { x: -0.8, y: 4.6, z: -1.2, s: 1.6, mat: bushMatForest },
    { x: 0.0, y: 5.6, z: 0.0, s: 1.5, mat: bushMatLime }
  ];
  canopyBlobs.forEach(cb => {
    const geo = new THREE.DodecahedronGeometry(cb.s, 1);
    const mesh = new THREE.Mesh(geo, cb.mat);
    mesh.position.set(cb.x, cb.y, cb.z);
    mesh.scale.set(1.15, 0.75, 1.15); // ทรงแผ่กว้างให้ร่มเงา
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    treeGroup.add(mesh);
  });

  scene.add(treeGroup);
  return treeGroup;
}

// =============================================================================
// ปลูกต้นไม้ใหญ่และพุ่มไม้รอบเกาะแก้วพิสดาร (Island Vegetation Placements)
// =============================================================================
// 1. ต้นไม้ใหญ่ร่มเงาฉากหลัง (Backdrop Canopy Shade Trees)
const canopyPlacements = [
  { x: 29.0, z: -4.5, scale: 1.20 }, // ข้างกระท่อมเงาะป่า ให้ร่มเงาข้างแคร่
  { x: -14.0, z: -30.0, scale: 1.15 }, // แนวหน้าผาหินทางเหนือ
  { x: 34.0, z: -12.0, scale: 1.15 }  // หลังกระท่อมเงาะป่าริมเขา
];
canopyPlacements.forEach(cp => {
  createCanopyTree(cp.x, cp.z, cp.scale);
});

// 2. พุ่มไม้ฉากหลังรอบกระท่อมและถ้ำ (Backdrop Bushes: Hut & Cave Surrounds)
// "ข้างในไม่ต้องเน้นเยอะครับ" -> บริเวณลานหอยสังข์และใจกลางเกาะเว้นว่างโปร่ง สบายตา
const bushPlacements = [
  // โซนกระท่อมเงาะป่า (Hut Surrounds)
  { x: 21.5, z: -8.0, scale: 1.15, type: 'flowering_red' },
  { x: 27.5, z: -7.5, scale: 1.05, type: 'flowering_gold' },
  { x: 23.5, z: -6.5, scale: 1.20, type: 'fern' },
  { x: 22.0, z: -13.5, scale: 1.35, type: 'lush' },
  { x: 27.0, z: -13.0, scale: 1.25, type: 'flowering_gold' },
  { x: 31.0, z: -9.0, scale: 1.10, type: 'fern' },
  { x: 19.0, z: -12.0, scale: 1.15, type: 'lush' },

  // โซนหน้าถ้ำหินผาและกองไฟ (Cave & Campfire Surrounds)
  { x: -20.5, z: -10.5, scale: 1.10, type: 'fern' },
  { x: -25.5, z: -7.5, scale: 1.25, type: 'flowering_red' },
  { x: -28.5, z: -4.5, scale: 1.30, type: 'lush' },
  { x: -31.5, z: -4.0, scale: 1.20, type: 'flowering_gold' },
  { x: -18.0, z: -14.5, scale: 1.15, type: 'fern' },
  { x: -22.5, z: -15.5, scale: 1.20, type: 'lush' },

  // โซนริมโขดหินทิศเหนือ (North Karsts)
  { x: -8.5, z: -25.5, scale: 1.20, type: 'lush' },
  { x: 7.5, z: -27.5, scale: 1.25, type: 'flowering_gold' },
  { x: -1.0, z: -29.0, scale: 1.10, type: 'fern' }
];

bushPlacements.forEach(bp => {
  createTropicalBush(bp.x, bp.z, bp.scale, bp.type);
});

// =============================================================================
// 8. PROCEDURAL COASTAL BEACH BOULDERS & RED-ZONE FORMATIONS
// ก้อนหินชายหาด ต้นไม้ และพุ่มไม้ จัดวางตามกรอบแดงรอบนอกทั้ง 7 โซน
// ตามคำสั่งผู้ใช้: "ต้นไม้ พุ่มไม้ เพิ่ม ก้อนหินด้วยครับ ตาม กรอบแดงนะครับ ข้างในไม่ต้องเน้นเยอะครับ"
// =============================================================================
const coastalRockMat = new THREE.MeshStandardMaterial({
  color: 0x76746e, // หินแกรนิตชายหาดสีเทาอบอุ่น แข็งแกร่ง
  roughness: 0.88,
  metalness: 0.04,
  flatShading: true
});
const coastalWetRockMat = new THREE.MeshStandardMaterial({
  color: 0x4f4d49, // ฐานหินชุ่มน้ำทะเลสีเข้ม
  roughness: 0.82,
  metalness: 0.08,
  flatShading: true
});
const coastalMossRockMat = new THREE.MeshStandardMaterial({
  color: 0x4b613e, // ตะไคร่น้ำและมอสชายฝั่งสีเขียวมะกอก
  roughness: 0.86,
  metalness: 0.03,
  flatShading: true
});

function createBeachBoulder(x, z, scale = 1.0, options = {}) {
  const rockGroup = new THREE.Group();
  const groundY = getTerrainHeight(x, z);
  rockGroup.position.set(x, groundY, z);
  rockGroup.scale.setScalar(scale);

  const rotY = options.rotY !== undefined ? options.rotY : (Math.random() * Math.PI * 2);
  rockGroup.rotation.y = rotY;

  // คลัสเตอร์หิน 3-4 ก้อนประกบกันอย่างเป็นธรรมชาติ (Natural Interlocking Cluster)
  const boulders = [
    { x: 0.0, y: 0.38, z: 0.0, sx: 1.25, sy: 0.85, sz: 1.15, mat: coastalRockMat },
    { x: 0.70, y: 0.24, z: 0.32, sx: 0.82, sy: 0.65, sz: 0.78, mat: coastalWetRockMat },
    { x: -0.60, y: 0.26, z: -0.35, sx: 0.75, sy: 0.62, sz: 0.72, mat: (options.moss ? coastalMossRockMat : coastalRockMat) },
    { x: -0.22, y: 0.16, z: 0.62, sx: 0.58, sy: 0.45, sz: 0.52, mat: coastalWetRockMat }
  ];

  boulders.forEach(b => {
    const geo = new THREE.DodecahedronGeometry(1.0, 1);
    const m = new THREE.Mesh(geo, b.mat);
    m.position.set(b.x, b.y, b.z);
    m.scale.set(b.sx, b.sy, b.sz);
    m.rotation.set(Math.random() * 0.35, Math.random() * Math.PI, Math.random() * 0.35);
    m.castShadow = true;
    m.receiveShadow = true;
    rockGroup.add(m);
  });

  scene.add(rockGroup);

  // ลงทะเบียน Platform Collider ให้ตัวละครสามารถกระโดด/เดินเหยียบขึ้นไปบนก้อนหินได้ ไม่เดินทะลุ
  const colRadius = 1.35 * scale;
  const colTopY = groundY + 0.90 * scale;
  registerWorldCollider(x, z, colRadius, 'beach_boulder', {
    isPlatform: true,
    baseY: groundY,
    topY: colTopY,
    stepHeight: 0.5,
    getHeightAt: function(px, pz) {
      const d = Math.hypot(px - x, pz - z);
      const factor = Math.max(0, 1 - d / colRadius);
      return groundY + 0.90 * scale * factor;
    }
  });

  return rockGroup;
}

// -----------------------------------------------------------------------------
// จัดวาง ต้นไม้, พุ่มไม้, ก้อนหิน ครบถ้วนตามกรอบแดงทั้ง 7 โซน (Red Zones 1 - 7)
// -----------------------------------------------------------------------------

// Zone 1: กรอบแดงซ้ายหน้า (Left Foreground Beach, X: -28 ถึง -36, Z: 14 ถึง 24)
// ดงมะพร้าวริมหาด: ต้นแม่สูงใหญ่ สลับต้นลูกและต้นขนาดกลาง
createCoconutTree(-33.0, 20.0, 1.62, 0.32, 2.2);
createCoconutTree(-35.5, 17.5, 0.75, 0.18, 2.5);
createCoconutTree(-29.5, 23.0, 1.15, 0.26, 1.9);
createBeachBoulder(-28.5, 17.0, 1.40, { moss: true });
createBeachBoulder(-34.5, 23.0, 1.10);
createTropicalBush(-29.5, 15.0, 1.20, 'flowering_red');
createTropicalBush(-32.0, 24.5, 1.15, 'fern');
createGrassTuft(-31.0, 18.0, 1.0);

// Zone 2: กรอบแดงซ้ายกลางหน้า (Left-Center Foreground Beach, X: -16 ถึง -24, Z: 26 ถึง 34)
createCanopyTree(-20.0, 30.0, 1.20);
createCoconutTree(-15.0, 28.5, 1.45, 0.30, 1.7);
createCoconutTree(-24.5, 32.0, 0.78, 0.18, 2.0);
createBeachBoulder(-17.5, 28.0, 1.35, { moss: true });
createBeachBoulder(-22.5, 33.0, 1.15);
createTropicalBush(-16.0, 29.5, 1.15, 'flowering_gold');
createTropicalBush(-21.5, 33.5, 1.25, 'lush');
createGrassTuft(-19.0, 31.0, 1.0);

// Zone 3: กรอบแดงหน้าสุดทิศใต้ (South Foreground Center Beach, X: -4 ถึง +4, Z: 34 ถึง 42)
// ดงมะพร้าวหน้าหาดรับวิวทะเล: ต้นสูงใหญ่ตระหง่าน สลับต้นลูกเตี้ย
createCoconutTree(0.0, 38.0, 1.60, 0.28, 1.6);
createCoconutTree(3.5, 36.5, 0.72, 0.20, 1.3);
createCoconutTree(-4.5, 40.0, 1.10, 0.30, 1.8);
createBeachBoulder(-3.0, 36.5, 1.45);
createBeachBoulder(3.5, 39.0, 1.20, { moss: true });
createTropicalBush(-4.0, 38.0, 1.20, 'flowering_red');
createTropicalBush(3.0, 37.0, 1.15, 'fern');
createGrassTuft(0.0, 35.5, 1.1);

// Zone 4: กรอบแดงขวากลางหน้า (Right-Center Foreground Beach, X: +16 ถึง +24, Z: 28 ถึง 36)
createCanopyTree(19.0, 32.0, 1.25);
createCoconutTree(14.5, 33.5, 1.38, 0.28, 1.3);
createCoconutTree(17.0, 36.0, 0.76, 0.20, 1.5);
createBeachBoulder(17.0, 29.5, 1.35);
createBeachBoulder(23.0, 34.0, 1.15, { moss: true });
createTropicalBush(16.0, 31.5, 1.20, 'flowering_gold');
createTropicalBush(22.0, 30.0, 1.25, 'lush');
createGrassTuft(19.5, 33.5, 1.0);

// Zone 5: กรอบแดงขวาหน้า (Right Foreground Beach, X: +26 ถึง +34, Z: 18 ถึง 26)
// ดงมะพร้าวฝั่งขวา: ต้นแม่สูง สลับต้นเล็กและต้นกลาง
createCoconutTree(30.0, 22.0, 1.55, 0.30, 0.9);
createCoconutTree(27.0, 24.5, 0.76, 0.18, 1.1);
createCoconutTree(31.5, 17.5, 1.12, 0.25, 0.8);
createBeachBoulder(27.5, 20.0, 1.40, { moss: true });
createBeachBoulder(32.5, 24.5, 1.10);
createTropicalBush(26.5, 21.5, 1.20, 'flowering_red');
createTropicalBush(32.0, 19.5, 1.10, 'fern');
createGrassTuft(29.0, 23.0, 1.0);

// Zone 6: กรอบแดงขวาช่วงกลาง (Right Outer Mid Beach, X: +35 ถึง +44, Z: 8 ถึง 18)
createCoconutTree(39.0, 14.0, 1.58, 0.28, 0.7);
createCoconutTree(42.0, 11.0, 0.74, 0.20, 0.5);
createBeachBoulder(36.5, 11.5, 1.35);
createBeachBoulder(41.5, 16.0, 1.10, { moss: true });
createTropicalBush(35.5, 14.0, 1.15, 'flowering_gold');
createTropicalBush(40.5, 10.5, 1.25, 'lush');
createGrassTuft(38.0, 12.5, 1.0);

// Zone 7: กรอบแดงขวาบนริมทะเล (Far Right Shoreline, X: +38 ถึง +46, Z: -2 ถึง +6)
createCoconutTree(43.0, 2.0, 1.48, 0.26, 0.4);
createCoconutTree(45.5, 4.5, 0.70, 0.18, 0.3);
createCoconutTree(40.5, -2.5, 1.15, 0.28, 0.5);
createBeachBoulder(39.5, 3.5, 1.45, { moss: true });
createBeachBoulder(44.5, -1.0, 1.15);
createTropicalBush(39.0, 1.0, 1.20, 'flowering_red');
createTropicalBush(43.0, 5.0, 1.10, 'fern');
createGrassTuft(41.0, 2.5, 1.0);

