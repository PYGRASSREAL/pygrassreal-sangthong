// =============================================================================
// PYGRASSREAL SANGTHONG - JINDAMANI WILDLIFE (สัตว์ป่ามนต์จินดามณี: กวาง & วัวป่า)
// เมื่อพระสังข์ร่ายมนต์มหาจินดามณี "เรียกเนื้อเรียกปลา" สัตว์ป่าทั้งหลาย กวางและวัวป่า
// ต่างพากันมาชุมนุมเล็มหญ้า เดินเล่น และวิ่งออกกำลังอย่างมีชีวิตชีวาตามธรรมชาติ
// ระบบ AI เดิน/วิ่ง/เล็มหญ้า พร้อมระบบหลบหลีกต้นไม้ โขดหิน ถ้ำ และไม่ตกน้ำทะเล 100%
// =============================================================================

const wildlifeMixers = [];
const activeWildAnimals = [];
window.activeWildAnimals = activeWildAnimals;

// สถานะพฤติกรรมสัตว์ป่า (Animal Behavioral State Machine)
const WILDLIFE_STATES = {
  GRAZING: 'grazing',  // ก้มเล็มหญ้าอย่างสงบ (Eating)
  IDLE: 'idle',        // ยืนมอง ส่ายหาง ขยับหู (Idle / Idle_2)
  WALKING: 'walking',  // เดินทอดน่องช้าๆ (Walk)
  RUNNING: 'running'   // วิ่งเหยาะๆ / วิ่งเล่นอย่างสง่างาม (Gallop)
};

function transitionAnimalAction(animal, newState, fadeDuration = 0.45) {
  const ai = animal.ai;
  if (!ai || !ai.actions) return;

  ai.state = newState;
  let targetAction = ai.actions.idle;
  let speedTarget = 0;
  let nextTimer = 4.0;

  if (newState === WILDLIFE_STATES.GRAZING) {
    targetAction = ai.actions.eating || ai.actions.idle;
    speedTarget = 0;
    nextTimer = 5.0 + Math.random() * 6.0;
  } else if (newState === WILDLIFE_STATES.IDLE) {
    targetAction = (Math.random() > 0.5 && ai.actions.idle2) ? ai.actions.idle2 : ai.actions.idle;
    speedTarget = 0;
    nextTimer = 3.0 + Math.random() * 4.0;
  } else if (newState === WILDLIFE_STATES.WALKING) {
    targetAction = ai.actions.walk || ai.actions.idle;
    speedTarget = ai.type === 'cow' ? (1.1 + Math.random() * 0.3) : (1.4 + Math.random() * 0.4);
    nextTimer = 4.0 + Math.random() * 5.0;
    pickAnimalHeading(animal);
  } else if (newState === WILDLIFE_STATES.RUNNING) {
    targetAction = ai.actions.gallop || ai.actions.walk || ai.actions.idle;
    speedTarget = ai.type === 'cow' ? (2.8 + Math.random() * 0.5) : (3.8 + Math.random() * 0.8);
    nextTimer = 2.5 + Math.random() * 3.5;
    pickAnimalHeading(animal);
  }

  ai.targetSpeed = speedTarget;
  ai.stateTimer = nextTimer;

  if (ai.currentAction !== targetAction) {
    if (targetAction) {
      targetAction.reset();
      targetAction.setEffectiveTimeScale(
        newState === WILDLIFE_STATES.RUNNING ? 1.15 : (newState === WILDLIFE_STATES.WALKING ? 1.0 : 0.85)
      );
      targetAction.setEffectiveWeight(1);
      if (ai.currentAction) {
        ai.currentAction.crossFadeTo(targetAction, fadeDuration, true);
      }
      targetAction.play();
      ai.currentAction = targetAction;
    }
  }
}

// สุ่มทิศทางการเดินใหม่ โดยหลีกเลี่ยงสิ่งกีดขวางและไม่หลุดออกจากอาณาเขต
function pickAnimalHeading(animal) {
  const ai = animal.ai;
  if (!ai) return;

  const currentPos = animal.position;
  const distFromHome = Math.hypot(currentPos.x - ai.homePos.x, currentPos.z - ai.homePos.z);

  // หากเดินออกนอกรัศมีอาณาเขต ให้หันหัวกลับบ้าน
  if (distFromHome > ai.roamRadius) {
    ai.targetHeading = Math.atan2(ai.homePos.x - currentPos.x, ai.homePos.z - currentPos.z);
    return;
  }

  // หากอยู่ใกล้ขอบเกาะหรือน้ำทะเล ให้หันกลับเข้าหาใจกลางเกาะ (0, 0)
  const distFromCenter = Math.hypot(currentPos.x, currentPos.z);
  if (distFromCenter > 50.0) {
    ai.targetHeading = Math.atan2(-currentPos.x, -currentPos.z) + (Math.random() - 0.5) * 0.5;
    return;
  }

  // สุ่มมุมเดินเบี่ยงจากทิศทางเดิมเล็กน้อยอย่างเป็นธรรมชาติ (-60 ถึง +60 องศา)
  ai.targetHeading = ai.currentHeading + (Math.random() - 0.5) * (Math.PI * 0.65);
}

// สุ่มเปลี่ยนสถานะเมื่อหมดเวลาของแต่ละช่วง (State Machine Picker)
function chooseNextAnimalState(animal) {
  const ai = animal.ai;
  if (!ai) return;

  const roll = Math.random();
  if (ai.state === WILDLIFE_STATES.GRAZING || ai.state === WILDLIFE_STATES.IDLE) {
    // กำลังหยุดอยู่กับที่: 60% เดิน, 25% วิ่งเล่น, 15% สลับกินหญ้า/ยืนพัก
    if (roll < 0.60) {
      transitionAnimalAction(animal, WILDLIFE_STATES.WALKING);
    } else if (roll < 0.85) {
      transitionAnimalAction(animal, WILDLIFE_STATES.RUNNING);
    } else {
      transitionAnimalAction(animal, ai.state === WILDLIFE_STATES.GRAZING ? WILDLIFE_STATES.IDLE : WILDLIFE_STATES.GRAZING);
    }
  } else if (ai.state === WILDLIFE_STATES.WALKING) {
    // กำลังเดิน: 45% ก้มเล็มหญ้า, 30% วิ่งต่อ, 25% หยุดมอง
    if (roll < 0.45) {
      transitionAnimalAction(animal, WILDLIFE_STATES.GRAZING);
    } else if (roll < 0.75) {
      transitionAnimalAction(animal, WILDLIFE_STATES.RUNNING);
    } else {
      transitionAnimalAction(animal, WILDLIFE_STATES.IDLE);
    }
  } else if (ai.state === WILDLIFE_STATES.RUNNING) {
    // กำลังวิ่ง: 70% ชะลอความเร็วเป็นเดิน, 30% หยุดก้มกินหญ้า
    if (roll < 0.70) {
      transitionAnimalAction(animal, WILDLIFE_STATES.WALKING);
    } else {
      transitionAnimalAction(animal, WILDLIFE_STATES.GRAZING);
    }
  }
}

// โหลดโมเดลสัตว์ 3 มิติ และสร้างอินสแตนซ์พร้อมระบบสมองกล AI
function spawnWildAnimal(modelUrl, targetHeight, instances) {
  if (typeof THREE.GLTFLoader === 'undefined') return;
  const loader = new THREE.GLTFLoader();

  loader.load(modelUrl, (gltf) => {
    instances.forEach((inst, idx) => {
      // โคลนโมเดลผ่าน SkeletonUtils เพื่อให้กระดูกแต่ละตัวขยับได้อย่างอิสระ
      let animal;
      if (typeof THREE.SkeletonUtils !== 'undefined' && typeof THREE.SkeletonUtils.clone === 'function') {
        animal = THREE.SkeletonUtils.clone(gltf.scene);
      } else {
        animal = gltf.scene.clone(true);
      }

      const groundY = getTerrainHeight(inst.x, inst.z);
      animal.position.set(inst.x, groundY, inst.z);
      animal.rotation.y = inst.rotY || 0;

      // เปิดเงาตกกระทบและคงสภาพ SkinnedMesh
      animal.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          if (child.isSkinnedMesh) {
            child.frustumCulled = false;
          }
        }
      });

      // ปรับขนาดสเกลโมเดลให้ได้ความสูงจริงตามธรรมชาติ
      animal.updateMatrixWorld(true);
      const bbox = new THREE.Box3().setFromObject(animal);
      const currentH = bbox.max.y - bbox.min.y;
      if (currentH > 0.01) {
        const sf = targetHeight / currentH;
        animal.scale.setScalar(sf * (inst.scaleMul || 1.0));
      }

      // วางตำแหน่งเท้าให้สัมผัสผิวพื้นทรายพอดี ไม่จมและไม่ลอย
      animal.updateMatrixWorld(true);
      const updatedBbox = new THREE.Box3().setFromObject(animal);
      animal.position.y += (groundY - updatedBbox.min.y);

      scene.add(animal);

      // สร้างระบบแอนิเมชันสำหรับสัตว์ตัวนี้
      const mixer = new THREE.AnimationMixer(animal);
      wildlifeMixers.push(mixer);

      const actions = {};
      if (gltf.animations && gltf.animations.length > 0) {
        gltf.animations.forEach((clip) => {
          const lowerName = clip.name.toLowerCase();
          if (lowerName.includes('eat')) actions.eating = mixer.clipAction(clip);
          else if (lowerName.includes('gallop') || lowerName.includes('run')) actions.gallop = mixer.clipAction(clip);
          else if (lowerName.includes('walk')) actions.walk = mixer.clipAction(clip);
          else if (lowerName.includes('idle_2') || lowerName.includes('headlow')) actions.idle2 = mixer.clipAction(clip);
          else if (lowerName.includes('idle')) actions.idle = actions.idle || mixer.clipAction(clip);
        });
      }

      // กำหนดค่าเริ่มต้น Fallback
      actions.idle = actions.idle || Object.values(actions)[0];
      actions.eating = actions.eating || actions.idle;
      actions.walk = actions.walk || actions.idle;
      actions.gallop = actions.gallop || actions.walk;
      actions.idle2 = actions.idle2 || actions.idle;

      // ลงทะเบียนสมองกล AI ประจำตัวสัตว์
      animal.ai = {
        id: `wildlife_${inst.type}_${idx}`,
        type: inst.type,
        state: inst.initialState || WILDLIFE_STATES.GRAZING,
        stateTimer: 3.0 + Math.random() * 5.0,
        currentHeading: inst.rotY || 0,
        targetHeading: inst.rotY || 0,
        speed: 0,
        targetSpeed: 0,
        homePos: new THREE.Vector2(inst.x, inst.z),
        roamRadius: inst.type === 'cow' ? 14.0 : 18.0,
        radius: (inst.type === 'cow' ? 1.05 : 0.75) * (inst.scaleMul || 1.0),
        turnSpeed: 2.2,
        actions: actions,
        currentAction: null
      };

      // ลงทะเบียน Collider 3 มิติ เพื่อให้ระบบฟิสิกส์ป้องกันตัวละครและสัตว์อื่นๆ ชนทะลุ
      if (typeof registerWorldCollider === 'function') {
        animal.collider = registerWorldCollider(
          animal.position.x,
          animal.position.z,
          animal.ai.radius,
          animal.ai.id
        );
      }

      // เริ่มต้นเล่นแอนิเมชันตามสถานะเริ่มต้น
      transitionAnimalAction(animal, animal.ai.state, 0.1);

      activeWildAnimals.push(animal);
    });
  }, undefined, (err) => {
    console.warn('Failed to load wildlife model:', modelUrl, err);
  });
}

// อัปเดตสมองกล AI, ฟิสิกส์การเคลื่อนที่, และการป้องกันการชนต้นไม้/หิน/ถ้ำ ในแต่ละเฟรม 60 FPS
function updateWildlife(delta) {
  // 1. อัปเดต Animation Mixers
  for (let i = 0; i < wildlifeMixers.length; i++) {
    wildlifeMixers[i].update(delta);
  }

  if (activeWildAnimals.length === 0) return;

  const playerPos = (window.charPos || (typeof charPos !== 'undefined' ? charPos : null));

  // 2. อัปเดตการเคลื่อนไหวและระบบ AI ของสัตว์แต่ละตัว
  for (let a = 0; a < activeWildAnimals.length; a++) {
    const animal = activeWildAnimals[a];
    const ai = animal.ai;
    if (!ai) continue;

    // นับเวลาถอยหลังเพื่อเปลี่ยนพฤติกรรม (เดิน, วิ่ง, เล็มหญ้า)
    ai.stateTimer -= delta;
    if (ai.stateTimer <= 0) {
      chooseNextAnimalState(animal);
    }

    // ระบบตอบสนองและป้องกันการชนกับผู้เล่น (Player Proximity & Hard Physical Separation):
    if (playerPos) {
      const dxPlayer = animal.position.x - playerPos.x;
      const dzPlayer = animal.position.z - playerPos.z;
      const distToPlayer = Math.hypot(dxPlayer, dzPlayer);
      const minPlayerDist = ai.radius + 0.45 + 0.15; // 0.45 = charRadius

      // ผลักสัตว์ไม่ให้เดินหรือมุดเข้าไปในตัวละครผู้เล่น (Hard Pushback)
      if (distToPlayer < minPlayerDist) {
        const dist = Math.max(0.0001, distToPlayer);
        const overlap = minPlayerDist - dist;
        animal.position.x += (dxPlayer / dist) * overlap;
        animal.position.z += (dzPlayer / dist) * overlap;
      }

      if (distToPlayer < 3.2) {
        // หันหน้าหนีผู้เล่น
        ai.targetHeading = Math.atan2(dxPlayer, dzPlayer);
        if (ai.state === WILDLIFE_STATES.GRAZING || ai.state === WILDLIFE_STATES.IDLE) {
          transitionAnimalAction(animal, distToPlayer < 2.0 ? WILDLIFE_STATES.RUNNING : WILDLIFE_STATES.WALKING, 0.3);
        }
      }
    }

    // หมุนหัวปรับทิศทางอย่างนุ่มนวล (Smooth Heading Turn)
    let headingDiff = ai.targetHeading - ai.currentHeading;
    while (headingDiff < -Math.PI) headingDiff += Math.PI * 2;
    while (headingDiff > Math.PI) headingDiff -= Math.PI * 2;
    ai.currentHeading += headingDiff * Math.min(1.0, ai.turnSpeed * delta);
    animal.rotation.y = ai.currentHeading;

    // ปรับความเร็วอย่างนุ่มนวล (Smooth Acceleration)
    ai.speed = THREE.MathUtils.lerp(ai.speed, ai.targetSpeed, Math.min(1.0, 3.5 * delta));

    // การเคลื่อนที่ไปข้างหน้า
    if (ai.speed > 0.02) {
      const moveStep = ai.speed * delta;
      const fwdX = Math.sin(ai.currentHeading) * moveStep;
      const fwdZ = Math.cos(ai.currentHeading) * moveStep;

      let nextX = animal.position.x + fwdX;
      let nextZ = animal.position.z + fwdZ;

      // =========================================================================
      // ระบบตรวจจับและป้องกันการชนสิ่งกีดขวางอย่างเข้มงวด 100% (STRICT OBSTACLE AVOIDANCE)
      // ห้ามชนต้นไม้ ถ้ำ หิน กระท่อม แคมป์ไฟ หรือแท่นบูชาหอยสังข์เด็ดขาด
      // =========================================================================
      let collided = false;
      if (window.worldColliders && window.worldColliders.length > 0) {
        for (let c = 0; c < window.worldColliders.length; c++) {
          const col = window.worldColliders[c];
          // ข้าม collider ตัวเอง
          if (col.name && col.name.startsWith('wildlife_')) continue;

          const dx = nextX - col.x;
          const dz = nextZ - col.z;
          // ระยะปลอดภัย = รัศมีสิ่งกีดขวาง + รัศมีตัวสัตว์ + ระยะเผื่อพิเศษ 0.45 เมตร
          const safeDist = col.r + ai.radius + 0.45;
          const distSq = dx * dx + dz * dz;

          if (distSq < safeDist * safeDist) {
            collided = true;
            const dist = Math.sqrt(distSq);
            const normX = dist > 0.0001 ? (dx / dist) : 1;
            const normZ = dist > 0.0001 ? (dz / dist) : 0;

            // ผลักตัวสัตว์ออกจากสิ่งกีดขวางทันที (Hard Pushback)
            nextX = col.x + normX * safeDist;
            nextZ = col.z + normZ * safeDist;

            // หักเลี้ยวทิศทางหนีออกจากสิ่งกีดขวางทันที
            ai.targetHeading = Math.atan2(normX, normZ) + (Math.random() - 0.5) * 0.9;
            ai.currentHeading = ai.targetHeading;
            animal.rotation.y = ai.currentHeading;

            // หากกำลังวิ่ง ให้ชะลอเป็นเดินเพื่อความปลอดภัย
            if (ai.state === WILDLIFE_STATES.RUNNING) {
              transitionAnimalAction(animal, WILDLIFE_STATES.WALKING);
            }
            break;
          }
        }
      }

      // ตรวจสอบการชนกันระหว่างสัตว์ด้วยกันเอง ไม่ให้เดินซ้อนทับกัน (Animal-to-Animal Separation)
      if (!collided) {
        for (let b = 0; b < activeWildAnimals.length; b++) {
          if (a === b) continue;
          const otherAnimal = activeWildAnimals[b];
          if (!otherAnimal || !otherAnimal.ai) continue;

          const adx = nextX - otherAnimal.position.x;
          const adz = nextZ - otherAnimal.position.z;
          const minAnimalDist = ai.radius + otherAnimal.ai.radius + 0.35;
          const aDistSq = adx * adx + adz * adz;

          if (aDistSq < minAnimalDist * minAnimalDist) {
            collided = true;
            const adist = Math.sqrt(aDistSq);
            if (adist > 0.0001) {
              nextX = otherAnimal.position.x + (adx / adist) * minAnimalDist;
              nextZ = otherAnimal.position.z + (adz / adist) * minAnimalDist;
            }
            ai.targetHeading = Math.atan2(adx, adz) + (Math.random() - 0.5) * 0.8;
            break;
          }
        }
      }

      // ตรวจสอบแนวชายหาดและขอบน้ำทะเล (Water & Island Edge Avoidance)
      const terrainHeight = getTerrainHeight(nextX, nextZ);
      const centerDist = Math.hypot(nextX, nextZ);

      if (terrainHeight < -1.40 || centerDist > 55.0) {
        // หากเดินใกล้ขอบน้ำ ให้หันหัวกลับเข้าหาใจกลางเกาะ (0, 0)
        ai.targetHeading = Math.atan2(-animal.position.x, -animal.position.z);
        ai.currentHeading = ai.targetHeading;
        animal.rotation.y = ai.currentHeading;
        collided = true;
      } else if (!collided) {
        animal.position.x = nextX;
        animal.position.z = nextZ;
      }
    }

    // แนบสนิทเท้าบนผิวเนินทรายธรรมชาติอย่างนุ่มนวล
    const currentGroundY = getTerrainHeight(animal.position.x, animal.position.z);
    animal.position.y = THREE.MathUtils.lerp(animal.position.y, currentGroundY, Math.min(1.0, 10.0 * delta));

    // อัปเดตพิกัด Collider ใน worldColliders ให้เคลื่อนที่ตามตัวสัตว์แบบ Real-Time
    if (animal.collider) {
      animal.collider.x = animal.position.x;
      animal.collider.z = animal.position.z;
    }
  }
}

// เริ่มต้นติดตั้งฝูงสัตว์ป่ามนต์จินดามณีในพิกัดพื้นที่โล่ง ปราศจากสิ่งกีดขวาง 100%
function initJindamaniWildlife() {
  // ฝูงกวางป่ามนต์จินดามณี (Deers) - วางในทุ่งโล่งหน้ากระท่อม, สวนมะพร้าว และลานป่า
  const deerSpawns = [
    { type: 'deer', x: 18.0, z: -2.0, rotY: 0.95, initialState: WILDLIFE_STATES.GRAZING, scaleMul: 1.0 },   // ลานโล่งหน้ากระท่อม
    { type: 'deer', x: 15.0, z: -6.5, rotY: -1.15, initialState: WILDLIFE_STATES.WALKING, scaleMul: 0.85 }, // ลูกกวางเดินเล่นข้างๆ
    { type: 'deer', x: 12.0, z: 10.0, rotY: 2.15, initialState: WILDLIFE_STATES.GRAZING, scaleMul: 1.05 },  // ลานกว้างสวนมะพร้าว
    { type: 'deer', x: -14.0, z: -6.0, rotY: 0.55, initialState: WILDLIFE_STATES.IDLE, scaleMul: 0.95 }     // ลานป่าโล่งทางไปถ้ำ
  ];
  spawnWildAnimal('assets/models/deer.glb', 1.25, deerSpawns);

  // ฝูงวัวป่ามนต์จินดามณี (Cows / Bovines) - ย้ายออกจากแนวต้นไม้ มาไว้บนทุ่งหญ้าโล่งหน้ากระท่อมและหาดทราย
  const cowSpawns = [
    { type: 'cow', x: 20.0, z: 4.0, rotY: -0.75, initialState: WILDLIFE_STATES.GRAZING, scaleMul: 1.0 },   // ทุ่งหญ้าโล่งกว้างหน้ากระท่อม (ห่างต้นไม้ 12 ม.)
    { type: 'cow', x: 36.0, z: 20.0, rotY: 1.25, initialState: WILDLIFE_STATES.WALKING, scaleMul: 1.05 }   // ลานทรายกว้างทางไปสะพานเรือนแพ
  ];
  spawnWildAnimal('assets/models/cow.glb', 1.40, cowSpawns);
}

// เริ่มต้นรันระบบสัตว์ป่า
initJindamaniWildlife();
