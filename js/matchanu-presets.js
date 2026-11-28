// =============================================================================
// PYGRASSREAL SANGTHONG - MATCHANU PRESET 3DGS & 3MF MESH GENERATORS
// Procedural Builders for Conch, Matchanu Statue, Celestial Lotus, Crystal
// =============================================================================
(function () {
  const sharedModelAssetCache = {};

  /**
   * Builds an additive Gaussian-style Points cloud from raw float/array buffers.
   */
  function buildSplatPoints(positions, colors, size = 0.052, opacity = 0.9) {
    const splatGeo = new THREE.BufferGeometry();
    splatGeo.setAttribute(
      'position',
      positions instanceof Float32Array ? new THREE.BufferAttribute(positions, 3) : new THREE.Float32BufferAttribute(positions, 3)
    );
    splatGeo.setAttribute(
      'color',
      colors instanceof Float32Array ? new THREE.BufferAttribute(colors, 3) : new THREE.Float32BufferAttribute(colors, 3)
    );
    const splatMat = new THREE.PointsMaterial({
      size,
      vertexColors: true,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending
    });
    return { splatGeo, splatMat, points: new THREE.Points(splatGeo, splatMat) };
  }

  // [Type 1] Sacred Conch (Cached Shared Geometries)
  function createConchMeshes() {
    if (!sharedModelAssetCache.conch) {
      const splatCount = 4500;
      const pos = new Float32Array(splatCount * 3);
      const col = new Float32Array(splatCount * 3);

      const c1 = new THREE.Color(0x38bdf8);
      const c2 = new THREE.Color(0xa855f7);
      const c3 = new THREE.Color(0xffd700);
      const tmpC = new THREE.Color();

      for (let i = 0; i < splatCount; i++) {
        const u = Math.random() * Math.PI * 2;
        const r = 0.85 + 0.25 * Math.cos(2 * u);
        const x = r * Math.cos(3 * u) + (Math.random() - 0.5) * 0.09;
        const y = 0.45 * Math.sin(2 * u) + (Math.random() - 0.5) * 0.09;
        const z = r * Math.sin(3 * u) + (Math.random() - 0.5) * 0.09;

        pos[i * 3] = x;
        pos[i * 3 + 1] = y + 1.1;
        pos[i * 3 + 2] = z;

        const t = (x + 1.2) / 2.4;
        if (t < 0.5) tmpC.copy(c1).lerp(c2, t * 2);
        else tmpC.copy(c2).lerp(c3, (t - 0.5) * 2);
        col[i * 3] = tmpC.r;
        col[i * 3 + 1] = tmpC.g;
        col[i * 3 + 2] = tmpC.b;
      }

      const { splatGeo, splatMat } = buildSplatPoints(pos, col, 0.052, 0.88);
      splatGeo.userData.isSharedResource = true;
      splatMat.userData.isSharedResource = true;

      const solidGeo = new THREE.TorusKnotGeometry(0.72, 0.25, 64, 16, 2, 5);
      solidGeo.userData.isSharedResource = true;
      const seedGeo = new THREE.BoxGeometry(2.0, 1.4, 2.0);
      seedGeo.userData.isSharedResource = true;
      const seedMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.7 });
      seedMat.userData.isSharedResource = true;

      sharedModelAssetCache.conch = { splatGeo, splatMat, solidGeo, seedGeo, seedMat };
    }

    const cache = sharedModelAssetCache.conch;
    const splats = new THREE.Points(cache.splatGeo, cache.splatMat);
    const solidMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 0.92,
      roughness: 0.18,
      wireframe: false
    });
    const solid = new THREE.Mesh(cache.solidGeo, solidMat);
    solid.position.y = 1.1;
    solid.castShadow = true;

    const seed = new THREE.Mesh(cache.seedGeo, cache.seedMat);
    seed.position.y = 1.1;

    return { splats, solid, seed };
  }

  // [Type 2] Matchanu Idol (White fur + Mermaid fin + Golden Chada)
  function createMatchanuMeshes() {
    const groupSolid = new THREE.Group();
    groupSolid.position.y = 0.9;

    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.35,
      metalness: 0.2
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 0.95,
      roughness: 0.15
    });

    const tailMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.12, 0.9, 16), bodyMat);
    tailMesh.rotation.z = 0.35;
    tailMesh.position.set(-0.15, 0.1, 0);
    groupSolid.add(tailMesh);

    const finMesh = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.5, 4), goldMat);
    finMesh.rotation.z = Math.PI - 0.4;
    finMesh.position.set(-0.35, -0.3, 0);
    groupSolid.add(finMesh);

    const torsoMesh = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.65, 0.35), bodyMat);
    torsoMesh.position.set(0, 0.7, 0);
    groupSolid.add(torsoMesh);

    const necklaceMesh = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 8, 32), goldMat);
    necklaceMesh.rotation.x = Math.PI / 2;
    necklaceMesh.position.set(0, 0.98, 0);
    groupSolid.add(necklaceMesh);

    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), bodyMat);
    headMesh.position.set(0, 1.25, 0);
    groupSolid.add(headMesh);

    const crownMesh = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.6, 16), goldMat);
    crownMesh.position.set(0, 1.62, 0);
    groupSolid.add(crownMesh);

    const shaftMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.9, 8), goldMat);
    shaftMesh.position.set(0.42, 0.85, 0.15);
    shaftMesh.rotation.z = -0.15;
    groupSolid.add(shaftMesh);

    const headTrident = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.28, 4), goldMat);
    headTrident.position.set(0.56, 1.82, 0.15);
    groupSolid.add(headTrident);

    const splatCount = 4500;
    const pos = new Float32Array(splatCount * 3);
    const col = new Float32Array(splatCount * 3);
    const cWhite = new THREE.Color(0xf1f5f9);
    const cGold = new THREE.Color(0xffd700);
    const cBlue = new THREE.Color(0x38bdf8);

    for (let i = 0; i < splatCount; i++) {
      const h = Math.random() * 2.1;
      const angle = Math.random() * Math.PI * 2;
      const rad = (0.28 + (1.0 - Math.abs(h - 1.0) * 0.45) * 0.22) * Math.sqrt(Math.random());

      pos[i * 3] = rad * Math.cos(angle);
      pos[i * 3 + 1] = h + 0.7;
      pos[i * 3 + 2] = rad * Math.sin(angle);

      const t = h / 2.1;
      const c = t > 0.7 ? cGold : (t > 0.3 ? cWhite : cBlue);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    const { points: splats } = buildSplatPoints(pos, col, 0.052, 0.9);
    const seed = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 2.4, 1.4),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.7 })
    );
    seed.position.y = 1.7;

    return { splats, solid: groupSolid, seed };
  }

  // [Type 3] Celestial Lotus (3-tier lotus petals)
  function createLotusMeshes() {
    const groupSolid = new THREE.Group();
    groupSolid.position.y = 0.8;

    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.3, metalness: 0.1 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd700, roughness: 0.2, metalness: 0.9 });
    const greenMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.4 });

    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.18, 0.2, 16), goldMat);
    pod.position.y = 0.2;
    groupSolid.add(pod);

    const tiers = [
      { count: 6, radius: 0.42, tilt: 0.35, scale: 0.8, mat: pinkMat },
      { count: 8, radius: 0.72, tilt: 0.65, scale: 1.0, mat: pinkMat },
      { count: 10, radius: 1.05, tilt: 0.95, scale: 1.2, mat: greenMat }
    ];

    tiers.forEach((t, tidx) => {
      for (let i = 0; i < t.count; i++) {
        const a = (i / t.count) * Math.PI * 2;
        const petalGeo = new THREE.ConeGeometry(0.22 * t.scale, 0.7 * t.scale, 5);
        const petal = new THREE.Mesh(petalGeo, t.mat);
        petal.position.set(Math.cos(a) * t.radius, 0.1 - tidx * 0.06, Math.sin(a) * t.radius);
        petal.rotation.x = Math.sin(a) * t.tilt;
        petal.rotation.z = -Math.cos(a) * t.tilt;
        groupSolid.add(petal);
      }
    });

    const splatCount = 4000;
    const pos = new Float32Array(splatCount * 3);
    const col = new Float32Array(splatCount * 3);
    const cPink = new THREE.Color(0xf472b6);
    const cGold = new THREE.Color(0xffd700);

    for (let i = 0; i < splatCount; i++) {
      const u = Math.random() * Math.PI * 2;
      const r = Math.pow(Math.random(), 0.6) * 1.35;
      const y = 0.1 + Math.sin(r * 2.5) * 0.4 + (Math.random() - 0.5) * 0.1;
      pos[i * 3] = r * Math.cos(u);
      pos[i * 3 + 1] = y + 0.8;
      pos[i * 3 + 2] = r * Math.sin(u);

      const c = r < 0.35 ? cGold : cPink;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    const { points: splats } = buildSplatPoints(pos, col, 0.052, 0.88);
    const seed = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 1.2, 2.4),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.7 })
    );
    seed.position.y = 1.0;

    return { splats, solid: groupSolid, seed };
  }

  // [Type 4] Chindamani Crystal
  function createCrystalMeshes() {
    const geo = new THREE.IcosahedronGeometry(0.85, 0);
    const solidMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.85,
      roughness: 0.1,
      transparent: true,
      opacity: 0.85
    });
    const solid = new THREE.Mesh(geo, solidMat);
    solid.position.y = 1.2;

    const splatCount = 3800;
    const pos = new Float32Array(splatCount * 3);
    const col = new Float32Array(splatCount * 3);
    const c1 = new THREE.Color(0x38bdf8);
    const c2 = new THREE.Color(0xa855f7);

    for (let i = 0; i < splatCount; i++) {
      const dir = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
      const dist = 0.78 + Math.random() * 0.22;
      pos[i * 3] = dir.x * dist;
      pos[i * 3 + 1] = dir.y * dist + 1.2;
      pos[i * 3 + 2] = dir.z * dist;

      const c = Math.random() > 0.5 ? c1 : c2;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    const { points: splats } = buildSplatPoints(pos, col, 0.04, 0.9);
    const seed = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.2, 0),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.7 })
    );
    seed.position.y = 1.2;

    return { splats, solid, seed };
  }

  const PRESET_BUILDERS = {
    conch: createConchMeshes,
    matchanu: createMatchanuMeshes,
    lotus: createLotusMeshes,
    crystal: createCrystalMeshes
  };

  window.MatchanuPresets = {
    createConchMeshes,
    createMatchanuMeshes,
    createLotusMeshes,
    createCrystalMeshes,
    buildSplatPoints,
    /**
     * Builds the { splats, solid, seed } bundle for a named preset (defaults to conch).
     */
    createByType(type) {
      const builder = PRESET_BUILDERS[type] || createConchMeshes;
      return builder();
    }
  };
})();
