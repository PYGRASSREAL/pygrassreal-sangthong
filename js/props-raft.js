// =============================================================================
// PYGRASSREAL SANGTHONG - TRADITIONAL THAI BAMBOO HOUSE-RAFT (เรือนแพไม้ไผ่โบราณลอยน้ำ & ท่าเทียบเรือ)
// =============================================================================
// =============================================================================
// 9. TRADITIONAL THAI BAMBOO HOUSE-RAFT (เรือแพไม้ไผ่โบราณลอยน้ำริมหาด)
// แพไม้ไผ่ลำงามสไตล์พื้นบ้านไทย มีเรือนเพิงพักมุงจากแท้ๆ ตะเกียงเรืองรอง ลอยกระเพื่อมเหนือน้ำเด่นชัด
// ผู้ใช้: "ทำไมเห็นเรือแพไม่ชัดนะครับ" -> ปรับตำแหน่งลอยน้ำจริง ไม่จมทราย ตัวแพลำใหญ่ หลังคาจั่วเด่นชัด 100%
// =============================================================================
const raftBambooMat = new THREE.MeshStandardMaterial({
  color: 0xdfa745, // ไม้ไผ่สีเหลืองทองสว่าง อิ่มตัว สวยงามสะดุดตา
  roughness: 0.65,
  metalness: 0.10,
  flatShading: true
});
const raftBambooNodeMat = new THREE.MeshStandardMaterial({
  color: 0x7a4c1c, // ปล้องข้อไม้ไผ่สีน้ำตาลเข้ม คมชัด
  roughness: 0.85,
  flatShading: true
});
const raftDarkWoodMat = new THREE.MeshStandardMaterial({
  color: 0x54361e, // ไม้ท่อนและเสาเรือนสีน้ำตาลเข้ม แข็งแรง
  roughness: 0.88,
  metalness: 0.04,
  flatShading: true
});
const raftPlankMat = new THREE.MeshStandardMaterial({
  color: 0xaa7a48, // พื้นแคร่ไม้กระดานสีน้ำตาลทองอบอุ่น
  roughness: 0.78,
  flatShading: true
});
const raftThatchMat = new THREE.MeshStandardMaterial({
  color: 0x936838, // หลังคามุงหญ้าคาและตับจากสีทองธรรมชาติ
  roughness: 0.95,
  side: THREE.DoubleSide,
  flatShading: true
});
const raftWovenWallMat = new THREE.MeshStandardMaterial({
  color: 0xb58548, // ฝาขัดแตะไม้ไผ่สานชาวประมง
  roughness: 0.90,
  side: THREE.DoubleSide,
  flatShading: true
});
const raftRopeMat = new THREE.MeshStandardMaterial({
  color: 0x6e5334, // เชือกมะนิลาเส้นใหญ่และหวายถัก
  roughness: 0.95,
  flatShading: true
});
const raftBronzeMat = new THREE.MeshStandardMaterial({
  color: 0x3d2f1f, // ตะเกียงทองเหลืองรมดำ
  roughness: 0.45,
  metalness: 0.75,
  flatShading: true
});
const raftLanternGlowMat = new THREE.MeshBasicMaterial({
  color: 0xffea88
});
const raftClayJarMat = new THREE.MeshStandardMaterial({
  color: 0xa85228, // ไหดินเผาโบราณสีส้มอิฐ
  roughness: 0.80,
  flatShading: true
});

let bambooRaftGroup = null;
const bambooRaftBaseY = -1.95; // ระดับลอยตัวบนผิวน้ำทะเล (-2.15) ท่อนไผ่จมน้ำ 18 ซม. และตัวแพลอยเด่นเหนือน้ำ
let bambooRaftBaseRotZ = 0;
let bambooRaftBaseRotX = 0;

function createBambooHouseRaft(x = 61.5, z = 49.0, rotationY = 0.905) {
  const raftGroup = new THREE.Group();
  raftGroup.position.set(x, bambooRaftBaseY, z);
  raftGroup.rotation.y = rotationY;

  // 1. ท่อนไม้ไผ่ลำโตสีทองอร่าม 14 ลำเรียงขนานกันเป็นโครงแพฐาน (Massive Floating Bamboo Hull)
  const logCount = 14;
  const logSpacing = 0.36;
  const halfWidth = ((logCount - 1) * logSpacing) * 0.5;

  for (let i = 0; i < logCount; i++) {
    const lx = (i * logSpacing) - halfWidth;
    const edgeDist = Math.abs(i - (logCount - 1) * 0.5) / ((logCount - 1) * 0.5);
    const logLen = 9.8 - edgeDist * 1.2;
    const logRadius = 0.22 - edgeDist * 0.03;

    // ลำไม้ไผ่หลัก
    const logGeo = new THREE.CylinderGeometry(logRadius, logRadius, logLen, 10);
    const logMesh = new THREE.Mesh(logGeo, raftBambooMat);
    logMesh.rotation.x = Math.PI / 2;
    logMesh.position.set(lx, 0, -0.4);
    logMesh.castShadow = true;
    logMesh.receiveShadow = true;
    raftGroup.add(logMesh);

    // หัวแพเรียวแหลมเชิดงอนสูง 35 องศาตัดระลอกคลื่น (Prominent Upturned Bow)
    const bowTipLen = 1.6;
    const bowTipGeo = new THREE.CylinderGeometry(logRadius * 0.7, logRadius, bowTipLen, 10);
    const bowTipMesh = new THREE.Mesh(bowTipGeo, raftBambooMat);
    bowTipMesh.position.set(lx, 0.45, -0.4 + logLen * 0.5 + 0.65);
    bowTipMesh.rotation.x = Math.PI / 2 + 0.52; // เชิดขึ้นชัดเจน
    bowTipMesh.castShadow = true;
    raftGroup.add(bowTipMesh);

    // ปล้องข้อไม้ไผ่สีเข้มชัดเจนตลอดลำ (Bamboo Nodes)
    for (let n = -4; n <= 4; n++) {
      const nodeRingGeo = new THREE.TorusGeometry(logRadius + 0.018, 0.024, 6, 12);
      const nodeRing = new THREE.Mesh(nodeRingGeo, raftBambooNodeMat);
      nodeRing.position.set(lx, 0, -0.4 + n * 1.05);
      raftGroup.add(nodeRing);
    }
  }

  // 2. คานไม้ซุงขวางรัดตัวแพ 6 ช่วง พร้อมเชือกหวายมัดแน่น (Timber Crossbeams & Rattan Lashings)
  const crossZ = [-4.0, -2.4, -0.8, 0.8, 2.4, 4.0];
  crossZ.forEach(cz => {
    const beamGeo = new THREE.CylinderGeometry(0.14, 0.14, 5.4, 8);
    const beamMesh = new THREE.Mesh(beamGeo, raftDarkWoodMat);
    beamMesh.rotation.z = Math.PI / 2;
    beamMesh.position.set(0, 0.25, cz);
    beamMesh.castShadow = true;
    raftGroup.add(beamMesh);

    [-2.4, 2.4].forEach(bx => {
      const knotGeo = new THREE.DodecahedronGeometry(0.18, 0);
      const knot = new THREE.Mesh(knotGeo, raftRopeMat);
      knot.position.set(bx, 0.28, cz);
      raftGroup.add(knot);
    });
  });

  // 3. พื้นแคร่ไม้กระดานปูเต็มลำแพ (Solid Slatted Timber Deck)
  const deckGeo = new THREE.BoxGeometry(4.8, 0.12, 8.2);
  const deckMesh = new THREE.Mesh(deckGeo, raftPlankMat);
  deckMesh.position.set(0, 0.36, -0.3);
  deckMesh.castShadow = true;
  deckMesh.receiveShadow = true;
  raftGroup.add(deckMesh);

  // ราวกันตกไม้ไผ่ข้างลำแพ (Bamboo Safety Railings)
  [-2.25, 2.25].forEach(rx => {
    // ราวจับด้านบน
    const railGeo = new THREE.CylinderGeometry(0.06, 0.06, 8.0, 6);
    const railMesh = new THREE.Mesh(railGeo, raftBambooMat);
    railMesh.rotation.x = Math.PI / 2;
    railMesh.position.set(rx, 0.95, -0.3);
    railMesh.castShadow = true;
    raftGroup.add(railMesh);

    // เสาราวกันตก 5 ต้นต่อข้าง
    for (let rz = -3.8; rz <= 3.2; rz += 1.75) {
      const postGeo = new THREE.CylinderGeometry(0.06, 0.07, 0.65, 6);
      const postMesh = new THREE.Mesh(postGeo, raftDarkWoodMat);
      postMesh.position.set(rx, 0.68, rz);
      postMesh.castShadow = true;
      raftGroup.add(postMesh);
    }
  });

  // 4. เรือนเพิงพักเรือแพทรงจั่วไทยโบราณมุงจาก (Authentic Thatched Gable House/Cabin)
  const houseZ = -0.6;
  const houseW = 3.8;
  const houseL = 4.6;

  // เสาหลักเรือน 6 ต้น
  const cabinPostCoords = [
    { x: -1.75, z: houseZ - 2.1 },
    { x: 1.75, z: houseZ - 2.1 },
    { x: -1.75, z: houseZ },
    { x: 1.75, z: houseZ },
    { x: -1.75, z: houseZ + 2.1 },
    { x: 1.75, z: houseZ + 2.1 }
  ];
  cabinPostCoords.forEach(cpc => {
    const postGeo = new THREE.CylinderGeometry(0.10, 0.13, 2.6, 8);
    const postMesh = new THREE.Mesh(postGeo, raftDarkWoodMat);
    postMesh.position.set(cpc.x, 1.65, cpc.z);
    postMesh.castShadow = true;
    raftGroup.add(postMesh);
  });

  // ฝาขัดแตะไม้ไผ่สานปิดผนังด้านหลังและข้างลำเรือน (Woven Bamboo Half-Walls)
  // ผนังหลัง (Stern wall)
  const backWallGeo = new THREE.BoxGeometry(3.5, 1.5, 0.06);
  const backWall = new THREE.Mesh(backWallGeo, raftWovenWallMat);
  backWall.position.set(0, 1.25, houseZ - 2.1);
  backWall.castShadow = true;
  raftGroup.add(backWall);

  // ผนังข้างซ้ายและขวาครึ่งล่าง
  [-1.75, 1.75].forEach(wx => {
    const sideWallGeo = new THREE.BoxGeometry(0.06, 1.2, 4.2);
    const sideWall = new THREE.Mesh(sideWallGeo, raftWovenWallMat);
    sideWall.position.set(wx, 1.10, houseZ);
    sideWall.castShadow = true;
    raftGroup.add(sideWall);
  });

  // โครงจั่วหลังคา 3 มิติ (3D Gable Roof Truss)
  const roofRidgeY = 3.65;
  const roofEaveY = 2.45;

  // หลังคาลาดซ้ายและขวาทำจากตับจากหนา 3 มิติ (Solid Dual-Sloped Thatch Roof)
  const roofSlopeW = 2.4;
  const roofSlopeL = houseL + 1.2;
  const roofThickness = 0.16;

  // ปีกหลังคาฝั่งซ้าย
  const roofLGeo = new THREE.BoxGeometry(roofSlopeW, roofThickness, roofSlopeL);
  const roofLMesh = new THREE.Mesh(roofLGeo, raftThatchMat);
  roofLMesh.position.set(-0.95, (roofRidgeY + roofEaveY) * 0.5, houseZ);
  roofLMesh.rotation.z = 0.58; // ลาดเอียงลงทางซ้าย
  roofLMesh.castShadow = true;
  roofLMesh.receiveShadow = true;
  raftGroup.add(roofLMesh);

  // ปีกหลังคาฝั่งขวา
  const roofRGeo = new THREE.BoxGeometry(roofSlopeW, roofThickness, roofSlopeL);
  const roofRMesh = new THREE.Mesh(roofRGeo, raftThatchMat);
  roofRMesh.position.set(0.95, (roofRidgeY + roofEaveY) * 0.5, houseZ);
  roofRMesh.rotation.z = -0.58; // ลาดเอียงลงทางขวา
  roofRMesh.castShadow = true;
  roofRMesh.receiveShadow = true;
  raftGroup.add(roofRMesh);

  // สันจั่วหลังคาและปั้นลมปิดสันหลังคา
  const ridgeBeamGeo = new THREE.CylinderGeometry(0.12, 0.12, roofSlopeL + 0.3, 8);
  const ridgeBeam = new THREE.Mesh(ridgeBeamGeo, raftDarkWoodMat);
  ridgeBeam.rotation.x = Math.PI / 2;
  ridgeBeam.position.set(0, roofRidgeY + 0.08, houseZ);
  ridgeBeam.castShadow = true;
  raftGroup.add(ridgeBeam);

  // ทางมะพร้าวและใบจาก 3 มิติประดับห้อยย้อยตามชายคา 2 ข้าง (Decorative 3D Thatch Eaves)
  const eaveFrondsCount = 7;
  for (let f = 0; f < eaveFrondsCount; f++) {
    const fz = houseZ - 2.4 + (f / (eaveFrondsCount - 1)) * 4.8;
    // ชายคาซ้าย
    const frondL = new THREE.Mesh(roofFrondGeo, palmFrondDriedMat);
    frondL.position.set(-1.95, roofEaveY + 0.1, fz);
    frondL.rotation.set(0, -Math.PI / 2, 0.65);
    frondL.scale.set(0.85, 0.85, 0.85);
    frondL.castShadow = true;
    raftGroup.add(frondL);

    // ชายคาขวา
    const frondR = new THREE.Mesh(roofFrondGeo, palmFrondDriedMat);
    frondR.position.set(1.95, roofEaveY + 0.1, fz);
    frondR.rotation.set(0, Math.PI / 2, -0.65);
    frondR.scale.set(0.85, 0.85, 0.85);
    frondR.castShadow = true;
    raftGroup.add(frondR);
  }

  // หน้าจั่วสามเหลี่ยมปิดหัวท้ายหลังคา (Gable Pediments)
  [-1, 1].forEach(dir => {
    const pedZ = houseZ + dir * (houseL * 0.5 + 0.05);
    const pedGeo = new THREE.ConeGeometry(1.95, 1.15, 3);
    const pedMesh = new THREE.Mesh(pedGeo, raftWovenWallMat);
    pedMesh.position.set(0, 3.05, pedZ);
    pedMesh.rotation.y = Math.PI / 2;
    pedMesh.castShadow = true;
    raftGroup.add(pedMesh);
  });

  // 5. แคร่ไม้นั่งพักผ่อนใต้เรือนแพ (Bamboo Daybed Bench)
  const benchGeo = new THREE.BoxGeometry(2.8, 0.38, 1.4);
  const benchMesh = new THREE.Mesh(benchGeo, raftPlankMat);
  benchMesh.position.set(0, 0.58, houseZ - 1.0);
  benchMesh.castShadow = true;
  raftGroup.add(benchMesh);

  // 6. ไหดินเผาและอุปกรณ์ประมงประจำแพ (Earthenware Water Jars & Fishing Gear)
  const jar1 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), raftClayJarMat);
  jar1.position.set(-1.25, 0.68, houseZ - 1.6);
  jar1.scale.set(1.0, 1.35, 1.0);
  jar1.castShadow = true;
  raftGroup.add(jar1);

  const jar2 = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), raftClayJarMat);
  jar2.position.set(-0.95, 0.60, houseZ - 1.75);
  jar2.scale.set(0.9, 1.2, 0.9);
  jar2.castShadow = true;
  raftGroup.add(jar2);

  // ไม้ถ่อ/ไม้พายยาวพาดท้ายแพ (Long Bamboo Steering Sweep)
  const oarShaftGeo = new THREE.CylinderGeometry(0.05, 0.05, 6.2, 8);
  const oarMesh = new THREE.Mesh(oarShaftGeo, raftDarkWoodMat);
  oarMesh.position.set(2.15, 0.75, -2.6);
  oarMesh.rotation.x = -Math.PI / 2 + 0.35;
  oarMesh.rotation.y = 0.25;
  oarMesh.castShadow = true;
  raftGroup.add(oarMesh);

  const oarBladeGeo = new THREE.BoxGeometry(0.35, 1.25, 0.04);
  const oarBlade = new THREE.Mesh(oarBladeGeo, raftPlankMat);
  oarBlade.position.set(2.45, 0.45, -4.8);
  oarBlade.rotation.x = -Math.PI / 2;
  oarBlade.castShadow = true;
  raftGroup.add(oarBlade);

  // 7. ตะเกียงเรือส่องสว่างสีทองสดใส (Radiant Nautical Lantern)
  const lanternPost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.65, 6), raftBronzeMat);
  lanternPost.position.set(0, 2.65, houseZ + 2.3);
  raftGroup.add(lanternPost);

  const lanternMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 1), raftLanternGlowMat);
  lanternMesh.position.set(0, 2.35, houseZ + 2.3);
  raftGroup.add(lanternMesh);

  const lanternCage = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.22, 0.38, 6), raftBronzeMat);
  lanternCage.position.set(0, 2.35, houseZ + 2.3);
  raftGroup.add(lanternCage);

  const lanternLight = new THREE.PointLight(0xffaa33, 3.2, 16);
  lanternLight.position.set(0, 2.35, houseZ + 2.3);
  lanternLight.castShadow = true;
  raftGroup.add(lanternLight);

  scene.add(raftGroup);
  bambooRaftGroup = raftGroup;

  // 8. สะพานไม้ท่าเทียบเรือทอดจากหาดทรายสู่ตัวเรือแพ (Sturdy Boarding Pier/Gangway)
  // ทอดเชื่อมระหว่างหาดทรายแห้ง (54.2, 43.2) สู่ท้ายแพ (58.5, 46.6)
  const shoreAnchorPos = new THREE.Vector3(54.2, getTerrainHeight(54.2, 43.2) + 0.08, 43.2);
  const raftDeckWorldPos = new THREE.Vector3(0, 0.38, -3.8).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotationY).add(new THREE.Vector3(x, bambooRaftBaseY, z));

  const pierVec = new THREE.Vector3().subVectors(raftDeckWorldPos, shoreAnchorPos);
  const pierLen = pierVec.length();
  const pierMid = new THREE.Vector3().addVectors(shoreAnchorPos, raftDeckWorldPos).multiplyScalar(0.5);

  const gangwayGroup = new THREE.Group();
  gangwayGroup.position.copy(pierMid);
  gangwayGroup.lookAt(raftDeckWorldPos);

  const pierDeckGeo = new THREE.BoxGeometry(1.65, 0.12, pierLen);
  const pierDeckMesh = new THREE.Mesh(pierDeckGeo, raftPlankMat);
  pierDeckMesh.castShadow = true;
  pierDeckMesh.receiveShadow = true;
  gangwayGroup.add(pierDeckMesh);

  // คานไม้ไผ่ค้ำยันข้างสะพาน 2 ข้าง
  [-0.78, 0.78].forEach(px => {
    const pRailGeo = new THREE.CylinderGeometry(0.10, 0.10, pierLen, 8);
    const pRailMesh = new THREE.Mesh(pRailGeo, raftBambooMat);
    pRailMesh.rotation.x = Math.PI / 2;
    pRailMesh.position.set(px, -0.06, 0);
    pRailMesh.castShadow = true;
    gangwayGroup.add(pRailMesh);
  });
  scene.add(gangwayGroup);

  // 9. เสาไม้หลักผูกเรือแพปักบนหาดทรายพร้อมเชือกมะนิลาเส้นหนา (Mooring Stake & Rope)
  const postMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.8, 8), raftDarkWoodMat);
  postMesh.position.set(52.8, getTerrainHeight(52.8, 42.0) + 0.82, 42.0);
  postMesh.rotation.z = -0.18;
  postMesh.castShadow = true;
  scene.add(postMesh);

  // เชือกมะนิลาเส้นใหญ่โยงจากหลักไม้บนหาดทรายสู่อกเรือแพ
  const ropeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(52.8, getTerrainHeight(52.8, 42.0) + 1.45, 42.0),
    new THREE.Vector3(56.2, -1.35, 44.8),
    raftDeckWorldPos
  ]);
  const ropeMesh = new THREE.Mesh(new THREE.TubeGeometry(ropeCurve, 20, 0.045, 6, false), raftRopeMat);
  ropeMesh.castShadow = true;
  scene.add(ropeMesh);

  // 10. ลงทะเบียน Steppable Platform Colliders ให้เดินขึ้นสะพานและตัวแพได้จริง
  // ก. แพลตฟอร์มตัวเรือแพ
  const raftDeckTopY = bambooRaftBaseY + 0.42;
  registerWorldCollider(x, z, 3.8, 'bamboo_house_raft', {
    isPlatform: true,
    baseY: -2.3,
    topY: raftDeckTopY,
    stepHeight: 0.5,
    getHeightAt: () => raftDeckTopY
  });

  // ข. แพลตฟอร์มสะพานไม้ท่าเทียบเรือ
  const pierTopY = (raftDeckTopY + shoreAnchorPos.y) * 0.5;
  registerWorldCollider(pierMid.x, pierMid.z, pierLen * 0.52, 'raft_boarding_pier', {
    isPlatform: true,
    baseY: -2.0,
    topY: pierTopY + 0.12,
    stepHeight: 0.5,
    getHeightAt: () => pierTopY + 0.12
  });

  return raftGroup;
}

// ฟังก์ชันอัปเดตการลอยกระเพื่อมตามระลอกคลื่นทะเลของเรือแพ (Floating Bobbing Animation)
function updateBambooRaft(elapsedTime) {
  if (!bambooRaftGroup) return;
  // การโยกตัวขึ้นลงตามระลอกคลื่นทะเล (Vertical Bobbing)
  const bobbing = Math.sin(elapsedTime * 1.5) * 0.045;
  bambooRaftGroup.position.y = bambooRaftBaseY + bobbing;

  // การโคลงตัวซ้ายขวาตามคลื่นเบาๆ (Gentle Roll & Pitch)
  bambooRaftGroup.rotation.z = bambooRaftBaseRotZ + Math.sin(elapsedTime * 1.2) * 0.02;
  bambooRaftGroup.rotation.x = bambooRaftBaseRotX + Math.cos(elapsedTime * 1.4) * 0.015;
}

// สร้างเรือแพไม้ไผ่โบราณลอยน้ำริมชายหาดตามตำแหน่งกรอบแดง
createBambooHouseRaft(61.5, 49.0, 0.905);

