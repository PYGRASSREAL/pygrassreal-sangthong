// =============================================================================
// PYGRASSREAL SANGTHONG - MATCHANU SUMMON & DISAPPEAR VFX ENGINE
// Summon Circle, Flower-Light Vortex, Disappear Burst, Selection Ring Pulse
// Depends on: scene3d.js (scene), character.js (optional getFlowerParticleTexture)
// =============================================================================
(function () {
  let summonSparkTexture = null;
  let localFlowerTexture = null;

  function getSummonSparkTexture() {
    if (summonSparkTexture) return summonSparkTexture;
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 32;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(16, 16, 1, 16, 16, 16);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.4, 'rgba(255,255,255,0.8)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 32, 32);
    summonSparkTexture = new THREE.CanvasTexture(c);
    return summonSparkTexture;
  }

  function getSummonFlowerTexture() {
    if (typeof window.getFlowerParticleTexture === 'function') {
      return window.getFlowerParticleTexture();
    }
    if (localFlowerTexture) return localFlowerTexture;
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const g = c.getContext('2d');
    g.translate(32, 32);
    for (let i = 0; i < 5; i++) {
      g.save();
      g.rotate((i / 5) * Math.PI * 2);
      g.fillStyle = 'rgba(255,255,255,0.95)';
      g.beginPath();
      g.ellipse(0, -15, 7.5, 12, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    g.fillStyle = '#ffd700';
    g.beginPath();
    g.arc(0, 0, 5.5, 0, Math.PI * 2);
    g.fill();
    localFlowerTexture = new THREE.CanvasTexture(c);
    return localFlowerTexture;
  }

  function createPlacementLights() {
    const group = new THREE.Group();
    const elapsed = { value: 0 };
    const vertexShader = `
      varying vec2 lightUv;
      void main() {
        lightUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.ShaderMaterial({
      uniforms: { elapsed },
      vertexShader,
      fragmentShader: `
        varying vec2 lightUv;
        uniform float elapsed;
        void main() {
          float radius = length(lightUv - 0.5) * 2.0;
          float inner = exp(-pow(abs(radius - 0.45) * 36.0, 2.0));
          float outer = exp(-pow(abs(radius - 0.78) * 48.0, 2.0));
          float phase = fract(elapsed * 0.65);
          float wave = exp(-pow(abs(radius - mix(0.12, 0.99, phase)) * 24.0, 2.0)) * sin(phase * 3.14159);
          float glow = (1.0 - smoothstep(0.0, 0.92, radius)) * (0.27 + 0.07 * sin(elapsed * 3.0));
          float core = 1.0 - smoothstep(0.0, 0.12, radius);
          vec3 color = mix(vec3(0.98, 0.52, 0.04), vec3(1.0, 0.95, 0.66), max(core, wave));
          gl_FragColor = vec4(color, clamp(glow + inner * 0.69 + outer * 0.9 + wave * 0.74 + core, 0.0, 1.0));
        }
      `,
      transparent: true,
      depthWrite: false
    }));
    ground.rotation.x = -Math.PI / 2;
    group.add(ground);

    const beamGeometry = new THREE.PlaneGeometry(1.15, 2.7);
    const beamMaterial = new THREE.ShaderMaterial({
      uniforms: { elapsed },
      vertexShader,
      fragmentShader: `
        varying vec2 lightUv;
        uniform float elapsed;
        void main() {
          float height = lightUv.y;
          float width = mix(0.92, 0.34, height);
          float edge = abs(lightUv.x * 2.0 - 1.0) / width;
          float falloff = (1.0 - smoothstep(0.0, 1.0, edge)) * (1.0 - smoothstep(0.12, 1.0, height));
          float streak = pow(0.5 + 0.5 * cos(height * 19.0 - elapsed * 5.0), 5.0);
          vec3 color = mix(vec3(1.0, 0.59, 0.14), vec3(0.65, 0.9, 1.0), height);
          gl_FragColor = vec4(color, falloff * (0.38 + streak * 0.28));
        }
      `,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    for (const angle of [0, Math.PI / 2]) {
      const beam = new THREE.Mesh(beamGeometry, beamMaterial);
      beam.position.y = 1.35;
      beam.rotation.y = angle;
      group.add(beam);
    }

    const sparkCount = 34;
    const positions = new THREE.BufferAttribute(new Float32Array(sparkCount * 3), 3);
    positions.setUsage(THREE.DynamicDrawUsage);
    const colors = new THREE.BufferAttribute(new Float32Array(sparkCount * 3), 3);
    const gold = new THREE.Color(0xffcb57);
    const cyan = new THREE.Color(0xa5f3fc);
    for (let i = 0; i < sparkCount; i++) {
      (i % 5 === 0 ? cyan : gold).toArray(colors.array, i * 3);
    }
    const sparkGeometry = new THREE.BufferGeometry();
    sparkGeometry.setAttribute('position', positions);
    sparkGeometry.setAttribute('color', colors);
    const sparks = new THREE.Points(sparkGeometry, new THREE.PointsMaterial({
      map: getSummonSparkTexture(),
      size: 0.14,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    }));
    sparks.frustumCulled = false;
    group.add(sparks);

    function update(delta) {
      elapsed.value += delta;
      for (let i = 0; i < sparkCount; i++) {
        const height = (i / sparkCount + elapsed.value * (0.30 + (i % 4) * 0.06)) % 1;
        const angle = i * 2.4 + elapsed.value * 2.1 + height * 2.8;
        const radius = 0.2 + (1 - height) * (0.28 + (i % 7) * 0.17);
        positions.setXYZ(i, Math.cos(angle) * radius, 0.06 + height * 2.5, Math.sin(angle) * radius);
      }
      positions.needsUpdate = true;
    }

    update(0);
    return { group, update };
  }

  /**
   * Builds the golden altar ring and flower-light vortex particles for a summoned model.
   */
  function createSummoningCircleFor(itemWarpGroup = null) {
    const circleGroup = new THREE.Group();
    circleGroup.position.y = 0.02;

    const innerRingGeo = new THREE.RingGeometry(1.2, 1.3, 48);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: 0xffd700,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.65
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = -Math.PI / 2;
    circleGroup.add(innerRing);
    circleGroup.userData.innerRing = innerRing;

    const targetWarpGroup = itemWarpGroup || new THREE.Group();
    circleGroup.add(targetWarpGroup);

    const pillarGeo = new THREE.CylinderGeometry(0.45, 0.95, 4.4, 24, 1, true);
    const pillarMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.30,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const pillarMesh = new THREE.Mesh(pillarGeo, pillarMat);
    pillarMesh.position.y = 2.2;
    targetWarpGroup.add(pillarMesh);

    const glowGeo = new THREE.SphereGeometry(0.65, 16, 16);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xfde68a,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const glowMesh = new THREE.Mesh(glowGeo, glowMat);
    glowMesh.position.y = 1.0;
    targetWarpGroup.add(glowMesh);

    const swGeo = new THREE.RingGeometry(0.1, 0.32, 36);
    const swMat = new THREE.MeshBasicMaterial({
      color: 0xffd700,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.60,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const swMesh = new THREE.Mesh(swGeo, swMat);
    swMesh.rotation.x = -Math.PI / 2;
    swMesh.position.y = 0.03;
    targetWarpGroup.add(swMesh);

    const flowerCount = 64;
    const fGeo = new THREE.BufferGeometry();
    const fPos = new Float32Array(flowerCount * 3);
    const fCol = new Float32Array(flowerCount * 3);
    const fVel = new Float32Array(flowerCount * 3);
    const cHibiscus = new THREE.Color(0xf43f5e);
    const cLotus = new THREE.Color(0xf472b6);
    const cGold = new THREE.Color(0xfbbf24);
    const cIvory = new THREE.Color(0xfff1f2);

    for (let i = 0; i < flowerCount; i++) {
      const a = (i / flowerCount) * Math.PI * 2 + Math.random() * 0.5;
      const r = 0.25 + Math.random() * 0.85;
      fPos[i * 3] = Math.cos(a) * r;
      fPos[i * 3 + 1] = 0.1 + Math.random() * 0.6;
      fPos[i * 3 + 2] = Math.sin(a) * r;

      const outSpd = 0.8 + Math.random() * 1.4;
      fVel[i * 3] = Math.cos(a) * outSpd - Math.sin(a) * 0.8;
      fVel[i * 3 + 1] = 1.4 + Math.random() * 2.0;
      fVel[i * 3 + 2] = Math.sin(a) * outSpd + Math.cos(a) * 0.8;

      const roll = Math.random();
      const c = roll < 0.36 ? cHibiscus : (roll < 0.70 ? cLotus : (roll < 0.90 ? cGold : cIvory));
      fCol[i * 3] = c.r;
      fCol[i * 3 + 1] = c.g;
      fCol[i * 3 + 2] = c.b;
    }
    fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
    fGeo.setAttribute('color', new THREE.BufferAttribute(fCol, 3));
    const fMat = new THREE.PointsMaterial({
      size: 0.44,
      map: getSummonFlowerTexture(),
      vertexColors: true,
      transparent: true,
      opacity: 0.96,
      alphaTest: 0.05,
      depthWrite: false,
      blending: THREE.NormalBlending
    });
    const flowerPoints = new THREE.Points(fGeo, fMat);
    targetWarpGroup.add(flowerPoints);

    const sparkCount = 56;
    const sGeo = new THREE.BufferGeometry();
    const sPos = new Float32Array(sparkCount * 3);
    const sCol = new Float32Array(sparkCount * 3);
    const sVel = new Float32Array(sparkCount * 3);
    const cCyan = new THREE.Color(0x38bdf8);
    const cSparkGold = new THREE.Color(0xffd700);
    const cWhite = new THREE.Color(0xffffff);

    for (let i = 0; i < sparkCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.15 + Math.random() * 0.95;
      sPos[i * 3] = Math.cos(a) * r;
      sPos[i * 3 + 1] = 0.05 + Math.random() * 0.9;
      sPos[i * 3 + 2] = Math.sin(a) * r;

      const outSpd = 0.6 + Math.random() * 1.5;
      sVel[i * 3] = Math.cos(a) * outSpd + Math.sin(a) * 1.0;
      sVel[i * 3 + 1] = 1.6 + Math.random() * 2.4;
      sVel[i * 3 + 2] = Math.sin(a) * outSpd - Math.cos(a) * 1.0;

      const roll = Math.random();
      const c = roll < 0.45 ? cCyan : (roll < 0.85 ? cSparkGold : cWhite);
      sCol[i * 3] = c.r;
      sCol[i * 3 + 1] = c.g;
      sCol[i * 3 + 2] = c.b;
    }
    sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    sGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
    const sMat = new THREE.PointsMaterial({
      size: 0.24,
      map: getSummonSparkTexture(),
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const sparkPoints = new THREE.Points(sGeo, sMat);
    targetWarpGroup.add(sparkPoints);

    targetWarpGroup.userData = {
      pillarMesh,
      glowMesh,
      swMesh,
      flowerPoints,
      flowerVel: fVel,
      flowerCount,
      sparkPoints,
      sparkVel: sVel,
      sparkCount
    };

    return circleGroup;
  }

  /**
   * Golden/Cyan burst when a placed 3D model is removed from the scene.
   */
  function createDisappearBurst(x, y, z) {
    const count = 35;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const vel = [];
    for (let i = 0; i < count; i++) {
      pos[i * 3] = x;
      pos[i * 3 + 1] = y + 0.6;
      pos[i * 3 + 2] = z;
      vel.push({
        vx: (Math.random() - 0.5) * 3.5,
        vy: Math.random() * 3.0 + 1.2,
        vz: (Math.random() - 0.5) * 3.5
      });
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffd700,
      size: 0.1,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending
    });
    const particles = new THREE.Points(geo, mat);
    scene.add(particles);

    let life = 0;
    const burstInterval = setInterval(() => {
      life += 0.03;
      const p = geo.attributes.position.array;
      for (let i = 0; i < count; i++) {
        p[i * 3] += vel[i].vx * 0.03;
        p[i * 3 + 1] += vel[i].vy * 0.03;
        p[i * 3 + 2] += vel[i].vz * 0.03;
        vel[i].vy -= 0.1;
      }
      geo.attributes.position.needsUpdate = true;
      mat.opacity = Math.max(0, 1.0 - (life / 0.65));
      if (life >= 0.65) {
        clearInterval(burstInterval);
        scene.remove(particles);
        geo.dispose();
        mat.dispose();
      }
    }, 30);
  }

  /**
   * Pulses a cyan locator ring and light beacon above a selected 3D model so it is easy to spot.
   */
  function highlightItemIn3D(item) {
    if (!item || !item.group) return;
    const ringGeo = new THREE.RingGeometry(1.2, 1.5, 36);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.05;
    ring.renderOrder = 28;
    item.group.add(ring);

    const beamGeo = new THREE.CylinderGeometry(0.16, 0.45, 4.8, 16, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.y = 2.4;
    beam.renderOrder = 28;
    item.group.add(beam);

    let elapsed = 0;
    const fadeInterval = setInterval(() => {
      elapsed += 0.05;
      const t = Math.min(1, elapsed / 1.4);
      ringMat.opacity = Math.max(0, 0.95 * (1 - t));
      beamMat.opacity = Math.max(0, 0.48 * (1 - t));
      ring.scale.multiplyScalar(1.018);
      if (elapsed >= 1.4) {
        clearInterval(fadeInterval);
        item.group.remove(ring);
        item.group.remove(beam);
        ringGeo.dispose();
        ringMat.dispose();
        beamGeo.dispose();
        beamMat.dispose();
      }
    }, 50);
  }

  /**
   * Advances flower vortex & light pillar warp animation during model summoning.
   */
  function stepSummonWarpAnimation(item, delta) {
    if (!item || !item.isSummoning) return;
    item.summonTime += delta;
    const wData = item.warpGroup ? item.warpGroup.userData : null;

    if (wData && item.summonTime < 1.55) {
      if (wData.flowerPoints) {
        const fArr = wData.flowerPoints.geometry.attributes.position.array;
        const fVel = wData.flowerVel;
        for (let k = 0; k < wData.flowerCount; k++) {
          const idx = k * 3;
          fArr[idx] += fVel[idx] * delta;
          fArr[idx + 1] += fVel[idx + 1] * delta;
          fArr[idx + 2] += fVel[idx + 2] * delta;
          fVel[idx] *= 0.96;
          fVel[idx + 1] -= 1.45 * delta;
          fVel[idx + 2] *= 0.96;
        }
        wData.flowerPoints.geometry.attributes.position.needsUpdate = true;
        wData.flowerPoints.rotation.y += delta * 1.4;
      }
      if (wData.sparkPoints) {
        const sArr = wData.sparkPoints.geometry.attributes.position.array;
        const sVel = wData.sparkVel;
        for (let k = 0; k < wData.sparkCount; k++) {
          const idx = k * 3;
          sArr[idx] += sVel[idx] * delta;
          sArr[idx + 1] += sVel[idx + 1] * delta;
          sArr[idx + 2] += sVel[idx + 2] * delta;
          sVel[idx] *= 0.96;
          sVel[idx + 1] -= 1.2 * delta;
          sVel[idx + 2] *= 0.96;
        }
        wData.sparkPoints.geometry.attributes.position.needsUpdate = true;
        wData.sparkPoints.rotation.y -= delta * 1.8;
      }
    }

    if (item.summonTime < 0.35) {
      const prog = item.summonTime / 0.35;
      const s = 0.05 + 0.95 * (1 - Math.pow(1 - prog, 3));
      if (item.splats) item.splats.scale.set(s, s, s);
      if (item.solid) item.solid.scale.set(s, s, s);
      if (item.collisionMesh) item.collisionMesh.scale.set(s, s, s);
      if (item.seed) item.seed.scale.set(s, s, s);

      if (item.lightPillar) item.lightPillar.material.opacity = 0.30;
      if (item.flashGlow) item.flashGlow.material.opacity = 0.42;
      if (item.shockwave) {
        item.shockwave.material.opacity = 0.60;
        const sw = 1 + prog * 3.5;
        item.shockwave.scale.set(sw, sw, 1);
      }
    } else if (item.summonTime < 1.55) {
      if (item.splats) item.splats.scale.set(1, 1, 1);
      if (item.solid) item.solid.scale.set(1, 1, 1);
      if (item.collisionMesh) item.collisionMesh.scale.set(1, 1, 1);
      if (item.seed) item.seed.scale.set(1, 1, 1);

      const fadeProg = (item.summonTime - 0.35) / 1.20;
      const alpha = Math.max(0, 1.0 - fadeProg);

      if (item.lightPillar) {
        item.lightPillar.material.opacity = alpha * 0.30;
        item.lightPillar.scale.x = 1.0 + fadeProg * 0.4;
        item.lightPillar.scale.z = 1.0 + fadeProg * 0.4;
      }
      if (item.flashGlow) {
        item.flashGlow.material.opacity = alpha * 0.42;
        const gs = 1.0 + fadeProg * 0.6;
        item.flashGlow.scale.set(gs, gs, gs);
      }
      if (item.shockwave) {
        item.shockwave.material.opacity = alpha * 0.55;
        const sw = 4.5 + fadeProg * 8;
        item.shockwave.scale.set(sw, sw, 1);
      }
      if (item.altar && item.altar.userData && item.altar.userData.innerRing) {
        item.altar.userData.innerRing.material.opacity = alpha * 0.65;
      }
      if (wData && wData.flowerPoints) {
        wData.flowerPoints.material.opacity = alpha * 0.96;
      }
      if (wData && wData.sparkPoints) {
        wData.sparkPoints.material.opacity = alpha * 0.95;
      }
    } else {
      if (item.splats) item.splats.scale.set(1, 1, 1);
      if (item.solid) item.solid.scale.set(1, 1, 1);
      if (item.collisionMesh) item.collisionMesh.scale.set(1, 1, 1);
      if (item.seed) item.seed.scale.set(1, 1, 1);

      const altarRing = (item.altar && item.altar.userData) ? item.altar.userData.innerRing : null;
      [item.lightPillar, item.flashGlow, item.shockwave, altarRing, wData && wData.flowerPoints, wData && wData.sparkPoints]
        .forEach((node) => {
          if (node) {
            if (node.material) node.material.opacity = 0;
            node.visible = false;
          }
        });
      if (item.altar) {
        item.altar.visible = false;
      }
      if (item.warpGroup) {
        item.warpGroup.visible = false;
      }
      item.isSummoning = false;

      // ⭐ เมื่อโมเดล 3D ก่อรูปเสร็จสมบูรณ์ ให้สลายรูปเงาะ ("เงาะถอดรูป") คืนร่างพระสังข์ทอง + ทำท่าดีใจ (Victory Idle)!
      if (typeof window.finishConjuringRitual === 'function') {
        window.finishConjuringRitual();
      }
    }
  }

  window.MatchanuVfx = {
    createPlacementLights,
    createSummoningCircleFor,
    createDisappearBurst,
    highlightItemIn3D,
    stepSummonWarpAnimation
  };
})();
