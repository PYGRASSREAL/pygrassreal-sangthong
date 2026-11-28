// =============================================================================
// PYGRASSREAL SANGTHONG - SMART AI COMPANION (นกขุนทองแสนรู้ & RPG CHAT ENGINE)
// =============================================================================
    // =============================================================================
    // SMART AI COMPANION: นกขุนทองแสนรู้ (The Talking All-Knowing AI Myna Bird)
    // นกคู่ใจป่าเขตร้อน บินติดตามตัวละคร กระพือปีก เอียงตัวตามเลี้ยว และเกาะเคียงข้าง
    // =============================================================================
    const mynaGroup = new THREE.Group();
    mynaGroup.name = 'mynaBird';
    scene.add(mynaGroup);

    const mynaPos = new THREE.Vector3(charPos.x + 0.45, charPos.y + 1.4, charPos.z - 0.2);
    mynaGroup.position.copy(mynaPos);

    // Materials
    const mynaFeatherMat = new THREE.MeshStandardMaterial({
      color: 0x141822, // ขนสีดำขลับประกายเหลือบน้ำเงิน
      metalness: 0.2,
      roughness: 0.45,
      flatShading: true
    });
    const mynaBeakMat = new THREE.MeshStandardMaterial({
      color: 0xff8c00, // ปากสีส้มทองสดใส
      metalness: 0.1,
      roughness: 0.35,
      flatShading: true
    });
    const mynaWattleMat = new THREE.MeshStandardMaterial({
      color: 0xffd700, // เหนียงแก้มสีเหลืองทอง (เอกลักษณ์นกขุนทอง)
      metalness: 0.15,
      roughness: 0.4,
      flatShading: true
    });
    const mynaWingWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xffffff, // แถบขาวคาดปีก
      roughness: 0.5,
      flatShading: true
    });
    const mynaEyeMat = new THREE.MeshBasicMaterial({ color: 0x050505 });
    const mynaEyeHighlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const mynaLegMat = new THREE.MeshStandardMaterial({
      color: 0xffa000, // ขานกสีเหลืองอมส้ม
      roughness: 0.5,
      flatShading: true
    });

    // 1. ลำตัว (Torso)
    const bodyGeo = new THREE.DodecahedronGeometry(0.18, 1);
    const bodyMesh = new THREE.Mesh(bodyGeo, mynaFeatherMat);
    bodyMesh.scale.set(0.9, 1.0, 1.3);
    bodyMesh.castShadow = true;
    mynaGroup.add(bodyMesh);

    // 2. หัว (Head)
    const headGeo = new THREE.DodecahedronGeometry(0.12, 1);
    const headMesh = new THREE.Mesh(headGeo, mynaFeatherMat);
    headMesh.position.set(0, 0.14, 0.15);
    headMesh.castShadow = true;
    mynaGroup.add(headMesh);

    // 3. ปากนกขุนทอง (Beak)
    const beakGeo = new THREE.ConeGeometry(0.045, 0.14, 5);
    const beakMesh = new THREE.Mesh(beakGeo, mynaBeakMat);
    beakMesh.rotation.x = Math.PI / 2;
    beakMesh.position.set(0, 0.12, 0.28);
    beakMesh.castShadow = true;
    mynaGroup.add(beakMesh);

    // 4. เหนียงแก้มสีเหลืองทองและดวงตาสองข้าง
    [-1, 1].forEach((side) => {
      const wattleGeo = new THREE.BoxGeometry(0.04, 0.05, 0.08);
      const wattleMesh = new THREE.Mesh(wattleGeo, mynaWattleMat);
      wattleMesh.position.set(side * 0.12, 0.12, 0.12);
      mynaGroup.add(wattleMesh);

      const eyeGeo = new THREE.SphereGeometry(0.022, 6, 6);
      const eyeMesh = new THREE.Mesh(eyeGeo, mynaEyeMat);
      eyeMesh.position.set(side * 0.11, 0.16, 0.18);
      mynaGroup.add(eyeMesh);

      const dotGeo = new THREE.SphereGeometry(0.007, 4, 4);
      const dotMesh = new THREE.Mesh(dotGeo, mynaEyeHighlightMat);
      dotMesh.position.set(side * 0.118, 0.168, 0.198);
      mynaGroup.add(dotMesh);
    });

    // 5. ปีกซ้ายและปีกขวาที่กระพือได้จริง (Articulated Wings for Flapping)
    const wingLPivot = new THREE.Group();
    wingLPivot.position.set(-0.16, 0.06, 0.0);
    mynaGroup.add(wingLPivot);

    const wingGeo = new THREE.BufferGeometry();
    const wingVertices = new Float32Array([
      0.0, 0.0, 0.0,
      -0.32, 0.02, 0.06,
      -0.12, -0.02, -0.22,
      -0.32, 0.02, 0.06,
      -0.45, 0.01, -0.12,
      -0.12, -0.02, -0.22,
    ]);
    wingGeo.setAttribute('position', new THREE.BufferAttribute(wingVertices, 3));
    wingGeo.computeVertexNormals();

    const wingLMesh = new THREE.Mesh(wingGeo, mynaFeatherMat);
    wingLMesh.castShadow = true;
    wingLPivot.add(wingLMesh);

    const stripeLGeo = new THREE.BoxGeometry(0.08, 0.01, 0.1);
    const stripeLMesh = new THREE.Mesh(stripeLGeo, mynaWingWhiteMat);
    stripeLMesh.position.set(-0.22, 0.01, -0.06);
    wingLPivot.add(stripeLMesh);

    // ปีกขวา
    const wingRPivot = new THREE.Group();
    wingRPivot.position.set(0.16, 0.06, 0.0);
    mynaGroup.add(wingRPivot);

    const wingRGeo = new THREE.BufferGeometry();
    const wingRVertices = new Float32Array([
      0.0, 0.0, 0.0,
      0.12, -0.02, -0.22,
      0.32, 0.02, 0.06,
      0.32, 0.02, 0.06,
      0.12, -0.02, -0.22,
      0.45, 0.01, -0.12,
    ]);
    wingRGeo.setAttribute('position', new THREE.BufferAttribute(wingRVertices, 3));
    wingRGeo.computeVertexNormals();

    const wingRMesh = new THREE.Mesh(wingRGeo, mynaFeatherMat);
    wingRMesh.castShadow = true;
    wingRPivot.add(wingRMesh);

    const stripeRGeo = new THREE.BoxGeometry(0.08, 0.01, 0.1);
    const stripeRMesh = new THREE.Mesh(stripeRGeo, mynaWingWhiteMat);
    stripeRMesh.position.set(0.22, 0.01, -0.06);
    wingRPivot.add(stripeRMesh);

    // 6. หางนก (Tail)
    const tailGeo = new THREE.BufferGeometry();
    const tailVertices = new Float32Array([
      -0.08, 0.0, -0.14,
      0.08, 0.0, -0.14,
      0.0, -0.02, -0.36
    ]);
    tailGeo.setAttribute('position', new THREE.BufferAttribute(tailVertices, 3));
    tailGeo.computeVertexNormals();
    const tailMesh = new THREE.Mesh(tailGeo, mynaFeatherMat);
    tailMesh.castShadow = true;
    mynaGroup.add(tailMesh);

    // 7. ขานก (Little Claws)
    [-0.06, 0.06].forEach((cx) => {
      const legGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.08, 4);
      const legMesh = new THREE.Mesh(legGeo, mynaLegMat);
      legMesh.position.set(cx, -0.18, 0.02);
      mynaGroup.add(legMesh);
    });

    // 8. ละอองแสง AI อัจฉริยะ (Subtle AI Wisdom Halo)
    const haloGeo = new THREE.RingGeometry(0.24, 0.28, 16);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xffd700,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    haloMesh.rotation.x = Math.PI / 2;
    haloMesh.position.y = -0.15;
    mynaGroup.add(haloMesh);

    // ระบบรองรับโมเดลนก 3D GLTF จากภายนอก (เช่น Flying Parrot: parrot.glb จาก Poly Pizza)
    let birdCustomMixer = null;
    let birdCustomModel = null;

    if (typeof THREE.GLTFLoader !== 'undefined') {
      const birdLoader = new THREE.GLTFLoader();
      birdLoader.load(
        'assets/models/parrot.glb',
        (gltf) => {
          birdCustomModel = gltf.scene;
          birdCustomModel.scale.setScalar(0.007); // สเกลขนาด 60 ซม. พอเหมาะเป็นสหายเคียงข้าง
          birdCustomModel.rotation.y = Math.PI; // หันหน้าไปข้างหน้าตามทิศทางการบิน
          birdCustomModel.position.set(0, -0.05, 0);
          birdCustomModel.traverse((child) => {
            if (child.isMesh) {
              child.castShadow = true;
              child.receiveShadow = true;
            }
          });

          // ตรวจจับและเล่นแอนิเมชันปีกบินจริง (parrot_A โดย Google Data Arts Team)
          if (gltf.animations && gltf.animations.length > 0) {
            birdCustomMixer = new THREE.AnimationMixer(birdCustomModel);
            const flyAction = birdCustomMixer.clipAction(gltf.animations[0]);
            flyAction.play();
          }

          // ซ่อนชิ้นส่วนรูปทรงจำลองเดิมทั้งหมด เพื่อแสดงผลโมเดลนกแก้ว 3D บินได้จริงของ Google Data Arts Team
          mynaGroup.children.forEach((c) => {
            if (c !== birdCustomModel) c.visible = false;
          });
          mynaGroup.add(birdCustomModel);
          console.log('🦜 Loaded Flying Parrot by Google Data Arts Team (parrot.glb) successfully!');
        },
        undefined,
        (err) => {
          console.warn('Procedural bird fallback:', err);
        }
      );
    }

    // Logic การบินและติดตามตัวละครแบบ Smart Companion AI
    // (บินตรงๆ ไม่เอียง, ไม่วาป ค่อยๆ บินไปหาอย่างช้าๆ, ตัวละครวิ่งนำไปก่อนได้ไกลแล้วค่อยบินตาม, หันหน้าเข้าหาตัวละครเสมอ)
    let mynaFlightTime = 0;
    let isBirdFollowing = false;
    const birdAnchorPos = new THREE.Vector3(charPos.x + 1.25, charPos.y + 1.45, charPos.z + 0.35);
    const mynaTargetPos = new THREE.Vector3();
    const mynaLookTarget = new THREE.Vector3();

    function updateMynaBird(delta, isMoving) {
      mynaFlightTime += delta;

      // เวกเตอร์ทิศทางหน้าและด้านขวาของตัวละคร
      const charFacing = new THREE.Vector3(
        Math.sin(charGroup.rotation.y),
        0,
        Math.cos(charGroup.rotation.y)
      );
      const charRight = new THREE.Vector3(-charFacing.z, 0, charFacing.x);

      // ระยะห่างในแนวราบ XZ ระหว่างนกกับตัวละคร
      const dx = charPos.x - mynaGroup.position.x;
      const dz = charPos.z - mynaGroup.position.z;
      const distToChar = Math.hypot(dx, dz);

      // =============================================================================
      // BIRD MOVEMENT STATE MACHINE:
      // ไม่ผูกกับปุ่ม Shift และไม่บินไปพร้อมกับ Shift - ตัวละครวิ่งนำลิ่วไปก่อนได้
      // นกจะเริ่มบินตามก็ต่อเมื่อตัวละครวิ่งทิ้งระยะห่างออกไปไกลแล้วจริง (> 4.8 ม.)
      // =============================================================================
      if (distToChar > 4.8) {
        // เมื่อตัวละครวิ่งนำหน้าทิ้งห่างไปไกลกว่า 4.8 ม. นกถึงจะเพิ่งเริ่มบินตาม
        isBirdFollowing = true;
      } else if (distToChar <= 1.35 || (!isMoving && distToChar <= 2.2)) {
        // เมื่อนกบินตามมาถึงระยะใกล้ (1.2 - 1.35 ม.) หรือตัวละครหยุดวิ่ง นกจะหยุดบินตาม
        if (isBirdFollowing) {
          isBirdFollowing = false;
          birdAnchorPos.copy(mynaGroup.position);
        }
      }

      if (isBirdFollowing) {
        // โหมดค่อยๆ บินตามอย่างช้าๆ (Slow Graceful Follow Flight - ไม่วาป):
        // ตำแหน่งเป้าหมายอยู่เคียงข้างตัวละครระยะ 1.25 ม. ไม่ทับตัวละคร
        const hoverBob = Math.sin(mynaFlightTime * 3.0) * 0.08;
        mynaTargetPos.copy(charPos)
          .addScaledVector(charRight, 1.25)
          .addScaledVector(charFacing, 0.35);
        mynaTargetPos.y = charPos.y + 1.45 + hoverBob;

        // ค่อยๆ บินตรงไปหาตัวละครอย่างช้าๆ นุ่มนวล ด้วยความเร็วสม่ำเสมอ 2.8 ม./วินาที (ไม่วาปเด็ดขาด)
        const toTarget = new THREE.Vector3().subVectors(mynaTargetPos, mynaGroup.position);
        const distToTarget = toTarget.length();
        if (distToTarget > 0.02) {
          toTarget.normalize();
          const moveStep = Math.min(distToTarget, 2.8 * delta);
          mynaGroup.position.addScaledVector(toTarget, moveStep);
        }

        // อัปเดตโครงกระดูก Animation ปีกนกกระพือช้าๆ เป็นธรรมชาติ
        if (birdCustomMixer) {
          birdCustomMixer.timeScale = 0.85; // บินด้วยจังหวะปีกสม่ำเสมอสบายๆ
          birdCustomMixer.update(delta);
        }

        const flapAngle = Math.sin(mynaFlightTime * 14.0) * 0.45;
        wingLPivot.rotation.z = flapAngle;
        wingRPivot.rotation.z = -flapAngle;

        birdAnchorPos.copy(mynaGroup.position);
      } else {
        // โหมดลอยตัวรอคอยอย่างสงบ (Stationary Hover Mode): ไม่บินตามติดตัว
        // ลอยตัวนิ่งๆ อยู่กับที่ ขยับขึ้นลงเบาๆ ตามลมชายทะเล
        const gentleBob = Math.sin(mynaFlightTime * 1.6) * 0.06;
        mynaGroup.position.x = THREE.MathUtils.lerp(mynaGroup.position.x, birdAnchorPos.x, 0.05);
        mynaGroup.position.z = THREE.MathUtils.lerp(mynaGroup.position.z, birdAnchorPos.z, 0.05);
        
        let groundBelow = charPos.y;
        if (typeof getTerrainHeight === 'function') {
          groundBelow = getTerrainHeight(mynaGroup.position.x, mynaGroup.position.z);
        }
        const targetHoverY = Math.max(charPos.y + 1.40, groundBelow + 1.50) + gentleBob;
        mynaGroup.position.y = THREE.MathUtils.lerp(mynaGroup.position.y, targetHoverY, 0.08);

        // แอนิเมชันปีกกระพือช้าๆ ผ่อนคลาย
        if (birdCustomMixer) {
          birdCustomMixer.timeScale = 0.40;
          birdCustomMixer.update(delta);
        }

        const idleFlap = (Math.sin(mynaFlightTime * 0.8) > 0.94) ? Math.sin(mynaFlightTime * 12.0) * 0.25 : 0.06;
        wingLPivot.rotation.z = THREE.MathUtils.lerp(wingLPivot.rotation.z, idleFlap, 0.15);
        wingRPivot.rotation.z = THREE.MathUtils.lerp(wingRPivot.rotation.z, -idleFlap, 0.15);
      }

      // =============================================================================
      // หันหน้ามองเข้าหาคาแร็คเตอร์เสมอ และ "บินตรงๆ ไม่ใช่บินเอียง":
      // 1. หมุนเฉพาะแกน Y ในแนวราบ (Yaw) 360 องศา ให้หัวและจะงอยปากนกชี้ตรงเข้าหาตัวละคร
      // 2. แกน X (Pitch) = 0 และแกน Z (Roll) = 0 เพื่อให้ตัวนกและปีกขนานกับพื้นดินเสมอ ไม่บินเอียง
      // =============================================================================
      const currentRotY = mynaGroup.rotation.y;
      const targetRotY = Math.atan2(dx, dz) + Math.PI; // กลับด้าน 180 องศาให้หัวนกหันเข้าหาตัวละคร

      let diffRotY = targetRotY - currentRotY;
      while (diffRotY < -Math.PI) diffRotY += Math.PI * 2;
      while (diffRotY > Math.PI) diffRotY -= Math.PI * 2;
      mynaGroup.rotation.y += diffRotY * Math.min(1.0, 6.0 * delta);

      // บินตรงๆ ขนานระนาบพื้นโลก ไม่เอียงปีก ไม่ก้มเงยผิดธรรมชาติ
      mynaGroup.rotation.x = 0;
      mynaGroup.rotation.z = 0;

      // ป้องกันนกขุนทองบินมุดทะลุโขดหินหรือลำต้นไม้ (Bird Obstacle Avoidance)
      if (window.worldColliders && window.worldColliders.length > 0) {
        const birdRadius = 0.35;
        for (let i = 0; i < window.worldColliders.length; i++) {
          const col = window.worldColliders[i];
          const dx = mynaGroup.position.x - col.x;
          const dz = mynaGroup.position.z - col.z;
          const minDist = col.r + birdRadius;
          const distSq = dx * dx + dz * dz;
          if (distSq < minDist * minDist) {
            const dist = Math.sqrt(distSq);
            if (dist > 0.0001) {
              const overlap = minDist - dist;
              mynaGroup.position.x += (dx / dist) * overlap;
              mynaGroup.position.z += (dz / dist) * overlap;
            }
            // บินยกเพดานบินสูงขึ้นเมื่อเฉียดแนวโขดหิน
            mynaGroup.position.y = Math.max(mynaGroup.position.y, charPos.y + 2.3);
          }
        }
      }

      // ออร่าเรืองแสงหมุนเบาๆ
      haloMesh.rotation.z += 0.02;

      // แอนิเมชันตีลังกาผาดโผนของนกขุนทอง
      if (mynaAcrobaticTimer > 0) {
        mynaAcrobaticTimer -= delta;
        mynaGroup.rotation.x += delta * 12.0; // หมุนตีลังกา 360 องศา
        mynaGroup.position.y += Math.sin((1.2 - mynaAcrobaticTimer) / 1.2 * Math.PI) * 0.06;
        wingLPivot.rotation.z = Math.sin(mynaFlightTime * 35.0) * 0.9;
        wingRPivot.rotation.z = -Math.sin(mynaFlightTime * 35.0) * 0.9;
      }

      // อัปเดตตำแหน่ง Speech Bubble ลอยเหนือหัวตัวละครและนกขุนทองในพิกัด 3 มิติ
      updateFloatingBubbles(delta);
    }

    // =============================================================================
    // AI MYNA BIRD INTERACTIVE CHAT ENGINE (ระบบสนทนาและโต้ตอบอัจฉริยะกับนกขุนทอง)
    // =============================================================================
    let mynaAcrobaticTimer = 0;
    let charBubbleTimer = 0;
    let mynaBubbleTimer = 0;
    const charBubbleProj = new THREE.Vector3();
    const mynaBubbleProj = new THREE.Vector3();
    let mynaAudioCtx = null;

    // จำลองเสียงร้องจิ๊บๆ น่ารักของนกขุนทองด้วย Web Audio API
    function playBirdChirp() {
      try {
        if (!mynaAudioCtx) {
          mynaAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (mynaAudioCtx.state === 'suspended') {
          mynaAudioCtx.resume();
        }
        const now = mynaAudioCtx.currentTime;
        const osc = mynaAudioCtx.createOscillator();
        const gain = mynaAudioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(2600, now);
        osc.frequency.exponentialRampToValueAtTime(3800, now + 0.07);
        osc.frequency.exponentialRampToValueAtTime(2900, now + 0.15);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain);
        gain.connect(mynaAudioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.23);
      } catch (e) {
        // Audio Context block หรือไม่มีเสียง ให้ทำงานต่อไปได้ปกติ
      }
    }

    // สั่งให้นกขุนทองบินตีลังกาโชว์ความสามารถ
    function triggerMynaAcrobatics(duration = 1.2) {
      mynaAcrobaticTimer = duration;
    }

    // อัปเดตพิกัด 3D สู่หน้าจอ 2D สำหรับ Speech Bubble พร้อมระบบป้องกันการทับซ้อน (Anti-Collision Separation)
    function updateFloatingBubbles(delta) {
      if (typeof camera === 'undefined' || !window.is3DActive) return;

      const charElem = document.getElementById('char-floating-bubble');
      const mynaElem = document.getElementById('myna-floating-bubble');

      let charSx = null, charSy = null;
      let mynaSx = null, mynaSy = null;

      // 1. คำนวณพิกัดบอลลูนข้อความบนหัวตัวละครผู้เล่น (Character Speech Bubble)
      if (charElem && charBubbleTimer > 0) {
        charBubbleTimer -= delta;
        charBubbleProj.copy(charGroup.position);
        charBubbleProj.x -= 0.05; // วางตรงเหนือศีรษะพอดี
        charBubbleProj.y += 1.48; // ยกพ้นปลายผมฟูของพระสังข์ทองเล็กน้อยกำลังสวย
        charBubbleProj.project(camera);

        if (charBubbleProj.z < 1.0) {
          charSx = (charBubbleProj.x * 0.5 + 0.5) * window.innerWidth;
          charSy = (-(charBubbleProj.y * 0.5) + 0.5) * window.innerHeight;
        }
      }

      // 2. คำนวณพิกัดบอลลูนข้อความบนหัวนกขุนทอง (Myna Bird Speech Bubble)
      if (mynaElem && mynaBubbleTimer > 0) {
        mynaBubbleTimer -= delta;
        mynaBubbleProj.copy(mynaGroup.position);
        mynaBubbleProj.x += 0.14; // เยื้องขวาเล็กน้อยพอดีตัวนก
        mynaBubbleProj.y += 0.34; // ลอยชิดเหนือตัวนกขุนทอง ไม่ห่างเกินไป
        mynaBubbleProj.project(camera);

        if (mynaBubbleProj.z < 1.0) {
          mynaSx = (mynaBubbleProj.x * 0.5 + 0.5) * window.innerWidth;
          mynaSy = (-(mynaBubbleProj.y * 0.5) + 0.5) * window.innerHeight;
        }
      }

      // 3. ระบบแยกบอลลูนข้อความแบบ Real-time (Screen-Space Anti-Collision Solver)
      // หากบอลลูนทั้งสองเปิดอยู่พร้อมกันและอยู่ในระยะซ้อนทับกัน ให้แยกตำแหน่งไม่ให้บังกันเด็ดขาด
      if (charSx !== null && mynaSx !== null) {
        const dx = mynaSx - charSx;
        const dy = mynaSy - charSy;
        // หากอยู่ในกรอบเสี่ยงต่อการบดบังทับซ้อน (|dx| < 230px, |dy| < 65px)
        if (Math.abs(dx) < 230 && Math.abs(dy) < 65) {
          // ดันบอลลูนของนกขุนทองให้ลอยสูงขึ้นและฉีกไปทางขวา ไม่ให้บังตัวละครและบอลลูนผู้เล่น
          mynaSy = charSy - 58;
          if (Math.abs(dx) < 90) {
            mynaSx = charSx + (dx >= 0 ? 90 : -90);
          }
        }
      }

      // 4. แสดงผลบนหน้าจอ DOM
      if (charElem) {
        if (charSx !== null) {
          charElem.style.left = `${charSx}px`;
          charElem.style.top = `${charSy}px`;
          charElem.classList.add('active');
        } else {
          charElem.classList.remove('active');
        }
      }

      if (mynaElem) {
        if (mynaSx !== null) {
          mynaElem.style.left = `${mynaSx}px`;
          mynaElem.style.top = `${mynaSy}px`;
          mynaElem.classList.add('active');
        } else {
          mynaElem.classList.remove('active');
        }
      }
    }

    // แสดงข้อความคำพูดลอยเหนือหัวตัวละครผู้เล่น (ลอยค้าง 2.8 วินาที เพื่อให้สนทนาลื่นไหล ไม่ค้างซ้อนนาน)
    function showCharFloatingBubble(text) {
      const textElem = document.getElementById('char-bubble-text');
      if (textElem) {
        textElem.textContent = text;
      }
      charBubbleTimer = 2.8;
    }

    // แสดงข้อความคำพูดลอยเหนือหัวนกขุนทอง (ลอยค้าง 5.0 วินาที แล้วค่อยๆ จางหายไป)
    function showMynaFloatingBubble(text) {
      const textElem = document.getElementById('myna-bubble-text');
      if (textElem) {
        textElem.textContent = text;
      }
      mynaBubbleTimer = 5.0;
    }
