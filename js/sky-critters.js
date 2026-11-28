// =============================================================================
// PYGRASSREAL SANGTHONG - SKY CRITTERS & FLUTTERING INSECTS
// 1. ผีเสื้อแสนสวย (Blue & Orange Butterflies) กระพือปีกบินวนรอบพุ่มไม้เขตร้อน
//    - โค้ดถูกออกแบบให้ 'บินทะลุได้ 100%' (Pass-through / No Collision) ตัวละครเดินผ่านได้
// 2. ฝูงนกกระสาบินเวหา (Flying Storks by Google Data Arts Team - CC-BY)
//    - บินร่อนวนเป็นวงกลมรอบทะเลตามแนวกลุ่มเมฆเหนือเกาะอย่างสง่างาม
// =============================================================================

const skyCrittersMixers = [];
const activeButterflies = [];
const activeStorks = [];

// =============================================================================
// 1. ระบบผีเสื้อบินวนรอบพุ่มไม้ (Fluttering Butterflies around Bushes)
// =============================================================================

const BUTTERFLY_SPAWN_ZONES = [
  // โซนพุ่มไม้หน้าและข้างกระท่อมเงาะป่า
  { type: 'orange', x: 27.5, z: -7.5, radius: 1.1, baseHeight: 0.85, speed: 1.1, phase: 0.0 },
  { type: 'blue',   x: 27.5, z: -7.5, radius: 1.4, baseHeight: 1.10, speed: 0.9, phase: 2.1 },
  { type: 'blue',   x: 21.5, z: -8.0, radius: 1.2, baseHeight: 0.90, speed: 1.2, phase: 1.4 },
  { type: 'orange', x: 23.5, z: -6.5, radius: 1.0, baseHeight: 0.75, speed: 1.0, phase: 3.5 },

  // โซนพุ่มไม้ดอกไม้ป่าริมแท่นบูชาหอยสังข์ศักดิ์สิทธิ์
  { type: 'blue',   x: -12.0, z: 6.0, radius: 1.3, baseHeight: 0.95, speed: 1.15, phase: 0.8 },
  { type: 'orange', x: -12.0, z: 6.0, radius: 1.0, baseHeight: 0.80, speed: 1.05, phase: 2.7 },
  { type: 'orange', x: -4.0,  z: 8.0, radius: 1.2, baseHeight: 0.85, speed: 1.10, phase: 4.2 },

  // โซนพุ่มไม้ปากถ้ำเรืองแสง
  { type: 'orange', x: 7.5,  z: -27.5, radius: 1.3, baseHeight: 1.05, speed: 1.1, phase: 1.1 },
  { type: 'blue',   x: 7.5,  z: -27.5, radius: 1.5, baseHeight: 1.20, speed: 0.95, phase: 3.8 },

  // โซนพุ่มไม้สวนมะพร้าวและชายหาดฝั่งตะวันออก
  { type: 'blue',   x: 26.5, z: 21.5, radius: 1.2, baseHeight: 0.90, speed: 1.2, phase: 0.5 },
  { type: 'orange', x: 35.5, z: 14.0, radius: 1.1, baseHeight: 0.85, speed: 1.0, phase: 2.4 },

  // โซนพุ่มไม้ชายป่าฝั่งตะวันตก
  { type: 'orange', x: -25.5, z: -7.5, radius: 1.3, baseHeight: 0.95, speed: 1.05, phase: 1.9 },
  { type: 'blue',   x: -29.5, z: 15.0, radius: 1.2, baseHeight: 1.00, speed: 1.15, phase: 4.8 }
];

function loadButterflyType(modelUrl, typeName, zones) {
  if (typeof THREE.GLTFLoader === 'undefined') return;
  const loader = new THREE.GLTFLoader();

  loader.load(
    modelUrl,
    (gltf) => {
      zones.forEach((zone) => {
        // กลุ่มโฮสต์สำหรับควบคุมตำแหน่งการบินในฉาก 3D
        const hostGroup = new THREE.Group();

        // โคลนโมเดลผีเสื้อ
        const butterflyModel = gltf.scene.clone(true);

        // ผีเสื้อขนาดเล็กมาก ไม่ต้องคำนวณเงาตกกระทบเพื่อประหยัด Shadow Draw Calls
        butterflyModel.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = false;
            child.receiveShadow = false;
            if (child.morphTargetInfluences) {
              child.morphTargetInfluences = child.morphTargetInfluences.slice();
            }
            if (child.material) {
              child.material.side = THREE.DoubleSide;
              // ผีเสื้อมีปีกโปร่งแสงสดใสเมื่อกระทบแสงแดด
              if (child.material.isMeshStandardMaterial) {
                child.material.roughness = 0.45;
              }
            }
          }
        });

        // สเกลปีกผีเสื้อให้สมจริง (~0.28m - 0.35m เทียบสเกลมนุษย์)
        const scaleVal = typeName === 'blue' ? 0.048 : 0.052;
        butterflyModel.scale.setScalar(scaleVal);

        // หมุนตัวให้หัวหันไปตามแกนทิศทางการบิน
        butterflyModel.rotation.y = Math.PI;

        hostGroup.add(butterflyModel);

        // ความสูงพื้นดินใต้จุดศูนย์กลางพุ่มไม้
        const groundY = (typeof getTerrainHeight === 'function')
          ? getTerrainHeight(zone.x, zone.z)
          : 0;

        const startAngle = zone.phase;
        hostGroup.position.set(
          zone.x + Math.cos(startAngle) * zone.radius,
          groundY + zone.baseHeight,
          zone.z + Math.sin(startAngle) * zone.radius
        );

        if (typeof scene !== 'undefined') {
          scene.add(hostGroup);
        }

        // เล่นแอนิเมชันกระพือปีกบินจริง (Morph Target Fly Animation)
        if (gltf.animations && gltf.animations.length > 0) {
          const mixer = new THREE.AnimationMixer(butterflyModel);
          skyCrittersMixers.push(mixer);
          const flyClip = gltf.animations[0];
          const action = mixer.clipAction(flyClip);
          action.setEffectiveTimeScale(1.15 + Math.random() * 0.35);
          action.play();
        }

        activeButterflies.push({
          group: hostGroup,
          model: butterflyModel,
          center: { x: zone.x, z: zone.z },
          radius: zone.radius,
          baseHeight: zone.baseHeight,
          speed: zone.speed * (0.9 + Math.random() * 0.2),
          phase: zone.phase,
          bobSpeed: 2.8 + Math.random() * 1.2,
          bobAmp: 0.14 + Math.random() * 0.08,
          wobblePhase: Math.random() * Math.PI * 2
        });
      });

      console.log(`🦋 Loaded ${zones.length} ${typeName} butterflies (pass-through / no-collision) around bushes!`);
    },
    undefined,
    (err) => {
      console.warn(`[SkyCritters] Failed to load butterfly model: ${modelUrl}`, err);
    }
  );
}

// =============================================================================
// 2. ระบบฝูงนกกระสาบินวนรอบทะเลตามแนวเมฆ (Flying Storks Circling Sea & Clouds)
// =============================================================================

const STORK_FLOCK_CONFIG = [
  // จ่าฝูง (Lead Stork) - บินนำหน้านำทางฝูง เอียงปีกเข้าหาศูนย์กลางเกาะ (Aerodynamic Banking)
  { radius: 76.0, altitude: 16.2, speed: 0.048, phase: 0.0,    bankAngle: 0.14, flapRate: 1.0 },
  // สมาชิกร่วมฝูง 1 (Wingman Left) - บินเกาะกลุ่มฝั่งใน เยื้องหลังเล็กน้อย
  { radius: 71.5, altitude: 15.0, speed: 0.048, phase: -0.075, bankAngle: 0.15, flapRate: 0.95 },
  // สมาชิกร่วมฝูง 2 (Wingman Right) - บินเกาะกลุ่มฝั่งนอก บินสูงกว่าเล็กน้อย
  { radius: 81.0, altitude: 17.5, speed: 0.048, phase: -0.145, bankAngle: 0.13, flapRate: 1.05 },
  // นกตามหลัง (Tail Bird) - บินปิดท้ายฝูงตามแนวลมทะเล
  { radius: 75.5, altitude: 15.8, speed: 0.048, phase: -0.230, bankAngle: 0.14, flapRate: 0.98 }
];

function loadStorkFlock(modelUrl) {
  if (typeof THREE.GLTFLoader === 'undefined') return;
  const loader = new THREE.GLTFLoader();

  loader.load(
    modelUrl,
    (gltf) => {
      STORK_FLOCK_CONFIG.forEach((cfg, idx) => {
        // กลุ่มโฮสต์สำหรับนำวิถีการบินรอบเกาะและทะเล
        const storkHost = new THREE.Group();

        // โคลนโมเดลนกกระสา
        const storkModel = gltf.scene.clone(true);

        // นกกระสาบินอยู่นอกระยะเงา ไม่ต้องคำนวณเงาตกกระทบเพื่อความลื่นไหล 60 FPS
        storkModel.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = false;
            child.receiveShadow = false;
            if (child.morphTargetInfluences) {
              child.morphTargetInfluences = child.morphTargetInfluences.slice();
            }
            if (child.material) {
              child.material.side = THREE.DoubleSide;
              if (child.material.isMeshStandardMaterial) {
                child.material.roughness = 0.55;
              }
            }
          }
        });

        // สเกลนกกระสาให้ปีกกว้างสง่างาม (~2.4m - 2.6m เมื่อเทียบกับท้องฟ้าและทะเล)
        storkModel.scale.setScalar(0.0125);

        // ใน stork.glb ปากและหัวนกชี้ไปทาง +Z ตามธรรมชาติ จึงไม่ต้องกลับด้าน 180 องศา
        storkModel.rotation.y = 0;

        // ปีกเอียงธรรรมชาติ (Aerodynamic Banking) เอียงปีกเข้าหาศูนย์กลางวงโคจรเกาะ
        storkModel.rotation.z = cfg.bankAngle;

        storkHost.add(storkModel);

        const initAngle = cfg.phase;
        storkHost.position.set(
          Math.cos(initAngle) * cfg.radius,
          cfg.altitude,
          Math.sin(initAngle) * cfg.radius
        );

        if (typeof scene !== 'undefined') {
          scene.add(storkHost);
        }

        // เล่นแอนิเมชันกระพือปีกบินร่อนลมทะเล (storkFly_B by Google Data Arts Team)
        if (gltf.animations && gltf.animations.length > 0) {
          const mixer = new THREE.AnimationMixer(storkModel);
          skyCrittersMixers.push(mixer);
          const flyClip = gltf.animations[0];
          const action = mixer.clipAction(flyClip);
          action.setEffectiveTimeScale(cfg.flapRate);
          action.play();
        }

        activeStorks.push({
          group: storkHost,
          model: storkModel,
          radius: cfg.radius,
          altitude: cfg.altitude,
          speed: cfg.speed,
          phase: cfg.phase,
          bankAngle: cfg.bankAngle,
          index: idx
        });
      });

      console.log(`🪶 Loaded flying storks flock (${STORK_FLOCK_CONFIG.length} birds by Google Data Arts Team) soaring over sea & clouds!`);
    },
    undefined,
    (err) => {
      console.warn(`[SkyCritters] Failed to load stork model: ${modelUrl}`, err);
    }
  );
}

// =============================================================================
// 3. ฟังก์ชันอัปเดตการเคลื่อนไหวใน Render Loop (Update Sky Critters)
// =============================================================================

function updateSkyCritters(delta, elapsedTime) {
  // 1. อัปเดตแอนิเมชัน Morph Target Mixer ทั้งหมด
  for (let i = 0; i < skyCrittersMixers.length; i++) {
    skyCrittersMixers[i].update(delta);
  }

  // 2. อัปเดตผีเสื้อบินวนรอบพุ่มไม้
  for (let i = 0; i < activeButterflies.length; i++) {
    const bf = activeButterflies[i];
    const angle = elapsedTime * bf.speed + bf.phase;

    // พิกัดวงโคจรรอบพุ่มไม้ปัจจุบัน
    const curX = bf.center.x + Math.cos(angle) * bf.radius;
    const curZ = bf.center.z + Math.sin(angle) * bf.radius;
    const groundY = (typeof getTerrainHeight === 'function')
      ? getTerrainHeight(curX, curZ)
      : 0;
    const bobbing = Math.sin(elapsedTime * bf.bobSpeed + bf.wobblePhase) * bf.bobAmp;
    const curY = groundY + bf.baseHeight + bobbing;

    // พิกัดเป้าหมายถัดไปเพื่อคำนวณเวกเตอร์ทิศทางการบินไปข้างหน้า
    const nextAngle = angle + 0.05;
    const nextX = bf.center.x + Math.cos(nextAngle) * bf.radius;
    const nextZ = bf.center.z + Math.sin(nextAngle) * bf.radius;
    const nextGroundY = (typeof getTerrainHeight === 'function')
      ? getTerrainHeight(nextX, nextZ)
      : 0;
    const nextBobbing = Math.sin(elapsedTime * bf.bobSpeed + bf.wobblePhase + 0.06) * bf.bobAmp;
    const nextY = nextGroundY + bf.baseHeight + nextBobbing;

    bf.group.position.set(curX, curY, curZ);
    bf.group.lookAt(nextX, nextY, nextZ);

    // เอียงตัวพลิ้วไหวเล็กน้อยขณะบินเลี้ยว
    bf.model.rotation.z = Math.sin(elapsedTime * 4.0 + bf.phase) * 0.18;
    bf.model.rotation.x = Math.cos(elapsedTime * 3.0 + bf.phase) * 0.12;
  }

  // 3. อัปเดตฝูงนกกระสาบินวนรอบทะเลตามแนวเมฆ (หันหัวตามทิศทางการบินอย่างแม่นยำ 100%)
  for (let i = 0; i < activeStorks.length; i++) {
    const stork = activeStorks[i];
    const angle = elapsedTime * stork.speed + stork.phase;

    // พิกัดวงกลมปัจจุบันเหนือทะเล
    const curX = Math.cos(angle) * stork.radius;
    const curZ = Math.sin(angle) * stork.radius;
    const waveY = Math.sin(elapsedTime * 0.7 + stork.phase * 2.0) * 0.65;
    const curY = stork.altitude + waveY;

    // พิกัดก้าวถัดไปข้างหน้าตามแนวเส้นรอบวง (Look-ahead Target)
    const nextAngle = angle + 0.03;
    const nextX = Math.cos(nextAngle) * stork.radius;
    const nextZ = Math.sin(nextAngle) * stork.radius;
    const nextWaveY = Math.sin(elapsedTime * 0.7 + stork.phase * 2.0 + 0.021) * 0.65;
    const nextY = stork.altitude + nextWaveY;

    stork.group.position.set(curX, curY, curZ);

    // หันหัวนกตรงไปข้างหน้าตามทิศทางการบิน 100% ไม่บินหันข้างอีกต่อไป
    stork.group.lookAt(nextX, nextY, nextZ);

    // รักษาระดับการเอียงปีกเข้าหาโค้งเกาะอย่างเป็นธรรมชาติ (Aerodynamic Banking)
    stork.model.rotation.z = stork.bankAngle + Math.sin(elapsedTime * 1.2 + stork.phase) * 0.03;
  }
}

// =============================================================================
// 4. เริ่มต้นโหลดโมเดลสิ่งมีชีวิตเวหาและพุ่มไม้
// =============================================================================

function initSkyCritters() {
  const orangeZones = BUTTERFLY_SPAWN_ZONES.filter(z => z.type === 'orange');
  const blueZones = BUTTERFLY_SPAWN_ZONES.filter(z => z.type === 'blue');

  // โหลดผีเสื้อสีส้ม (Orange Butterfly by Google Data Arts Team)
  loadButterflyType('assets/models/butterfly_orange.glb', 'orange', orangeZones);

  // โหลดผีเสื้อสีน้ำเงิน (Blue Butterfly by Google Data Arts Team)
  loadButterflyType('assets/models/butterfly_blue.glb', 'blue', blueZones);

  // โหลดฝูงนกกระสาบินรอบทะเลและก้อนเมฆ (Flying Stork by Google Data Arts Team)
  loadStorkFlock('assets/models/stork.glb');
}

// เริ่มต้นทำงานทันทีเมื่อไฟล์ถูกโหลด
initSkyCritters();
