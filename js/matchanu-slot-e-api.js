// =============================================================================
// PYGRASSREAL SANGTHONG - SLOT E IMAGE-TO-3D CONJURER & UNIFIED STUDIO KEY BRIDGE
// Single FAL_API_KEY powers both 2D Concept Art & 3D Idols (no API UI exposed on GUI)
// Depends on: matchanu-presets.js, matchanu-conjurer.js (__MatchanuConjurerBridge)
// =============================================================================
(function () {
  function getPresetConchFallback() {
    if (window.MatchanuPresets && typeof window.MatchanuPresets.createConchMeshes === 'function') {
      return window.MatchanuPresets.createConchMeshes();
    }
    return null;
  }

  // Unified single-API resolver: FAL_API_KEY powers both 2D Nano Banana & 3D Idol
  window.getSangThongUnifiedFalKey = function () {
    const cfgKey = (
      window.SANGTHONG_FAL_API_KEY ||
      window.SANGTHONG_API_KEY ||
      (window.SANGTHONG_FIREBASE_CONFIG && window.SANGTHONG_FIREBASE_CONFIG.falApiKey) ||
      ''
    );
    return String(
      cfgKey ||
      localStorage.getItem('fal_api_key') ||
      localStorage.getItem('pygrass_personal_api_key') ||
      localStorage.getItem('gemini_api_key') ||
      localStorage.getItem('myna_chat_api_key') ||
      ''
    ).trim();
  };

  function updateKeyButtonBadge() {
    const btn = document.getElementById('matchanu-key-btn');
    if (!btn) return;
    const hasKey = Boolean(window.getSangThongUnifiedFalKey());
    btn.classList.toggle('has-key', hasKey);
    const labelEl = btn.querySelector('.key-label');
    if (labelEl) {
      labelEl.textContent = hasKey ? 'Key ✓' : 'Key';
    }
  }

  window.setSangThongApiKey = function (apiKey) {
    const clean = String(apiKey || '').trim();
    if (clean) {
      localStorage.setItem('fal_api_key', clean);
    } else {
      localStorage.removeItem('fal_api_key');
    }
    updateKeyButtonBadge();
    return Boolean(clean);
  };

  window.clearSangThongApiKey = function () {
    localStorage.removeItem('fal_api_key');
    localStorage.removeItem('pygrass_personal_api_key');
    localStorage.removeItem('myna_chat_api_key');
    localStorage.removeItem('gemini_api_key');
    updateKeyButtonBadge();
  };

  window.openMatchanuApiKeyModal = function () {
    if (!window.is3DActive) return;
    const modal = document.getElementById('matchanu-apikey-modal');
    if (!modal) return;
    const keyIn = document.getElementById('input-fal-api-key');
    if (keyIn) keyIn.value = window.getSangThongUnifiedFalKey() || '';
    modal.style.display = 'flex';
  };

  window.closeMatchanuApiKeyModal = function () {
    const modal = document.getElementById('matchanu-apikey-modal');
    if (modal) modal.style.display = 'none';
  };

  window.saveMatchanuApiKeysFromModal = function () {
    const keyIn = document.getElementById('input-fal-api-key');
    const val = (keyIn ? keyIn.value : '').trim();
    if (val) {
      localStorage.setItem('fal_api_key', val);
    } else {
      window.clearSangThongApiKey();
    }
    updateKeyButtonBadge();
    window.closeMatchanuApiKeyModal();
    if (typeof showCharFloatingBubble === 'function') {
      showCharFloatingBubble(val ? '🔑 Studio Key saved (Cloud 2D + 3D ready)!' : '🧹 Studio Key cleared (local mode)');
    }
  };

  window.clearMatchanuApiKeysFromModal = function () {
    const keyIn = document.getElementById('input-fal-api-key');
    const fileIn = document.getElementById('input-apikey-txt-file');
    const statusEl = document.getElementById('apikey-txt-status');
    if (keyIn) keyIn.value = '';
    if (fileIn) fileIn.value = '';
    if (statusEl) {
      statusEl.textContent = 'Optional quick import from text file';
      statusEl.classList.remove('ok');
    }
    window.clearSangThongApiKey();
    if (typeof showCharFloatingBubble === 'function') {
      showCharFloatingBubble('🧹 Studio Key cleared from browser storage');
    }
  };

  function parseSingleKeyFromTxt(text) {
    const lines = String(text || '').split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#') || line.startsWith('//')) continue;
      const kv = line.match(/^([A-Za-z0-9_.\-]+)\s*[:=]\s*(.+)$/);
      if (kv) {
        const k = kv[1].trim().toUpperCase();
        const v = kv[2].trim().replace(/^["']|["']$/g, '').trim();
        if (!v) continue;
        if (k === 'FAL_API_KEY' || k === 'FAL_KEY' || k === 'STUDIO_API_KEY' || k === 'STUDIO_KEY' || k === 'API_KEY') {
          return v;
        }
        continue;
      }
      if (/^[0-9a-f-]{12,}:[0-9a-f]{16,}$/i.test(line) || /^(fal_|key_|AIza|pgr_)/i.test(line)) {
        return line;
      }
    }
    return '';
  }

  function loadSingleKeyFromTxtFile(file) {
    if (!file) return;
    const statusEl = document.getElementById('apikey-txt-status');
    if (file.size > 512 * 1024) {
      if (statusEl) {
        statusEl.textContent = '⚠️ File too large (use a .txt file under 512 KB)';
        statusEl.classList.remove('ok');
      }
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const extracted = parseSingleKeyFromTxt(reader.result);
      const keyIn = document.getElementById('input-fal-api-key');
      if (extracted) {
        if (keyIn) keyIn.value = extracted;
        window.setSangThongApiKey(extracted);
        if (statusEl) {
          statusEl.textContent = `✅ Loaded key from "${file.name}"`;
          statusEl.classList.add('ok');
        }
        if (typeof showCharFloatingBubble === 'function') {
          showCharFloatingBubble(`📄 Studio Key imported from ${file.name}!`);
        }
      } else if (statusEl) {
        statusEl.textContent = `⚠️ No valid key found in "${file.name}"`;
        statusEl.classList.remove('ok');
      }
    };
    reader.readAsText(file, 'utf-8');
  }

  window.onApiTxtInputChange = function (e) {
    const file = e && e.target && e.target.files && e.target.files[0];
    if (file) loadSingleKeyFromTxtFile(file);
  };

  window.onApiTxtDragOver = function (e) {
    e.preventDefault();
    e.stopPropagation();
    const zone = document.getElementById('apikey-txt-dropzone');
    if (zone) zone.classList.add('drag-over');
  };

  window.onApiTxtDragLeave = function () {
    const zone = document.getElementById('apikey-txt-dropzone');
    if (zone) zone.classList.remove('drag-over');
  };

  window.onApiTxtDrop = function (e) {
    e.preventDefault();
    e.stopPropagation();
    window.onApiTxtDragLeave();
    const file = e && e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) loadSingleKeyFromTxtFile(file);
  };

  window.downloadSampleApiTxtTemplate = function () {
    const template = [
      '# PyGrassReal SangThong - Unified fal.ai API Key',
      '# Get your API Key from: https://fal.ai/dashboard/keys',
      '# Paste 1 fal.ai key below (powers both 2D Concept Art FLUX.2 Pro & 3D Idol),',
      '# then drag/attach this file into the Key modal.',
      '# (sangthong-api.txt is excluded in .gitignore and firebase.json)',
      '',
      'FAL_API_KEY=',
      ''
    ].join('\n');

    const blob = new Blob([template], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sangthong-api.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  window.promptSetMatchanuApiKeys = window.openMatchanuApiKeyModal;
  updateKeyButtonBadge();

  window.openMatchanuHelpModal = function () {
    if (!window.is3DActive) return;
    const modal = document.getElementById('matchanu-help-modal');
    if (modal) modal.style.display = 'flex';
  };

  window.closeMatchanuHelpModal = function () {
    const modal = document.getElementById('matchanu-help-modal');
    if (modal) modal.style.display = 'none';
  };

  function extractDroppedImagePayload(e, callback) {
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            callback({ url: reader.result, prompt: file.name.replace(/\.[^.]+$/, '') });
          }
        };
        reader.onerror = () => {
          if (typeof showCharFloatingBubble === 'function') {
            showCharFloatingBubble('❌ Failed to read image file — please try again');
          }
        };
        reader.readAsDataURL(file);
        return true;
      }
      if (typeof showCharFloatingBubble === 'function') {
        showCharFloatingBubble('⚠️ Slot E accepts image files only (.png / .jpg / .webp)');
      }
      return false;
    }

    if (e.dataTransfer) {
      try {
        const rawJson = e.dataTransfer.getData('application/x-myna-idol');
        if (rawJson) {
          const parsed = JSON.parse(rawJson);
          if (parsed && parsed.url) {
            callback(parsed);
            return true;
          }
        }
      } catch (_) {}

      const uri = e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain');
      if (uri && (uri.startsWith('data:image/') || uri.startsWith('http://') || uri.startsWith('https://'))) {
        callback({ url: uri.trim(), prompt: 'Idol Concept 3D' });
        return true;
      }
    }

    if (window.__draggedIdolImage && window.__draggedIdolImage.url) {
      const payload = window.__draggedIdolImage;
      window.__draggedIdolImage = null;
      callback(payload);
      return true;
    }
    return false;
  }

  window.onSlotEDragOver = function (e) {
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    const btn = document.getElementById('matchanu-summon-btn');
    if (btn) btn.classList.add('drop-hover');
  };

  window.onSlotEDragLeave = function () {
    const btn = document.getElementById('matchanu-summon-btn');
    if (btn) btn.classList.remove('drop-hover');
  };

  window.onSlotEDrop = function (e) {
    e.preventDefault();
    e.stopPropagation();
    window.onSlotEDragLeave();
    extractDroppedImagePayload(e, (payload) => {
      generateIdol3DFromImage(payload.url, payload.prompt);
    });
  };

  window.sendGeneratedImageToSlotE = function (imageUrl, prompt) {
    generateIdol3DFromImage(imageUrl, prompt);
  };

  // Allow dropping images directly onto the 3D beach canvas to summon at cursor world position
  const threeLayer = document.getElementById('threejs-layer');
  if (threeLayer) {
    threeLayer.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    });
    threeLayer.addEventListener('drop', (e) => {
      if (e.target && e.target.closest && (e.target.closest('.myna-chat-hud') || e.target.closest('.matchanu-studio-panel'))) {
        return;
      }
      e.preventDefault();
      let dropX = null;
      let dropZ = null;
      if (typeof camera !== 'undefined' && camera && typeof renderer !== 'undefined' && renderer) {
        const rect = renderer.domElement.getBoundingClientRect();
        const ndc = new THREE.Vector2(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1
        );
        const rc = new THREE.Raycaster();
        rc.setFromCamera(ndc, camera);
        const sandPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1.0);
        const hit = new THREE.Vector3();
        if (rc.ray.intersectPlane(sandPlane, hit)) {
          dropX = hit.x;
          dropZ = hit.z;
        }
      }
      extractDroppedImagePayload(e, (payload) => {
        generateIdol3DFromImage(payload.url, payload.prompt, dropX, dropZ);
      });
    });
  }

  async function uploadImageToR2IfNeeded(imageUrl) {
    if (!imageUrl.startsWith('data:')) return imageUrl;
    try {
      const resp = await fetch(imageUrl);
      const blob = await resp.blob();
      const filename = `idol_input_${Date.now()}.png`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      try {
        const uploadRes = await fetch(`https://matchanu-api-2.patjung-unity.workers.dev/v1/3d/upload/${filename}`, {
          method: 'POST',
          headers: { 'Content-Type': blob.type || 'image/png' },
          body: blob,
          signal: controller.signal
        });
        if (uploadRes.ok) {
          const data = await uploadRes.json();
          const uploadedUrl = data.direct_url || data.url;
          if (uploadedUrl) return uploadedUrl;
        }
      } finally {
        clearTimeout(timer);
      }
    } catch (err) {
      console.warn('[Slot E] R2 upload skipped, sending inline data URI instead:', err);
    }
    return imageUrl;
  }

  function normalizeGroupToSandPedestal(obj, targetSize = 2.2) {
    const box = new THREE.Box3().setFromObject(obj);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = targetSize / maxDim;
    obj.scale.multiplyScalar(scale);

    const box2 = new THREE.Box3().setFromObject(obj);
    const center = new THREE.Vector3();
    box2.getCenter(center);
    obj.position.x -= center.x;
    obj.position.z -= center.z;
    obj.position.y -= box2.min.y;
    return obj;
  }

  function loadGlbUrlAsMeshBundle(glbUrl) {
    return new Promise((resolve, reject) => {
      if (typeof THREE.GLTFLoader !== 'function') {
        reject(new Error('GLTFLoader unavailable'));
        return;
      }
      const loader = new THREE.GLTFLoader();
      loader.setCrossOrigin('anonymous');
      loader.load(
        glbUrl,
        (gltf) => {
          const solidRoot = new THREE.Group();
          const modelClone = gltf.scene;
          normalizeGroupToSandPedestal(modelClone, 2.2);
          solidRoot.add(modelClone);

          // Sample vertex point cloud from GLB meshes so 3DGS <-> Solid mode toggling works cleanly
          const ptsPos = [];
          const ptsCol = [];
          const fallbackColor = new THREE.Color(0xfacc15);
          modelClone.updateMatrixWorld(true);
          modelClone.traverse((child) => {
            if (child.isMesh && child.geometry && child.geometry.attributes && child.geometry.attributes.position) {
              const posAttr = child.geometry.attributes.position;
              const colAttr = child.geometry.attributes.color;
              const matColor = (child.material && child.material.color) ? child.material.color : fallbackColor;
              const v = new THREE.Vector3();
              const step = Math.max(1, Math.floor(posAttr.count / 1200));
              for (let i = 0; i < posAttr.count; i += step) {
                v.fromBufferAttribute(posAttr, i).applyMatrix4(child.matrixWorld);
                ptsPos.push(v.x, v.y, v.z);
                if (colAttr) {
                  ptsCol.push(colAttr.getX(i), colAttr.getY(i), colAttr.getZ(i));
                } else {
                  ptsCol.push(matColor.r, matColor.g, matColor.b);
                }
              }
            }
          });

          const splatGeo = new THREE.BufferGeometry();
          splatGeo.setAttribute('position', new THREE.Float32BufferAttribute(ptsPos.length ? ptsPos : [0, 1, 0], 3));
          splatGeo.setAttribute('color', new THREE.Float32BufferAttribute(ptsCol.length ? ptsCol : [1, 0.85, 0.2], 3));
          const splats = new THREE.Points(splatGeo, new THREE.PointsMaterial({
            size: 0.045,
            vertexColors: true,
            transparent: true,
            opacity: 0.92,
            blending: THREE.AdditiveBlending
          }));

          const box = new THREE.Box3().setFromObject(solidRoot);
          const sz = new THREE.Vector3();
          const ctr = new THREE.Vector3();
          box.getSize(sz);
          box.getCenter(ctr);
          const seed = new THREE.Mesh(
            new THREE.BoxGeometry(Math.max(sz.x, 0.6), Math.max(sz.y, 0.6), Math.max(sz.z, 0.6)),
            new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.7 })
          );
          seed.position.copy(ctr);

          resolve({ splats, solid: solidRoot, seed });
        },
        undefined,
        (err) => reject(err || new Error('Failed to load Idol GLB'))
      );
    });
  }

  // Smart fallback: extrude a 2D image into a real-time Pixel-3DGS + Solid relief sculpture
  function createPixelReliefSculptureFromImage(imageUrl, prompt) {
    return new Promise((resolve) => {
      const img = new Image();
      if (!imageUrl.startsWith('data:')) {
        img.crossOrigin = 'anonymous';
      }
      img.onload = () => {
        let pixels = null;
        const res = 44;
        try {
          const c = document.createElement('canvas');
          c.width = res;
          c.height = res;
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0, res, res);
          pixels = ctx.getImageData(0, 0, res, res).data;
        } catch (corsErr) {
          console.warn('[Slot E] Canvas pixel read blocked by CORS, using Conch relief fallback:', corsErr);
          resolve(getPresetConchFallback());
          return;
        }

        const ptsPos = [];
        const ptsCol = [];
        const validCells = [];

        for (let y = 0; y < res; y++) {
          for (let x = 0; x < res; x++) {
            const idx = (y * res + x) * 4;
            const r = pixels[idx];
            const g = pixels[idx + 1];
            const b = pixels[idx + 2];
            const a = pixels[idx + 3];
            const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            if (a < 40 || lum < 0.11) continue;

            const wx = (x / (res - 1) - 0.5) * 1.9;
            const wy = (1 - y / (res - 1)) * 1.9 + 0.25;
            const depth = 0.14 + lum * 0.42;

            validCells.push({ wx, wy, depth, r: r / 255, g: g / 255, b: b / 255 });

            for (let layer = -1; layer <= 1; layer += 2) {
              const jx = (Math.random() - 0.5) * 0.025;
              const jy = (Math.random() - 0.5) * 0.025;
              ptsPos.push(wx + jx, wy + jy, layer * depth * 0.5);
              ptsCol.push(r / 255, g / 255, b / 255);
            }
          }
        }

        if (validCells.length === 0) {
          resolve(getPresetConchFallback());
          return;
        }

        const splatGeo = new THREE.BufferGeometry();
        splatGeo.setAttribute('position', new THREE.Float32BufferAttribute(ptsPos, 3));
        splatGeo.setAttribute('color', new THREE.Float32BufferAttribute(ptsCol, 3));
        const splats = new THREE.Points(splatGeo, new THREE.PointsMaterial({
          size: 0.068,
          vertexColors: true,
          transparent: true,
          opacity: 0.94,
          blending: THREE.AdditiveBlending
        }));

        const solidGroup = new THREE.Group();
        const boxSize = 1.9 / res;
        const unitGeo = new THREE.BoxGeometry(boxSize * 1.05, boxSize * 1.05, 1.0);
        const unitMat = new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.25 });
        const instMesh = new THREE.InstancedMesh(unitGeo, unitMat, validCells.length);
        const dummy = new THREE.Object3D();
        const tmpColor = new THREE.Color();
        validCells.forEach((cell, i) => {
          dummy.position.set(cell.wx, cell.wy, 0);
          dummy.scale.set(1, 1, cell.depth);
          dummy.updateMatrix();
          instMesh.setMatrixAt(i, dummy.matrix);
          tmpColor.setRGB(cell.r, cell.g, cell.b);
          instMesh.setColorAt(i, tmpColor);
        });
        instMesh.instanceMatrix.needsUpdate = true;
        if (instMesh.instanceColor) instMesh.instanceColor.needsUpdate = true;
        solidGroup.add(instMesh);

        const pedestal = new THREE.Mesh(
          new THREE.CylinderGeometry(0.95, 1.08, 0.16, 24),
          new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.65, roughness: 0.3 })
        );
        pedestal.position.y = 0.08;
        solidGroup.add(pedestal);

        const seed = new THREE.Mesh(
          new THREE.BoxGeometry(2.0, 2.2, 0.7),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.7 })
        );
        seed.position.y = 1.1;

        resolve({ splats, solid: solidGroup, seed });
      };
      img.onerror = () => {
        resolve(getPresetConchFallback());
      };
      img.src = imageUrl;
    });
  }

  function extractGlbUrlFromResponse(obj) {
    if (!obj || typeof obj !== 'object') return '';
    const p = obj.payload && typeof obj.payload === 'object' ? obj.payload : obj;
    const candidates = [
      p.glb_file,
      p.model_glb,
      p.model_mesh,
      p.glb,
      obj.glb_file,
      obj.model_glb,
      obj.model_mesh
    ];
    for (const c of candidates) {
      if (typeof c === 'string' && c) return c;
      if (c && typeof c === 'object' && typeof c.url === 'string' && c.url) return c.url;
    }
    return '';
  }

  let isGeneratingIdol3D = false;

  async function generateIdol3DFromImage(imageUrl, prompt = 'Idol 3D', customX = null, customZ = null) {
    if (!imageUrl || isGeneratingIdol3D) return;
    isGeneratingIdol3D = true;
    const cleanPrompt = String(prompt || 'Idol 3D').slice(0, 60);
    const bridge = window.__MatchanuConjurerBridge;

    if (bridge && typeof bridge.isPlacementMode === 'function' && bridge.isPlacementMode() && typeof window.togglePlacementMode === 'function') {
      window.togglePlacementMode(false);
    }

    if (typeof window.show3DLoader === 'function') {
      window.show3DLoader('Sculpting 3D model from image with Matchanu Studio...');
    }

    // ⭐ สลับร่างเป็นเจ้าเงาะร่ายมนต์เสก 3DGS (character_dancer.glb) ทันทีในขณะที่ 3D กำลังเจนอยู่
    if (typeof window.startConjuringRitual === 'function') {
      window.startConjuringRitual();
    }

    let meshBundle = null;
    let engineLabel = 'Pixel-3DGS Relief';
    let onlineErrorReason = '';
    const falKey = window.getSangThongUnifiedFalKey ? window.getSangThongUnifiedFalKey() : (localStorage.getItem('fal_api_key') || '').trim();

    try {
      try {
        const publicImgUrl = await uploadImageToR2IfNeeded(imageUrl);
        const headers = { 'Content-Type': 'application/json' };
        if (falKey) headers['Authorization'] = `Key ${falKey}`;

        const payload = {
          image_url: publicImgUrl,
          prompt: cleanPrompt,
          fal_model: 'speridlabs/idol'
        };
        if (falKey) payload.fal_api_key = falKey;

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 14000);
        let genRes;
        try {
          genRes = await fetch('https://matchanu-api-1-5.patjung-unity.workers.dev/v1/3d/generations', {
            method: 'POST',
            headers,
            signal: controller.signal,
            body: JSON.stringify(payload)
          });
        } finally {
          clearTimeout(timeoutId);
        }

        if (genRes.ok) {
          let jobData = await genRes.json();
          let glbUrl = extractGlbUrlFromResponse(jobData);
          if (!glbUrl && jobData.id) {
            for (let attempt = 0; attempt < 25; attempt++) {
              await new Promise(r => setTimeout(r, 2500));
              const pollCtrl = new AbortController();
              const pollTimer = setTimeout(() => pollCtrl.abort(), 8000);
              let pollRes;
              try {
                pollRes = await fetch(`https://matchanu-api-1-5.patjung-unity.workers.dev/v1/3d/operations?id=${encodeURIComponent(jobData.id)}&fal_model=speridlabs/idol`, {
                  method: 'POST',
                  headers,
                  signal: pollCtrl.signal,
                  body: JSON.stringify(falKey ? { id: jobData.id, fal_model: 'speridlabs/idol', fal_api_key: falKey } : { id: jobData.id, fal_model: 'speridlabs/idol' })
                });
              } finally {
                clearTimeout(pollTimer);
              }
              if (!pollRes.ok) {
                onlineErrorReason = `Polling HTTP ${pollRes.status}`;
                break;
              }
              jobData = await pollRes.json();
              glbUrl = extractGlbUrlFromResponse(jobData);
              if (glbUrl) break;
              if (jobData.status === 'FAILED') {
                onlineErrorReason = 'Cloud 3D job failed';
                break;
              }
            }
          }
          if (glbUrl) {
            meshBundle = await loadGlbUrlAsMeshBundle(glbUrl);
            engineLabel = 'Matchanu Studio 3D';
          } else if (!onlineErrorReason) {
            onlineErrorReason = 'No 3D mesh returned';
          }
        } else {
          const errText = await genRes.text().catch(() => '');
          onlineErrorReason = genRes.status === 401 || genRes.status === 403
            ? `HTTP ${genRes.status}: Studio access unauthorized`
            : genRes.status === 402
              ? 'HTTP 402: Studio credits exhausted'
              : `HTTP ${genRes.status}${errText ? ' (' + errText.slice(0, 60) + ')' : ''}`;
        }
      } catch (err) {
        onlineErrorReason = (err && err.name === 'AbortError')
          ? 'Cloud 3D request timed out'
          : 'Cloud 3D service unreachable';
        console.warn('[Slot E] Cloud 3D fallback to Pixel-3DGS Relief:', err);
      }

      if (!meshBundle) {
        if (falKey && onlineErrorReason && typeof appendMynaMessage === 'function') {
          appendMynaMessage(`ℹ️ Cloud 3D unavailable (${onlineErrorReason}) — sculpted a local <strong>Pixel-3DGS 3D Relief</strong> immediately!`, 'bot');
        }
        meshBundle = await createPixelReliefSculptureFromImage(imageUrl, cleanPrompt);
      }

      if (bridge && typeof bridge.registerSummonedMeshBundle === 'function') {
        bridge.registerSummonedMeshBundle({
          modelType: 'idol',
          name: `${cleanPrompt} (${engineLabel})`,
          icon: '🗿',
          meshBundle,
          customX,
          customZ
        });
      }
    } finally {
      isGeneratingIdol3D = false;
      if (typeof window.hide3DLoader === 'function') {
        window.hide3DLoader();
      }
      // ⭐ เมื่อเจนเสร็จ ให้สลับร่างกลับเป็นพระสังข์ทองต้นฉบับ (character.glb) และแสดงท่าดีใจ (Victory Idle)
      if (typeof window.finishConjuringRitual === 'function') {
        window.finishConjuringRitual();
      }
    }
  }
})();
