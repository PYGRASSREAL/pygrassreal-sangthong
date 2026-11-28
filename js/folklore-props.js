// =============================================================================
// PYGRASSREAL SANGTHONG - FOLKLORE PROPS (กระท่อมเจ้าเงาะป่า, ถ้ำหินผาเรืองแสง, แคมป์ไฟ)
// =============================================================================
// =============================================================================
// 3. NGAW PA INDIGENOUS THATCHED HUT & ANCIENT CAVERN (กระท่อมเงาะป่าโบราณ)
// กระท่อมป่าแท้ๆ มุงด้วยทางใบมะพร้าว หญ้าคา และใบจากธรรมชาติ อิงเพิงผาหินโบราณ
// =============================================================================
// เรขาคณิตและวัสดุสำหรับมุงหลังคากระท่อมป่าด้วยทางใบมะพร้าว 3 มิติ (3D Coconut Palm Frond Thatch)
const roofFrondGeo = createPalmFrondGeo(2.8, 0.78, 0.20, 0.88); // ทางมะพร้าวสยายคลุมปีกหลังคา
const roofFrondCanopyGeo = createPalmFrondGeo(2.3, 0.72, 0.24, 0.96); // ทางมะพร้าวห้อยย้อยคลุมชายคา
const roofFrondCapGeo = createPalmFrondGeo(1.6, 0.58, 0.28, 0.55); // ทางมะพร้าวไขว้ปิดยอดสันหลังคา

const palmFrondDriedMat = new THREE.MeshStandardMaterial({
  color: 0x8a6335, // ใบมะพร้าวแห้งสีน้ำตาลทองฟาง
  roughness: 0.94,
  metalness: 0.05,
  side: THREE.DoubleSide,
  flatShading: true
});
const palmFrondGreenMat = new THREE.MeshStandardMaterial({
  color: 0x2e7332, // ทางมะพร้าวสีเขียวป่าธรรมชาติ
  roughness: 0.85,
  metalness: 0.05,
  side: THREE.DoubleSide,
  flatShading: true
});
const palmFrondOliveMat = new THREE.MeshStandardMaterial({
  color: 0x54722f, // ใบมะพร้าวสีกึ่งแห้งกึ่งสด (Olive Green)
  roughness: 0.88,
  metalness: 0.05,
  side: THREE.DoubleSide,
  flatShading: true
});

function createNgawPaHut(x, z, rotationY = 0, scale = 1.0) {
  const hutGroup = new THREE.Group();
  const groundY = getTerrainHeight(x, z);
  hutGroup.position.set(x, groundY, z);
  hutGroup.rotation.y = rotationY;
  hutGroup.scale.setScalar(scale);

  // วัสดุกระท่อมเงาะป่าและเพิงผาหินธรรมชาติ (Organic Jungle Materials)
  const timberLogMat = new THREE.MeshStandardMaterial({
    color: 0x48321e, // ไม้ท่อนธรรมชาติบิดเบี้ยว
    roughness: 0.95,
    flatShading: true
  });
  const bambooMat = new THREE.MeshStandardMaterial({
    color: 0xb5894b, // ไม้ไผ่สีเหลืองทองแห้ง
    roughness: 0.85,
    flatShading: true
  });
  const bambooWallMat = new THREE.MeshStandardMaterial({
    color: 0x8d6334, // ฝาขัดแตะไม้ไผ่สานหยาบชาวป่า
    roughness: 0.95,
    flatShading: true
  });
  const thatchUnderMat = new THREE.MeshStandardMaterial({
    color: 0x69461f, // หญ้าคา/ใบจากชั้นฐานรองด้านใน
    roughness: 0.98,
    side: THREE.DoubleSide,
    flatShading: true
  });
  const thatchRidgeMat = new THREE.MeshStandardMaterial({
    color: 0x4e3115, // เถาวัลย์มัดสันหลังคา
    roughness: 0.92,
    flatShading: true
  });
  const ancientRockMat = new THREE.MeshStandardMaterial({
    color: 0x545b63, // โขดหินผาโบราณอิงหลังกระท่อม
    roughness: 0.95,
    flatShading: true
  });
  const clayJarMat = new THREE.MeshStandardMaterial({
    color: 0x934626, // ตุ่มดินเผาโบราณ
    roughness: 0.82,
    flatShading: true
  });

  // ความสูงเสากระท่อมเตี้ยๆ สไตล์กระท่อมคนป่า/เงาะป่าติดดิน (ไม่ยกสูงแบบเรือนไทย)
  const stiltH = 0.52;

  // 1. โขดหินผาธรรมชาติโบราณด้านหลังกระท่อม (Ancient Cliff Rocks Backdrop)
  const rockOffsets = [
    { x: -1.8, y: 1.2, z: -1.7, s: 1.7 },
    { x: 0.5, y: 1.6, z: -2.1, s: 2.0 },
    { x: 2.1, y: 1.1, z: -1.5, s: 1.5 }
  ];
  rockOffsets.forEach((ro) => {
    const rockGeo = new THREE.DodecahedronGeometry(ro.s, 1);
    const rockMesh = new THREE.Mesh(rockGeo, ancientRockMat);
    rockMesh.position.set(ro.x, ro.y, ro.z);
    rockMesh.scale.set(1.1, 1.3, 0.9);
    rockMesh.castShadow = true;
    rockMesh.receiveShadow = true;
    hutGroup.add(rockMesh);
  });

  // 2. เสากระท่อมไม้ท่อนธรรมชาติ 6 ต้นเอียงตามแนวป่า (Rustic Timber Stilts)
  const stiltCoords = [
    [-1.5, -0.9], [0, -0.9], [1.5, -0.9],
    [-1.5, 1.1], [0, 1.1], [1.5, 1.1]
  ];
  stiltCoords.forEach(([sx, sz], idx) => {
    const stiltGeo = new THREE.CylinderGeometry(0.08, 0.11, stiltH, 6);
    const stiltMesh = new THREE.Mesh(stiltGeo, timberLogMat);
    stiltMesh.position.set(sx, stiltH * 0.5, sz);
    // ความเอียงเล็กน้อยตามรูปทรงไม้ป่าธรรมชาติ
    stiltMesh.rotation.z = (idx % 2 === 0 ? 0.04 : -0.04);
    stiltMesh.rotation.x = (idx < 3 ? -0.03 : 0.03);
    stiltMesh.castShadow = true;
    stiltMesh.receiveShadow = true;
    hutGroup.add(stiltMesh);

    // เชือกเถาวัลย์มัดรัดเสา
    const vineGeo = new THREE.TorusGeometry(0.11, 0.02, 4, 8);
    const vineMesh = new THREE.Mesh(vineGeo, thatchRidgeMat);
    vineMesh.rotation.x = Math.PI / 2;
    vineMesh.position.set(sx, stiltH * 0.4, sz);
    hutGroup.add(vineMesh);
  });

  // 3. แคร่ชานกระท่อมไม้ไผ่ผ่าซีก (Split-Bamboo Platform Deck)
  const deckW = 3.6;
  const deckD = 2.6;
  const deckGeo = new THREE.BoxGeometry(deckW, 0.10, deckD);
  const deckMesh = new THREE.Mesh(deckGeo, bambooMat);
  deckMesh.position.set(0, stiltH + 0.05, 0.1);
  deckMesh.castShadow = true;
  deckMesh.receiveShadow = true;
  hutGroup.add(deckMesh);

  // ไม้ไผ่ผ่าซีกเรียงลอนบนแคร่ชานเรือน
  const slatCount = 15;
  for (let i = 0; i < slatCount; i++) {
    const slatZ = -deckD * 0.5 + 0.08 + (i / (slatCount - 1)) * (deckD - 0.16);
    const slatGeo = new THREE.CylinderGeometry(0.035, 0.035, deckW - 0.08, 5);
    const slatMesh = new THREE.Mesh(slatGeo, bambooWallMat);
    slatMesh.rotation.z = Math.PI / 2;
    slatMesh.position.set(0, stiltH + 0.11, slatZ + 0.1);
    slatMesh.castShadow = true;
    hutGroup.add(slatMesh);
  }

  // ราวกันตกไม้ไผ่ธรรมชาติสั้นๆ เฉพาะด้านข้าง (Rustic Bamboo Side Rails)
  [-deckW * 0.5 + 0.08, deckW * 0.5 - 0.08].forEach((rx) => {
    const railPost1 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.55, 5), bambooMat);
    railPost1.position.set(rx, stiltH + 0.10 + 0.27, 0.1);
    hutGroup.add(railPost1);

    const railPost2 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.55, 5), bambooMat);
    railPost2.position.set(rx, stiltH + 0.10 + 0.27, 1.25);
    hutGroup.add(railPost2);

    const railTop = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.25, 5), bambooMat);
    railTop.rotation.x = Math.PI / 2;
    railTop.position.set(rx, stiltH + 0.10 + 0.52, 0.65);
    hutGroup.add(railTop);
  });

  // 4. ตัวเรือนห้องกระท่อมไม้ไผ่ขัดแตะและเพิงคนป่า (Tribal Bamboo Slat Hut Room)
  const roomW = 2.9;
  const roomH = 1.45;
  const roomD = 1.7;
  const roomY = stiltH + 0.10 + roomH * 0.5;
  const roomZ = -0.35;

  const roomGeo = new THREE.BoxGeometry(roomW, roomH, roomD);
  const roomMesh = new THREE.Mesh(roomGeo, bambooWallMat);
  roomMesh.position.set(0, roomY, roomZ);
  roomMesh.castShadow = true;
  roomMesh.receiveShadow = true;
  hutGroup.add(roomMesh);

  // เสาไม้ไผ่กลมเรียงผนังด้านหน้าให้เป็นลอนปล้องธรรมชาติ
  const frontPoleCount = 14;
  for (let p = 0; p < frontPoleCount; p++) {
    const px = -roomW * 0.5 + 0.12 + (p / (frontPoleCount - 1)) * (roomW - 0.24);
    if (Math.abs(px) < 0.45) continue; // เว้นช่องประตู
    const poleMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, roomH, 4), bambooMat);
    poleMesh.position.set(px, roomY, roomZ + roomD * 0.5 + 0.02);
    poleMesh.castShadow = true;
    hutGroup.add(poleMesh);
  }

  // ซุ้มประตูไม้ไผ่ทางเข้ากระท่อม (Rustic Bamboo Entrance)
  const doorW = 0.85;
  const doorH = 1.25;
  const doorFrameL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, doorH, 6), timberLogMat);
  doorFrameL.position.set(-doorW * 0.5, stiltH + 0.10 + doorH * 0.5, roomZ + roomD * 0.5 + 0.04);
  hutGroup.add(doorFrameL);

  const doorFrameR = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, doorH, 6), timberLogMat);
  doorFrameR.position.set(doorW * 0.5, stiltH + 0.10 + doorH * 0.5, roomZ + roomD * 0.5 + 0.04);
  hutGroup.add(doorFrameR);

  const doorArch = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, doorW + 0.12, 6), timberLogMat);
  doorArch.rotation.z = Math.PI / 2;
  doorArch.position.set(0, stiltH + 0.10 + doorH, roomZ + roomD * 0.5 + 0.04);
  hutGroup.add(doorArch);

  // ม่านทางมะพร้าว/ใบจากห้อยบังตาหน้าประตู
  const doorCurtainGeo = new THREE.PlaneGeometry(doorW * 0.85, doorH * 0.95);
  const doorCurtainMat = new THREE.MeshStandardMaterial({
    color: 0x5a3d1b,
    roughness: 0.95,
    side: THREE.DoubleSide
  });
  const doorCurtain = new THREE.Mesh(doorCurtainGeo, doorCurtainMat);
  doorCurtain.position.set(0, stiltH + 0.10 + doorH * 0.5, roomZ + roomD * 0.5 + 0.02);
  hutGroup.add(doorCurtain);

  // 5. หลังคากระท่อมมุงด้วยทางใบมะพร้าว 3 มิติและหญ้าคา (Organic 3D Coconut Palm Fronds Thatch Canopy)
  // ไม่ใช่หลังคาเรือนไทยเรียบ แต่เป็นเพิงซุ้มทางมะพร้าวป่าแผ่กว้างรอบทิศ 360 องศา
  const roofGroup = new THREE.Group();
  roofGroup.position.set(0, stiltH + 0.10 + roomH - 0.05, roomZ);

  // โครงซุ้มยอดทรงกระโจมเตี้ยๆ รองรับทางมะพร้าว (Curved Rafter Frame)
  const roofApexY = 1.05;
  const rafterMat = timberLogMat;
  [
    [-roomW * 0.55, -roomD * 0.55],
    [roomW * 0.55, -roomD * 0.55],
    [-roomW * 0.55, roomD * 0.55],
    [roomW * 0.55, roomD * 0.55]
  ].forEach(([cx, cz]) => {
    const rafterLen = Math.hypot(cx, roofApexY, cz);
    const rafterMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, rafterLen, 5), rafterMat);
    rafterMesh.position.set(cx * 0.5, roofApexY * 0.5, cz * 0.5);
    rafterMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-cx, roofApexY, -cz).normalize());
    roofGroup.add(rafterMesh);
  });

  // ทางมะพร้าว 3 มิติ มุงคลุมรอบทิศอย่างหนาแน่น (Dense Multi-Tier Palm Frond Thatching)
  const frondMats = [palmFrondGreenMat, palmFrondOliveMat, palmFrondDriedMat];

  // 5.1 ปีกซ้าย: ทางมะพร้าว 8 ทางทอดโค้งสยายลงทางซ้าย ห้อยย้อยเลยชายคา
  for (let i = 0; i < 8; i++) {
    const t = (i / 7) - 0.5;
    const zPos = t * (roomD + 0.8);
    const mat = frondMats[i % frondMats.length];
    const frondL = new THREE.Mesh(roofFrondGeo, mat);
    frondL.position.set(-0.25, roofApexY - 0.12, zPos);
    frondL.rotation.y = -Math.PI / 2 + (i % 2 === 0 ? 0.10 : -0.10);
    frondL.rotation.x = 0.08 * (i % 2 === 0 ? 1 : -1);
    frondL.rotation.z = -0.55;
    frondL.castShadow = true;
    roofGroup.add(frondL);
  }

  // 5.2 ปีกขวา: ทางมะพร้าว 8 ทางทอดโค้งสยายลงทางขวา ห้อยย้อยเลยชายคา
  for (let i = 0; i < 8; i++) {
    const t = (i / 7) - 0.5;
    const zPos = t * (roomD + 0.8);
    const mat = frondMats[(i + 1) % frondMats.length];
    const frondR = new THREE.Mesh(roofFrondGeo, mat);
    frondR.position.set(0.25, roofApexY - 0.12, zPos);
    frondR.rotation.y = Math.PI / 2 + (i % 2 === 0 ? -0.10 : 0.10);
    frondR.rotation.x = 0.08 * (i % 2 === 0 ? -1 : 1);
    frondR.rotation.z = -0.55;
    frondR.castShadow = true;
    roofGroup.add(frondR);
  }

  // 5.3 ชายคาหน้ากระท่อม: ทางมะพร้าว 7 ทางทอดโค้งโน้มลงมาคลุมแคร่หน้าบ้าน
  for (let i = 0; i < 7; i++) {
    const xPos = ((i / 6) - 0.5) * (roomW + 0.6);
    const mat = frondMats[(i + 2) % frondMats.length];
    const frondF = new THREE.Mesh(roofFrondCanopyGeo, mat);
    frondF.position.set(xPos, roofApexY - 0.15, 0.2);
    frondF.rotation.y = (Math.random() - 0.5) * 0.18;
    frondF.rotation.x = -0.48; // โน้มลงมาคลุมหน้าแคร่อย่างสวยงาม
    frondF.castShadow = true;
    roofGroup.add(frondF);
  }

  // 5.4 ชายคาหลังกระท่อม: ทางมะพร้าว 6 ทางทอดคลุมไปจรดโขดหินผา
  for (let i = 0; i < 6; i++) {
    const xPos = ((i / 5) - 0.5) * (roomW + 0.4);
    const mat = frondMats[i % frondMats.length];
    const frondB = new THREE.Mesh(roofFrondCanopyGeo, mat);
    frondB.position.set(xPos, roofApexY - 0.15, -0.2);
    frondB.rotation.y = Math.PI + (Math.random() - 0.5) * 0.18;
    frondB.rotation.x = -0.48;
    frondB.castShadow = true;
    roofGroup.add(frondB);
  }

  // 5.5 ยอดหลังคาสันกระท่อม: ทางมะพร้าวแห้งสีน้ำตาลทองฟางไขว้ปิดยอด พร้อมรัดอกเถาวัลย์
  for (let r = 0; r < 7; r++) {
    const rz = ((r / 6) - 0.5) * (roomD + 0.3);
    const ridgeFrond = new THREE.Mesh(roofFrondCapGeo, palmFrondDriedMat);
    ridgeFrond.position.set(0, roofApexY + 0.05, rz);
    ridgeFrond.rotation.y = (r % 2 === 0 ? 0.45 : -0.45);
    roofGroup.add(ridgeFrond);

    // เชือกเถาวัลย์มัดสันเป็นเปลาะๆ
    const vineTie = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.02, 5, 8), thatchRidgeMat);
    vineTie.rotation.y = Math.PI / 2;
    vineTie.position.set(0, roofApexY + 0.02, rz);
    roofGroup.add(vineTie);
  }

  hutGroup.add(roofGroup);

  // 6. บันไดไม้ไผ่ธรรมชาติเตี้ยๆ 3 ขั้น ทอดลงสู่หาดทราย (Low Bamboo Ladder)
  const ladderGroup = new THREE.Group();
  ladderGroup.position.set(0.35, 0, 1.4);
  const ladderL = 0.95;
  const ladderAngle = 0.58;

  [-0.28, 0.28].forEach((lx) => {
    const railMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, ladderL, 5), bambooMat);
    railMesh.position.set(lx, stiltH * 0.5 + 0.04, ladderL * 0.30);
    railMesh.rotation.x = ladderAngle;
    railMesh.castShadow = true;
    ladderGroup.add(railMesh);
  });

  for (let s = 0; s < 3; s++) {
    const t = (s + 0.5) / 3;
    const stepMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.56, 5), bambooWallMat);
    stepMesh.rotation.z = Math.PI / 2;
    stepMesh.position.set(0, (stiltH + 0.10) * t, ladderL * 0.55 * (1 - t));
    stepMesh.castShadow = true;
    ladderGroup.add(stepMesh);
  }
  hutGroup.add(ladderGroup);

  // 7. พร็อพเครื่องใช้พื้นบ้านชาวป่า/เงาะป่า (Terracotta Jar & Jungle Artifacts)
  // ตุ่มน้ำดินเผาโบราณข้างบันได
  const jarGeo = new THREE.CylinderGeometry(0.24, 0.18, 0.46, 8);
  const jarMesh = new THREE.Mesh(jarGeo, clayJarMat);
  jarMesh.position.set(-0.35, 0.23, 1.75);
  jarMesh.castShadow = true;
  hutGroup.add(jarMesh);

  // ฝาปิดตุ่มกะลามะพร้าว/ไม้
  const lidGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.04, 8);
  const lidMesh = new THREE.Mesh(lidGeo, timberLogMat);
  lidMesh.position.set(-0.35, 0.47, 1.75);
  hutGroup.add(lidMesh);

  // กองท่อนไม้ฟืนใต้ถุนกระท่อม
  for (let f = 0; f < 5; f++) {
    const firewood = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.1, 5), timberLogMat);
    firewood.rotation.y = (f * 0.25) - 0.2;
    firewood.position.set(-0.5 + f * 0.14, 0.07 + f * 0.04, -0.2);
    firewood.castShadow = true;
    hutGroup.add(firewood);
  }

  // พวงลูกมะพร้าวแห้งแขวนใต้ชายคา
  const nutCluster = new THREE.Group();
  nutCluster.position.set(1.2, stiltH + roomH + 0.1, 0.6);
  for (let n = 0; n < 3; n++) {
    const nut = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12, 1), palmFrondDriedMat);
    nut.position.set(n * 0.1 - 0.1, -n * 0.12, (n % 2) * 0.08);
    nutCluster.add(nut);
  }
  hutGroup.add(nutCluster);

  scene.add(hutGroup);
  return hutGroup;
}

// สร้างกระท่อมปลายนาของเจ้าเงาะป่าริมหาดทราย พร้อมลงทะเบียนแท่นฟิสิกส์ 3 มิติ
const ngawPaHut = createNgawPaHut(25.0, -10.0, -0.45, 1.35);
const hutBaseY = getTerrainHeight(25.0, -10.0); // -1.0
const hutDeckY = hutBaseY + (0.52 + 0.10) * 1.35; // ความสูงผิวชานกระท่อมไม้ไผ่ = -1.0 + 0.837 = -0.163

// 1. ลงทะเบียนชานกระท่อมและบันไดไม้ไผ่เป็น Steppable Platform ให้ผู้เล่นก้าวและกระโดดขึ้นไปยืนได้
registerWorldCollider(25.0, -10.0, 3.2 * 1.35, 'ngaw_pa_hut', {
  isPlatform: true,
  baseY: hutBaseY,
  topY: hutDeckY,
  stepHeight: 0.45,
  getHeightAt: function(px, pz) {
    return hutDeckY;
  }
});

// 2. ป้องกันการเดินทะลุผนังห้องด้านในและโขดหินผาด้านหลัง
registerWorldCollider(25.0 - 0.5, -10.0 - 0.8, 1.8 * 1.35, 'ngaw_pa_hut_room');

// =============================================================================
// 4. STONE CAVE / ENCHANTED CAVERN (ถ้ำหินผาเรืองแสงขนาดมหึมาของพระสังข์)
// =============================================================================
function createStoneCave(x, z, rotationY = 0, scale = 1.0) {
  const caveGroup = new THREE.Group();
  const groundY = getTerrainHeight(x, z);
  caveGroup.position.set(x, groundY, z);
  caveGroup.rotation.y = rotationY;
  caveGroup.scale.setScalar(scale);

  const stoneDark = new THREE.MeshStandardMaterial({
    color: 0x474e57,
    roughness: 0.92,
    metalness: 0.08,
    flatShading: true
  });
  const stoneLight = new THREE.MeshStandardMaterial({
    color: 0x6b7580,
    roughness: 0.88,
    metalness: 0.05,
    flatShading: true
  });
  const mossMat = new THREE.MeshStandardMaterial({
    color: 0x3b5636,
    roughness: 0.95,
    flatShading: true
  });

  const rocks = [
    // ภูเขาและโขดหินผนังซ้าย
    { x: -3.2, y: 2.0, z: 0.0, rx: 2.4, ry: 2.6, rz: 2.2, mat: stoneDark },
    { x: -2.6, y: 4.2, z: 0.2, rx: 2.0, ry: 2.2, rz: 1.9, mat: stoneLight },
    { x: -1.9, y: 6.0, z: -0.4, rx: 1.7, ry: 1.8, rz: 1.6, mat: stoneLight },
    // ภูเขาและโขดหินผนังขวา
    { x: 3.2, y: 2.0, z: 0.0, rx: 2.4, ry: 2.6, rz: 2.2, mat: stoneDark },
    { x: 2.6, y: 4.2, z: 0.2, rx: 2.0, ry: 2.2, rz: 1.9, mat: stoneLight },
    { x: 1.9, y: 6.0, z: -0.4, rx: 1.7, ry: 1.8, rz: 1.6, mat: stoneLight },
    // ซุ้มโค้งเพดานถ้ำด้านบน (Cave Arch Top)
    { x: 0.0, y: 6.5, z: -0.3, rx: 2.5, ry: 1.8, rz: 2.2, mat: stoneLight },
    { x: -0.9, y: 5.6, z: 0.5, rx: 1.5, ry: 1.4, rz: 1.5, mat: stoneDark },
    { x: 0.9, y: 5.6, z: 0.5, rx: 1.5, ry: 1.4, rz: 1.5, mat: stoneDark },
    // ผนังหินทึบด้านในถ้ำ (Back Wall)
    { x: 0.0, y: 3.0, z: -2.2, rx: 3.6, ry: 3.4, rz: 2.5, mat: stoneDark },
    { x: -1.8, y: 2.6, z: -1.8, rx: 2.8, ry: 2.8, rz: 2.2, mat: stoneDark },
    { x: 1.8, y: 2.6, z: -1.8, rx: 2.8, ry: 2.8, rz: 2.2, mat: stoneDark },
    // โขดหินปิดเพดานและม่านผนังภายในถ้ำ
    { x: 0.0, y: 4.6, z: -1.2, rx: 2.8, ry: 1.8, rz: 2.2, mat: stoneDark },
    { x: -1.0, y: 2.0, z: -2.6, rx: 2.4, ry: 2.6, rz: 2.0, mat: stoneDark },
    { x: 1.0, y: 2.0, z: -2.6, rx: 2.4, ry: 2.6, rz: 2.0, mat: stoneDark },
    // โขดหินมีมอสประดับหน้าปากถ้ำ (ปรับตำแหน่งเปิดช่องทางเดินเข้าถ้ำกว้างขวาง สบายตา)
    { x: -2.6, y: 0.5, z: 1.8, rx: 1.0, ry: 0.9, rz: 1.0, mat: mossMat, isMoss: true },
    { x: 2.8, y: 0.6, z: 1.5, rx: 1.1, ry: 0.9, rz: 1.1, mat: mossMat, isMoss: true },
    { x: -1.35, y: 0.35, z: 2.35, rx: 0.80, ry: 0.55, rz: 0.80, mat: mossMat, isMoss: true },
  ];

  rocks.forEach((rk) => {
    const geo = new THREE.DodecahedronGeometry(1.0, 1);
    const msh = new THREE.Mesh(geo, rk.mat);
    msh.position.set(rk.x, rk.y, rk.z);
    msh.scale.set(rk.rx, rk.ry, rk.rz);
    msh.castShadow = true;
    msh.receiveShadow = true;
    caveGroup.add(msh);
  });

  // แสงทองเรืองรองมนต์จินดามณีภายในถ้ำ
  const mysticLight = new THREE.PointLight(0xffdf78, 2.4, 14);
  mysticLight.position.set(0, 2.0, -1.0);
  caveGroup.add(mysticLight);

  scene.add(caveGroup);

  // คำนวณพิกัดโลกของโขดหินมอสหน้าปากถ้ำ ให้เป็น Steppable Platform แนบสนิทผิวหินจริง ไม่ทะลุเนื้อหิน
  caveGroup.updateMatrixWorld(true);
  rocks.forEach((rk, idx) => {
    if (rk.isMoss) {
      const msh = caveGroup.children[idx];
      if (msh) {
        const worldPos = new THREE.Vector3();
        msh.getWorldPosition(worldPos);
        const mossRadius = Math.max(rk.rx, rk.rz) * scale * 0.92;
        const mossTopY = groundY + (rk.y + rk.ry * 0.9) * scale * 0.5;
        registerWorldCollider(worldPos.x, worldPos.z, mossRadius, 'moss_rock', {
          isPlatform: true,
          baseY: groundY,
          topY: mossTopY,
          stepHeight: 0.45,
          getHeightAt: function(px, pz) {
            return mossTopY;
          }
        });
      }
    }
  });

  // =============================================================================
  // PRECISE CAVE WALL & BACK MASS COLLIDERS (แนบสนิทผิวหินผาจริง 100% ไม่ทะลุหิน)
  // ทางเดินเข้าปากถ้ำ และห้องโถงมนต์จินดามณีเปิดโล่ง เดินเข้าได้สะดวกสบาย
  // ดักตามแนวระนาบผิวหินจริง: ผนังซ้าย ผนังขวา และผนังหลังถ้ำ (ป้องกันการจมทะลุหินผา)
  // =============================================================================
  const caveWallDefs = [
    // 1. ผนังหินด้านซ้าย (Left Wall Boundary) แนบผิวหินซ้าย ตั้งแต่ปากถ้ำถึงด้านใน
    { lx: -2.6, lz: 1.5, r: 1.15, name: 'cave_left_wall_front' },
    { lx: -2.2, lz: 0.8, r: 1.15, name: 'cave_left_wall_arch' },
    { lx: -1.9, lz: 0.0, r: 1.10, name: 'cave_left_wall_mid' },
    { lx: -1.7, lz: -0.7, r: 1.10, name: 'cave_left_wall_inner' },
    { lx: -1.5, lz: -1.3, r: 1.10, name: 'cave_left_wall_corner' },

    // 2. ผนังหินด้านขวา (Right Wall Boundary) แนบผิวหินขวา ตั้งแต่ปากถ้ำถึงด้านใน
    { lx: 2.6, lz: 1.5, r: 1.15, name: 'cave_right_wall_front' },
    { lx: 2.2, lz: 0.8, r: 1.15, name: 'cave_right_wall_arch' },
    { lx: 1.9, lz: 0.0, r: 1.10, name: 'cave_right_wall_mid' },
    { lx: 1.7, lz: -0.7, r: 1.10, name: 'cave_right_wall_inner' },
    { lx: 1.5, lz: -1.3, r: 1.10, name: 'cave_right_wall_corner' },

    // 3. ผนังหินด้านหลังถ้ำ (Back Cliff Wall) ดักผิวหน้าหินผาด้านหลัง ไม่ให้ตัวละครมุดจมเข้าไปในเนื้อหิน
    { lx: -1.0, lz: -1.4, r: 1.12, name: 'cave_back_wall_l' },
    { lx: 0.0, lz: -1.4, r: 1.12, name: 'cave_back_wall_mid' },
    { lx: 1.0, lz: -1.4, r: 1.12, name: 'cave_back_wall_r' },

    // 4. แนวแกนภูเขาหินทึบด้านหลังลึกสุด ป้องกันการเดินทะลุออกหลังเกาะ (Deep Mountain Core)
    { lx: -0.8, lz: -2.4, r: 1.80, name: 'cave_mountain_core_l' },
    { lx: 0.8, lz: -2.4, r: 1.80, name: 'cave_mountain_core_r' }
  ];

  const cosA = Math.cos(rotationY);
  const sinA = Math.sin(rotationY);

  caveWallDefs.forEach((def) => {
    const wx = x + (def.lx * cosA + def.lz * sinA) * scale;
    const wz = z + (-def.lx * sinA + def.lz * cosA) * scale;
    const wr = def.r * scale;
    registerWorldCollider(wx, wz, wr, def.name);
  });

  return caveGroup;
}

// สร้างถ้ำหินผาเรืองแสงขนาดมหึมา (ขยายใหญ่ขึ้น 3.8 เท่า ดั่งภูผาตระหง่าน)
const stoneCave = createStoneCave(-32.0, -18.0, 0.75, 3.8);

// =============================================================================
// 5. CAMPFIRE NEAR THE CAVE (กองไฟแคมป์ไฟหน้าปากถ้ำหิน)
// =============================================================================
let campfireLight = null;
const campfireFlames = [];

function createCampfire(x, z, scale = 1.0) {
  const fireGroup = new THREE.Group();
  const groundY = getTerrainHeight(x, z);
  fireGroup.position.set(x, groundY, z);
  fireGroup.scale.setScalar(scale);

  // วงหินล้อมกองไฟ (Stone Ring)
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x3d444d,
    roughness: 0.95,
    flatShading: true
  });
  const stoneCount = 9;
  for (let i = 0; i < stoneCount; i++) {
    const ang = (i / stoneCount) * Math.PI * 2;
    const rGeo = new THREE.DodecahedronGeometry(0.22 + Math.random() * 0.08, 0);
    const rMesh = new THREE.Mesh(rGeo, stoneMat);
    rMesh.position.set(Math.cos(ang) * 0.85, 0.12, Math.sin(ang) * 0.85);
    rMesh.castShadow = true;
    rMesh.receiveShadow = true;
    fireGroup.add(rMesh);
  }

  // ท่อนฟืนไม้สุมไฟ (Charred Wood Logs)
  const logMat = new THREE.MeshStandardMaterial({
    color: 0x2e1d12,
    roughness: 0.9,
    flatShading: true
  });
  const logCount = 6;
  for (let i = 0; i < logCount; i++) {
    const ang = (i / logCount) * Math.PI * 2;
    const logGeo = new THREE.CylinderGeometry(0.06, 0.08, 1.1, 5);
    const logMesh = new THREE.Mesh(logGeo, logMat);
    logMesh.position.set(Math.cos(ang) * 0.35, 0.32, Math.sin(ang) * 0.35);
    logMesh.rotation.z = Math.cos(ang) * 0.55;
    logMesh.rotation.x = -Math.sin(ang) * 0.55;
    logMesh.castShadow = true;
    fireGroup.add(logMesh);
  }

  // กองถ่านคุแดงด้านล่าง (Glowing Coals / Embers)
  const emberGeo = new THREE.CylinderGeometry(0.55, 0.65, 0.14, 8);
  const emberMat = new THREE.MeshBasicMaterial({ color: 0xff3b00 });
  const emberMesh = new THREE.Mesh(emberGeo, emberMat);
  emberMesh.position.y = 0.08;
  fireGroup.add(emberMesh);

  // เปลวไฟ Low-Poly เต้นระบำ (Layered Animated Fire Flames)
  const flameColors = [0xff2200, 0xff6600, 0xffa000, 0xffea00];
  flameColors.forEach((col, idx) => {
    const fGeo = new THREE.ConeGeometry(0.35 - idx * 0.06, 0.95 - idx * 0.12, 5);
    const fMat = new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending
    });
    const fMesh = new THREE.Mesh(fGeo, fMat);
    fMesh.position.set((Math.random() - 0.5) * 0.1, 0.45 + idx * 0.08, (Math.random() - 0.5) * 0.1);
    fMesh.userData = { offset: idx * 1.5, baseScaleY: 1.0 - idx * 0.1 };
    fireGroup.add(fMesh);
    campfireFlames.push(fMesh);
  });

  // แสงไฟส่องสว่างวับแวมกระทบหินและผืนทราย (Flickering Campfire Light)
  campfireLight = new THREE.PointLight(0xff7722, 2.4, 18);
  campfireLight.position.set(0, 0.8, 0);
  campfireLight.castShadow = true;
  fireGroup.add(campfireLight);

  scene.add(fireGroup);
  return fireGroup;
}

// สร้างกองไฟหน้าปากถ้ำหินผา พร้อมลงทะเบียนแท่นฟิสิกส์ 3 มิติที่สามารถก้าวและกระโดดเหยียบได้ (3D Steppable Platform)
const caveCampfire = createCampfire(-23.0, -12.0, 1.6);
const campfireBaseY = getTerrainHeight(-23.0, -12.0); // -1.0
const campfireRadius = 1.65; // รัศมีครอบคลุมวงหินและท่อนไม้จริง
registerWorldCollider(-23.0, -12.0, campfireRadius, 'campfire', {
  isPlatform: true,
  baseY: campfireBaseY,
  topY: campfireBaseY + 0.78, // ยอดฟืนสุมตรงกลาง
  stepHeight: 0.45, // ช่วยให้ก้าวขึ้นขอบหินหรือกระโดดเหยียบได้เนียนตา
  getHeightAt: function(px, pz) {
    const d = Math.hypot(px - (-23.0), pz - (-12.0));
    const t = Math.max(0, Math.min(1, 1 - d / campfireRadius));
    // ความสูงลาดโค้งรูปโดม: ขอบนอกหินสูง +0.38m ค่อยๆ ชันขึ้นสู่ยอดฟืนไม้ตรงกลาง +0.78m
    return campfireBaseY + 0.38 + t * 0.40;
  }
});

// ระบบสะเก็ดไฟกระเด็นเมื่อเหยียบกองไฟ (Campfire Step Sparks)
const sparkCount = 18;
const sparkGeo = new THREE.BufferGeometry();
const sparkPositions = new Float32Array(sparkCount * 3);
const sparkVelocities = [];
for (let i = 0; i < sparkCount; i++) {
  sparkPositions[i * 3] = 0;
  sparkPositions[i * 3 + 1] = -100;
  sparkPositions[i * 3 + 2] = 0;
  sparkVelocities.push({ vx: 0, vy: 0, vz: 0, life: 0 });
}
sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));

const sparkMat = new THREE.PointsMaterial({
  color: 0xffaa22,
  size: 0.22,
  transparent: true,
  opacity: 0.95,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});
const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
scene.add(sparkPoints);

window.triggerCampfireSparks = function(x, y, z) {
  const posArr = sparkGeo.attributes.position.array;
  for (let i = 0; i < sparkCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.9 + Math.random() * 1.5;
    posArr[i * 3] = x + (Math.random() - 0.5) * 0.35;
    posArr[i * 3 + 1] = y + 0.08;
    posArr[i * 3 + 2] = z + (Math.random() - 0.5) * 0.35;

    sparkVelocities[i].vx = Math.cos(angle) * speed;
    sparkVelocities[i].vy = 1.6 + Math.random() * 2.2;
    sparkVelocities[i].vz = Math.sin(angle) * speed;
    sparkVelocities[i].life = 0.38 + Math.random() * 0.25;
  }
  sparkGeo.attributes.position.needsUpdate = true;
};

function updateCampfireSparks(delta) {
  let hasActive = false;
  const posArr = sparkGeo.attributes.position.array;
  for (let i = 0; i < sparkCount; i++) {
    const sv = sparkVelocities[i];
    if (sv.life > 0) {
      hasActive = true;
      sv.life -= delta;
      sv.vy -= 6.0 * delta; // แรงโน้มถ่วงประกายไฟ
      posArr[i * 3] += sv.vx * delta;
      posArr[i * 3 + 1] += sv.vy * delta;
      posArr[i * 3 + 2] += sv.vz * delta;
      if (sv.life <= 0) {
        posArr[i * 3 + 1] = -100;
      }
    }
  }
  if (hasActive) {
    sparkGeo.attributes.position.needsUpdate = true;
  }
}

function updateCampfire(elapsedTime) {
  if (campfireLight) {
    campfireLight.intensity = 2.4 + Math.sin(elapsedTime * 8.0) * 0.45 + Math.cos(elapsedTime * 14.0) * 0.25;
  }
  for (let i = 0; i < campfireFlames.length; i++) {
    const flame = campfireFlames[i];
    const offset = flame.userData.offset || 0;
    const baseS = flame.userData.baseScaleY || 1.0;
    const flicker = Math.sin(elapsedTime * 9.0 + offset) * 0.18 + Math.cos(elapsedTime * 15.0 + offset * 1.3) * 0.12;
    flame.scale.y = Math.max(0.6, baseS + flicker);
    flame.rotation.y += 0.04;
  }
  updateCampfireSparks(0.016);
}

