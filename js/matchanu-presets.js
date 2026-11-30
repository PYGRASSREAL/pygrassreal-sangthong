// =============================================================================
// PYGRASSREAL SANGTHONG - DIRECT .PY3S PRESET LOADER (3DGS SPZ v4 + SOLID GLB)
// Loads all 4 Royal Thai models directly from single unified .py3s containers:
//   1. thai-gold-carved-bench   (bench)
//   2. thai-lotus-bowl          (lotus_bowl)
//   3. thai-royal-carriage      (carriage)
//   4. ornate-golden-lotus-stele (lotus_stele)
// =============================================================================
(function () {
  const ASSET_VERSION = '20261130_opt_v5';
  const SH_C0 = 0.28209479177387814;
  const MAX_RENDER_SPLATS = 75000;
  const PY3S_HEADER_BYTES = 128;

  const PRESET_CATALOG = {
    bench: {
      id: 'bench',
      slug: 'thai-gold-carved-bench',
      name: 'Thai Gold Carved Bench',
      shortLabel: 'Gold Bench',
      icon: '🪑',
      scale: 2.35,
      centerY: 0.4195,
      boxSize: [1.06, 1.98, 2.40],
      py3sFile: 'assets/models/thai-gold-carved-bench.py3s'
    },
    lotus_bowl: {
      id: 'lotus_bowl',
      slug: 'thai-lotus-bowl',
      name: 'Thai Golden Lotus Bowl',
      shortLabel: 'Lotus Bowl',
      icon: '🪷',
      scale: 2.25,
      centerY: 0.3831,
      boxSize: [2.28, 1.72, 2.30],
      py3sFile: 'assets/models/thai-lotus-bowl.py3s'
    },
    carriage: {
      id: 'carriage',
      slug: 'thai-royal-carriage',
      name: 'Thai Royal Carriage',
      shortLabel: 'Royal Carriage',
      icon: '👑',
      scale: 2.55,
      centerY: 0.4101,
      boxSize: [2.62, 2.09, 1.42],
      py3sFile: 'assets/models/thai-royal-carriage.py3s'
    },
    lotus_stele: {
      id: 'lotus_stele',
      slug: 'ornate-golden-lotus-stele',
      name: 'Ornate Golden Lotus Stele',
      shortLabel: 'Lotus Stele',
      icon: '🗿',
      scale: 2.35,
      centerY: 0.5098,
      boxSize: [1.26, 2.40, 2.38],
      py3sFile: 'assets/models/ornate-golden-lotus-stele.py3s'
    }
  };

  // Backwards-compatible aliases if old callers pass legacy keys
  const LEGACY_TYPE_ALIASES = {
    conch: 'bench',
    matchanu: 'lotus_bowl',
    lotus: 'carriage',
    crystal: 'lotus_stele'
  };

  function resolveConfig(type) {
    const key = LEGACY_TYPE_ALIASES[type] || type;
    return PRESET_CATALOG[key] || PRESET_CATALOG.bench;
  }

  // Shared in-memory caches so summoning duplicates is instant without pinning raw .py3s buffers
  let spzModulePromise = null;
  let sharedGltfLoader = null;
  const py3sSectionsPromises = {};
  const splatBufferPromises = {};
  const glbScenePromises = {};

  function getSpzModule() {
    if (!spzModulePromise) {
      const spzUrl = new URL(`js/libs/spz.js?v=${ASSET_VERSION}`, window.location.href).href;
      spzModulePromise = import(spzUrl)
        .then((mod) => mod.default())
        .catch((err) => {
          spzModulePromise = null;
          throw err;
        });
    }
    return spzModulePromise;
  }

  function getSharedGltfLoader() {
    if (sharedGltfLoader) return sharedGltfLoader;
    if (typeof THREE.GLTFLoader !== 'function') return null;
    const loader = new THREE.GLTFLoader();
    if (typeof THREE.DRACOLoader === 'function') {
      const draco = new THREE.DRACOLoader();
      draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.4.3/');
      loader.setDRACOLoader(draco);
    }
    sharedGltfLoader = loader;
    return sharedGltfLoader;
  }

  function fetchPy3sSectionsByUrl(url) {
    if (!py3sSectionsPromises[url]) {
      py3sSectionsPromises[url] = (async () => {
        const resp = await fetch(url);
        if (!resp.ok) throw new Error(`HTTP ${resp.status} loading ${url}`);
        const buffer = await resp.arrayBuffer();
        if (buffer.byteLength < PY3S_HEADER_BYTES) {
          throw new Error(`Invalid .py3s file size (${buffer.byteLength} bytes) for ${url}`);
        }
        const view = new DataView(buffer);
        const magic = String.fromCharCode(
          view.getUint8(0),
          view.getUint8(1),
          view.getUint8(2),
          view.getUint8(3)
        );
        if (magic !== 'PY3S') {
          throw new Error(`Invalid .py3s magic header "${magic}" for ${url}`);
        }
        const s1Off = view.getUint32(16, true);
        const s1Len = view.getUint32(24, true);
        const s2Off = view.getUint32(32, true);
        const s2Len = view.getUint32(40, true);
        return {
          spzBytes: new Uint8Array(buffer, s1Off, s1Len),
          glbBuffer: buffer.slice(s2Off, s2Off + s2Len)
        };
      })().catch((err) => {
        delete py3sSectionsPromises[url];
        throw err;
      });
    }
    return py3sSectionsPromises[url];
  }

  function releaseRawSections(url) {
    if (py3sSectionsPromises[url]) {
      delete py3sSectionsPromises[url];
    }
  }

  function decodeSpzToSplatBuffer(spz, spzBytes, options = {}) {
    const groundY = options.groundY !== false;
    const maxSplats = options.maxSplats || MAX_RENDER_SPLATS;
    const cloud = spz.loadSpzFromBuffer(spzBytes, { to: spz.CoordinateSystem.RDF });
    const n = cloud.numPoints || 0;
    if (n === 0) throw new Error('SPZ decoded with 0 points');

    const pos = cloud.positions;
    const sca = cloud.scales;
    const rot = cloud.rotations;
    const alp = cloud.alphas;
    const col = cloud.colors;

    // Single pre-allocated Int32Array avoids repeated JS array reallocations for 262k splats
    const validBuf = new Int32Array(n);
    let validCount = 0;
    for (let i = 0; i < n; i++) {
      const alphaByte = Math.round((1 / (1 + Math.exp(-alp[i]))) * 255);
      if (alphaByte >= 6) validBuf[validCount++] = i;
    }

    const keepCount = Math.min(validCount, maxSplats);
    const keepBuf = validCount > maxSplats ? new Int32Array(maxSplats) : validBuf.subarray(0, validCount);
    let scaleBoost = 1;
    if (validCount > maxSplats) {
      const step = validCount / maxSplats;
      for (let i = 0; i < maxSplats; i++) {
        keepBuf[i] = validBuf[Math.floor(i * step)];
      }
      scaleBoost = Math.sqrt(validCount / maxSplats);
    }

    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;
    let minZ = Infinity, maxZ = -Infinity;
    for (let k = 0; k < keepCount; k++) {
      const p3 = keepBuf[k] * 3;
      const x = pos[p3];
      const y = pos[p3 + 1];
      const z = pos[p3 + 2];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
    const cx = (minX + maxX) * 0.5;
    const cz = (minZ + maxZ) * 0.5;
    const baseY = groundY ? minY : (minY + maxY) * 0.5;

    const out = new ArrayBuffer(keepCount * 32);
    const dv = new DataView(out);
    const u8 = new Uint8Array(out);
    const clampU8 = (v) => (v < 0 ? 0 : v > 255 ? 255 : v | 0);

    for (let k = 0; k < keepCount; k++) {
      const idx = keepBuf[k];
      const p3 = idx * 3;
      const p4 = idx * 4;
      const b = k * 32;

      dv.setFloat32(b, pos[p3] - cx, true);
      dv.setFloat32(b + 4, pos[p3 + 1] - baseY, true);
      dv.setFloat32(b + 8, pos[p3 + 2] - cz, true);

      dv.setFloat32(b + 12, Math.exp(sca[p3]) * scaleBoost, true);
      dv.setFloat32(b + 16, Math.exp(sca[p3 + 1]) * scaleBoost, true);
      dv.setFloat32(b + 20, Math.exp(sca[p3 + 2]) * scaleBoost, true);

      u8[b + 24] = clampU8(Math.round((0.5 + SH_C0 * col[p3]) * 255));
      u8[b + 25] = clampU8(Math.round((0.5 + SH_C0 * col[p3 + 1]) * 255));
      u8[b + 26] = clampU8(Math.round((0.5 + SH_C0 * col[p3 + 2]) * 255));
      u8[b + 27] = clampU8(Math.round((1 / (1 + Math.exp(-alp[idx]))) * 255));

      u8[b + 28] = clampU8(Math.round(rot[p4 + 3] * 128 + 128));
      u8[b + 29] = clampU8(Math.round(rot[p4] * 128 + 128));
      u8[b + 30] = clampU8(Math.round(rot[p4 + 1] * 128 + 128));
      u8[b + 31] = clampU8(Math.round(rot[p4 + 2] * 128 + 128));
    }

    if (typeof options.onThumbnail === 'function' && typeof document !== 'undefined') {
      try {
        const thumbUrl = renderSplatThumbnailDataUrl(
          dv,
          u8,
          keepCount,
          maxX - minX,
          maxY - minY,
          maxZ - minZ,
          (minY - baseY + maxY - baseY) * 0.5
        );
        if (thumbUrl) options.onThumbnail(thumbUrl);
      } catch (_) {}
    }

    return out;
  }

  function renderSplatThumbnailDataUrl(dv, u8, keepCount, spanX, spanY, spanZ, midY) {
    const size = 88;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    if (!ctx) return null;

    const grad = ctx.createRadialGradient(size * 0.4, size * 0.35, 4, size * 0.5, size * 0.5, size * 0.72);
    grad.addColorStop(0, '#1e293b');
    grad.addColorStop(1, '#0b1120');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    const maxSample = 3600;
    const step = Math.max(1, Math.floor(keepCount / maxSample));
    const yaw = 0.65;
    const pitch = 0.32;
    const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch), sinP = Math.sin(pitch);
    const extent = Math.max(spanX, spanY, spanZ, 0.01);
    const pxScale = (size * 0.74) / extent;
    const pts = [];

    for (let k = 0; k < keepCount; k += step) {
      const b = k * 32;
      const x = dv.getFloat32(b, true);
      const y = dv.getFloat32(b + 4, true) - midY;
      const z = dv.getFloat32(b + 8, true);
      const rx = x * cosY - z * sinY;
      const rz = x * sinY + z * cosY;
      const ry = y * cosP - rz * sinP;
      const depth = y * sinP + rz * cosP;
      pts.push({
        sx: size * 0.5 + rx * pxScale,
        sy: size * 0.52 - ry * pxScale,
        depth,
        r: u8[b + 24],
        g: u8[b + 25],
        bl: u8[b + 26]
      });
    }

    pts.sort((a, b) => a.depth - b.depth);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      ctx.fillStyle = `rgb(${p.r},${p.g},${p.bl})`;
      ctx.fillRect(p.sx - 1.1, p.sy - 1.1, 2.3, 2.3);
    }
    return c.toDataURL('image/png');
  }

  function parseGlbArrayBuffer(glbBuffer, sourceLabel = '.py3s') {
    const loader = getSharedGltfLoader();
    if (!loader) return Promise.reject(new Error('GLTFLoader unavailable'));
    return new Promise((resolve, reject) => {
      loader.parse(
        glbBuffer,
        '',
        (gltf) => {
          gltf.scene.traverse((child) => {
            if (child.isMesh && child.geometry) {
              child.geometry.userData.isSharedResource = true;
            }
          });
          resolve(gltf.scene);
        },
        (err) => reject(err || new Error(`Failed to parse GLB inside ${sourceLabel}`))
      );
    });
  }

  function loadPresetFromPy3sOnce(cfg) {
    const url = `${cfg.py3sFile}?v=${ASSET_VERSION}`;
    if (!splatBufferPromises[cfg.id] || !glbScenePromises[cfg.id]) {
      const sectionsPromise = fetchPy3sSectionsByUrl(url);
      if (!splatBufferPromises[cfg.id]) {
        splatBufferPromises[cfg.id] = Promise.all([sectionsPromise, getSpzModule()])
          .then(([{ spzBytes }, spz]) =>
            decodeSpzToSplatBuffer(spz, spzBytes, {
              groundY: true,
              onThumbnail: (dataUrl) => {
                cfg.thumbnailUrl = dataUrl;
                if (Array.isArray(window.placedItemsList)) {
                  window.placedItemsList.forEach((it) => {
                    if (it && it.type === cfg.id && !it.thumbnailUrl) {
                      it.thumbnailUrl = dataUrl;
                    }
                  });
                }
                if (typeof window.renderPlacedItemsModal === 'function') {
                  window.renderPlacedItemsModal();
                }
              }
            })
          )
          .catch((err) => {
            delete splatBufferPromises[cfg.id];
            throw err;
          });
      }
      if (!glbScenePromises[cfg.id]) {
        glbScenePromises[cfg.id] = sectionsPromise
          .then(({ glbBuffer }) => parseGlbArrayBuffer(glbBuffer, cfg.py3sFile))
          .catch((err) => {
            delete glbScenePromises[cfg.id];
            throw err;
          });
      }
      // Release the raw ~5 MB .py3s ArrayBuffer once both outputs finish decoding
      Promise.allSettled([splatBufferPromises[cfg.id], glbScenePromises[cfg.id]]).then(() => {
        releaseRawSections(url);
      });
    }
  }

  function fetchSplatArrayBuffer(cfg) {
    loadPresetFromPy3sOnce(cfg);
    return splatBufferPromises[cfg.id];
  }

  function loadSharedGlbScene(cfg) {
    loadPresetFromPy3sOnce(cfg);
    return glbScenePromises[cfg.id];
  }

  function createOptimizedSplatViewer(G3D) {
    const viewer = new G3D.DropInViewer({
      sharedMemoryForWorkers: typeof SharedArrayBuffer !== 'undefined',
      gpuAcceleratedSort: false,
      integerBasedSort: true,
      halfPrecisionCovariancesOnGPU: true,
      sphericalHarmonicsDegree: 0,
      antialiased: false,
      focalAdjustment: 1.0
    });
    viewer.renderOrder = 20;
    if (viewer.callbackMesh) viewer.callbackMesh.renderOrder = 19;
    return viewer;
  }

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

  // Fallback shimmer point cloud shown briefly while the 260k DropInViewer hydrates
  function createHydratingShimmerPoints(cfg) {
    const count = 900;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const [bw, bh, bd] = cfg.boxSize;
    const c1 = new THREE.Color(0xfde047);
    const c2 = new THREE.Color(0xf59e0b);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * bw * 0.7;
      pos[i * 3 + 1] = Math.random() * bh * 0.9 + 0.08;
      pos[i * 3 + 2] = (Math.random() - 0.5) * bd * 0.7;
      const c = i % 2 === 0 ? c1 : c2;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return buildSplatPoints(pos, col, 0.06, 0.75).points;
  }

  function extractShapeFootprintFromScene(sceneObj, scale) {
    const cellSize = 0.28;
    const sc = scale || 1;
    const cellAccum = new Map();
    const v = new THREE.Vector3();

    sceneObj.updateMatrixWorld(true);
    sceneObj.traverse((child) => {
      if (!child.isMesh || !child.geometry || !child.geometry.attributes || !child.geometry.attributes.position) return;
      const pos = child.geometry.attributes.position;
      const stride = Math.max(1, Math.floor(pos.count / 12000));
      for (let i = 0; i < pos.count; i += stride) {
        v.fromBufferAttribute(pos, i).applyMatrix4(child.matrixWorld);
        if (v.y < -0.05) continue;
        const wx = v.x * sc;
        const wy = v.y * sc;
        const wz = v.z * sc;
        const gx = Math.round(wx / cellSize);
        const gz = Math.round(wz / cellSize);
        const key = `${gx},${gz}`;
        let acc = cellAccum.get(key);
        if (!acc) {
          acc = { sumX: 0, sumZ: 0, maxY: wy, count: 0 };
          cellAccum.set(key, acc);
        } else if (wy > acc.maxY) {
          acc.maxY = wy;
        }
        acc.sumX += wx;
        acc.sumZ += wz;
        acc.count++;
      }
    });

    const points = [];
    const r = cellSize * 0.62;
    cellAccum.forEach((acc) => {
      points.push({ x: acc.sumX / acc.count, z: acc.sumZ / acc.count, r, maxY: acc.maxY });
    });
    return points;
  }

  function cloneSolidGlbForInstance(sharedScene, cfg) {
    const cloned = sharedScene.clone(true);
    cloned.scale.setScalar(cfg.scale);
    cloned.position.set(0, 0, 0);
    cloned.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material) {
          child.material = child.material.clone();
        }
      }
    });
    return cloned;
  }

  function createPy3sBundle(type) {
    const cfg = resolveConfig(type);
    const [bw, bh, bd] = cfg.boxSize;

    // 1. Real 3DGS Splat Container (hydrated asynchronously with GaussianSplats3D.DropInViewer)
    const splatsGroup = new THREE.Group();
    splatsGroup.userData.isRealPy3s = true;
    splatsGroup.userData.presetId = cfg.id;
    const shimmerPlaceholder = createHydratingShimmerPoints(cfg);
    splatsGroup.add(shimmerPlaceholder);

    const G3D = window['Gaussian Splats 3D'] || window.GaussianSplats3D;
    if (G3D && G3D.DropInViewer) {
      fetchSplatArrayBuffer(cfg)
        .then(async (splatBuffer) => {
          const blob = new Blob([splatBuffer], { type: 'application/octet-stream' });
          const blobUrl = URL.createObjectURL(blob);
          const viewer = createOptimizedSplatViewer(G3D);
          splatsGroup.add(viewer);

          try {
            await viewer.addSplatScene(blobUrl, {
              format: G3D.SceneFormat.Splat,
              splatAlphaRemovalThreshold: 12,
              position: [0, 0, 0],
              scale: [cfg.scale, cfg.scale, cfg.scale],
              showLoadingUI: false
            });
            if (viewer.splatMesh) {
              viewer.splatMesh.renderOrder = 20;
            }
            splatsGroup.remove(shimmerPlaceholder);
            if (shimmerPlaceholder.geometry) shimmerPlaceholder.geometry.dispose();
            if (shimmerPlaceholder.material) shimmerPlaceholder.material.dispose();
          } finally {
            URL.revokeObjectURL(blobUrl);
          }
        })
        .catch((err) => {
          console.warn(`[MatchanuPresets] 3DGS load note for ${cfg.slug}:`, err);
        });
    }

    // 2. Real Solid Watertight GLB Container (from .py3s Section 2)
    const solidGroup = new THREE.Group();
    solidGroup.userData.presetId = cfg.id;
    const solidPlaceholder = new THREE.Mesh(
      new THREE.BoxGeometry(bw * 0.72, bh * 0.85, bd * 0.72),
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        metalness: 0.7,
        roughness: 0.25,
        transparent: true,
        opacity: 0.5
      })
    );
    solidPlaceholder.position.y = bh * 0.45;
    solidGroup.add(solidPlaceholder);

    loadSharedGlbScene(cfg)
      .then((sharedScene) => {
        if (!sharedScene.userData.shapeFootprint) {
          sharedScene.userData.shapeFootprint = extractShapeFootprintFromScene(sharedScene, cfg.scale);
        }
        solidGroup.userData.shapeFootprint = sharedScene.userData.shapeFootprint;
        const solidModel = cloneSolidGlbForInstance(sharedScene, cfg);
        solidGroup.remove(solidPlaceholder);
        if (solidPlaceholder.geometry) solidPlaceholder.geometry.dispose();
        if (solidPlaceholder.material) solidPlaceholder.material.dispose();
        solidGroup.add(solidModel);
        if (typeof solidGroup.userData.onLoaded === 'function') {
          solidGroup.userData.onLoaded();
        }
      })
      .catch((err) => {
        console.warn(`[MatchanuPresets] Solid GLB load note for ${cfg.slug}:`, err);
      });

    // 3. Dehydrated Seed Bounding Preview (used only in 'seed' mode, hidden in View Collision)
    const seed = new THREE.Mesh(
      new THREE.BoxGeometry(bw, bh, bd),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        wireframe: true,
        transparent: true,
        opacity: 0.7
      })
    );
    seed.position.y = bh * 0.5;

    return { splats: splatsGroup, solid: solidGroup, seed };
  }

  // Procedural Conch fallback used only if an external image fails CORS pixel-read in Slot E
  function createConchMeshes() {
    return createPy3sBundle('bench');
  }

  window.Py3sContainerLoader = {
    fetchSections: fetchPy3sSectionsByUrl,
    releaseSections: releaseRawSections,
    createSplatViewer: createOptimizedSplatViewer,
    async decodeSpzToSplatBuffer(spzBytes, options = {}) {
      const spz = await getSpzModule();
      return decodeSpzToSplatBuffer(spz, spzBytes, options);
    },
    parseGlbBuffer: parseGlbArrayBuffer
  };

  window.MatchanuPresets = {
    extractShapeFootprint: extractShapeFootprintFromScene,
    CATALOG: PRESET_CATALOG,
    LEGACY_TYPE_ALIASES,
    resolveConfig,
    createConchMeshes,
    buildSplatPoints,
    createByType(type) {
      return createPy3sBundle(type);
    }
  };
})();
