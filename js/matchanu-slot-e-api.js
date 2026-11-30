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

  const EYE_OPEN_PATHS = '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"></path><circle cx="12" cy="12" r="3"></circle>';
  const EYE_OFF_PATHS = '<path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a21.8 21.8 0 0 1 5.06-5.94"></path><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 7 11 7a21.8 21.8 0 0 1-2.16 3.19"></path><line x1="1" y1="1" x2="23" y2="23"></line>';

  window.toggleMatchanuApiKeyVisibility = function (forceVisible = null) {
    const keyIn = document.getElementById('input-fal-api-key');
    const btn = document.getElementById('btn-toggle-fal-key-vis');
    const svg = document.getElementById('icon-fal-key-eye');
    if (!keyIn) return;
    const nextVisible = forceVisible !== null ? Boolean(forceVisible) : keyIn.type === 'password';
    keyIn.type = nextVisible ? 'text' : 'password';
    if (btn) {
      btn.setAttribute('aria-pressed', nextVisible ? 'true' : 'false');
      btn.title = nextVisible ? 'Hide API Key' : 'Show API Key';
    }
    if (svg) {
      svg.innerHTML = nextVisible ? EYE_OFF_PATHS : EYE_OPEN_PATHS;
    }
  };

  function setKeyValidationBanner(kind, message) {
    const el = document.getElementById('apikey-validation-status');
    if (!el) return;
    el.classList.remove('is-checking', 'is-ok', 'is-err', 'is-warn');
    if (!message) {
      el.style.display = 'none';
      el.textContent = '';
      return;
    }
    if (kind) el.classList.add(`is-${kind}`);
    el.textContent = message;
    el.style.display = 'block';
  }

  window.onStudioApiKeyInput = function () {
    setKeyValidationBanner('', '');
  };

  // Layer 1: Instant structural format validation (prevents typos/incomplete keys)
  function validateStudioKeyFormat(rawKey) {
    const val = String(rawKey || '').trim();
    if (!val) return { ok: true, provider: 'none' };
    if (/\s/.test(val)) {
      return { ok: false, msg: '❌ Key contains spaces or line breaks. Please remove whitespace.' };
    }
    if (val.startsWith('AIza')) {
      return /^AIza[0-9A-Za-z_-]{30,}$/.test(val)
        ? { ok: true, provider: 'gemini' }
        : { ok: false, msg: '❌ Invalid Gemini key format (AIza... is too short or incomplete).' };
    }
    if (val.startsWith('pgr_')) {
      return /^pgr_[0-9A-Za-z_-]{16,}$/.test(val)
        ? { ok: true, provider: 'pgr' }
        : { ok: false, msg: '❌ Invalid PyGrassReal key format (pgr_... is incomplete).' };
    }
    if (/^[0-9a-f-]{12,}:[0-9a-f]{16,}$/i.test(val) || /^(fal_|key_)[0-9A-Za-z_-]{16,}$/i.test(val)) {
      return { ok: true, provider: 'fal' };
    }
    return {
      ok: false,
      msg: '❌ Invalid key format (fal.ai requires key_id:key_secret, e.g. xxxxxxxx-xxxx...:xxxxxxxx...)'
    };
  }

  // Layer 2: Free read-only auth verification (0 inference credits spent)
  async function verifyStudioKeyLive(val, provider) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      if (provider === 'fal') {
        const resp = await fetch('https://api.fal.ai/v1/models?limit=1', {
          method: 'GET',
          headers: { 'Authorization': `Key ${val}` },
          signal: controller.signal
        });
        if (resp.ok) {
          return { ok: true, kind: 'ok', msg: '✅ Valid fal.ai key — ready for 2D & 3D (free check, 0 credits used)' };
        }
        if (resp.status === 401 || resp.status === 403) {
          return { ok: false, kind: 'err', msg: `❌ Invalid or revoked fal.ai key (HTTP ${resp.status})` };
        }
        if (resp.status === 402) {
          return { ok: false, kind: 'warn', msg: '⚠️ Key recognized, but fal.ai account credits are exhausted (HTTP 402)' };
        }
        return { ok: true, kind: 'warn', msg: `⚠️ Verification returned HTTP ${resp.status} — key saved locally` };
      }

      if (provider === 'gemini') {
        const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?pageSize=1&key=${encodeURIComponent(val)}`, {
          method: 'GET',
          signal: controller.signal
        });
        if (resp.ok) {
          return { ok: true, kind: 'ok', msg: '✅ Valid Gemini key — ready to use' };
        }
        if (resp.status === 400 || resp.status === 401 || resp.status === 403) {
          return { ok: false, kind: 'err', msg: `❌ Invalid or unauthorized Gemini key (HTTP ${resp.status})` };
        }
        return { ok: true, kind: 'warn', msg: `⚠️ Verification returned HTTP ${resp.status} — key saved locally` };
      }

      return { ok: true, kind: 'ok', msg: '✅ Key format valid — saved' };
    } catch (_) {
      return { ok: true, kind: 'warn', msg: '⚠️ Unable to verify online right now — key saved locally' };
    } finally {
      clearTimeout(timer);
    }
  }

  window.openMatchanuApiKeyModal = function () {
    if (!window.is3DActive) return;
    const modal = document.getElementById('matchanu-apikey-modal');
    if (!modal) return;
    const keyIn = document.getElementById('input-fal-api-key');
    if (keyIn) keyIn.value = window.getSangThongUnifiedFalKey() || '';
    window.toggleMatchanuApiKeyVisibility(false);
    setKeyValidationBanner('', '');
    modal.style.display = 'flex';
  };

  window.closeMatchanuApiKeyModal = function () {
    window.toggleMatchanuApiKeyVisibility(false);
    const modal = document.getElementById('matchanu-apikey-modal');
    if (modal) modal.style.display = 'none';
  };

  window.saveMatchanuApiKeysFromModal = async function () {
    const keyIn = document.getElementById('input-fal-api-key');
    const saveBtn = document.getElementById('btn-save-studio-key');
    const val = (keyIn ? keyIn.value : '').trim();

    if (!val) {
      window.clearSangThongApiKey();
      setKeyValidationBanner('', '');
      window.closeMatchanuApiKeyModal();
      if (typeof showCharFloatingBubble === 'function') {
        showCharFloatingBubble('🧹 Studio Key cleared (local mode)');
      }
      return;
    }

    const fmt = validateStudioKeyFormat(val);
    if (!fmt.ok) {
      setKeyValidationBanner('err', fmt.msg);
      return;
    }

    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.textContent = 'Checking...';
    }
    setKeyValidationBanner('checking', '⏳ Verifying key permissions (free check, 0 credits used)...');

    try {
      const check = await verifyStudioKeyLive(val, fmt.provider);
      setKeyValidationBanner(check.kind, check.msg);
      if (!check.ok) {
        return;
      }

      localStorage.setItem('fal_api_key', val);
      updateKeyButtonBadge();
      if (typeof showCharFloatingBubble === 'function') {
        showCharFloatingBubble('🔑 Studio Key verified & saved!');
      }
      setTimeout(() => {
        window.closeMatchanuApiKeyModal();
      }, 650);
    } finally {
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save & Apply';
      }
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
    setKeyValidationBanner('', '');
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
      } catch (_) { }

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

  const PY3S_MATERIAL_DENSITY = {
    'PETG-CF': 1.29,
    PETG: 1.27,
    PLA: 1.24,
    TPU: 1.21,
    Resin: 1.15
  };

  const PY3S_SUPPORT_FACTOR = {
    none: 1.0,
    tree: 1.08,
    'pva-soluble': 1.12,
    normal: 1.16
  };

  const PY3S_SMART_PRESETS = {
    'rigid-solid': { material: 'PETG-CF', layerHeight: 0.16, infillPercent: 20, supportType: 'tree', supportPlacement: 'build-plate', overhangAngleDeg: 45 },
    glass: { material: 'Resin', layerHeight: 0.12, infillPercent: 100, supportType: 'tree', supportPlacement: 'build-plate', overhangAngleDeg: 45 },
    plant: { material: 'PETG', layerHeight: 0.16, infillPercent: 15, supportType: 'tree', supportPlacement: 'everywhere', overhangAngleDeg: 45 },
    skin: { material: 'TPU', layerHeight: 0.12, infillPercent: 15, supportType: 'tree', supportPlacement: 'build-plate', overhangAngleDeg: 45 },
    cloth: { material: 'TPU', layerHeight: 0.16, infillPercent: 15, supportType: 'tree', supportPlacement: 'everywhere', overhangAngleDeg: 45 },
    metal: { material: 'PETG-CF', layerHeight: 0.12, infillPercent: 40, supportType: 'normal', supportPlacement: 'build-plate', overhangAngleDeg: 45 },
    mixed: { material: 'PETG-CF', layerHeight: 0.16, infillPercent: 20, supportType: 'tree', supportPlacement: 'everywhere', overhangAngleDeg: 45 }
  };

  let activePy3sDropDraft = null;
  let isGeneratingIdol3D = false;

  function sanitizePy3sBaseName(raw) {
    const cleaned = String(raw || '')
      .replace(/\.[a-z0-9]{1,6}$/i, '')
      .replace(/[^a-zA-Z0-9\u0E00-\u0E7F\s_-]/g, ' ')
      .trim()
      .replace(/[\s_]+/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 48)
      .replace(/^-+|-+$/g, '');
    return cleaned || 'matchanu-3d-idol';
  }

  const NAME_FILLER_WORDS = new Set([
    'a', 'an', 'the', 'of', 'with', 'and', 'for', 'in', 'on', 'to', 'by', 'from',
    'isometric', '3d', 'view', 'single', 'isolated', 'object', 'centered', 'pure',
    'solid', 'white', 'background', 'flat', 'diffuse', 'studio', 'lighting',
    'shadeless', 'unlit', 'no', 'shadows', 'ancient', 'antique', 'ornate',
    'engraved', 'ceremonial', 'traditional', 'classic', 'concept', 'art', 'idol',
    'image', 'photo', 'picture', 'file', 'upload', 'uploaded', 'img', 'dsc', 'screenshot'
  ]);

  function extractConciseNameFromPrompt(rawPrompt) {
    const base = String(rawPrompt || '')
      .replace(/\.[a-z0-9]{1,6}$/i, '')
      .replace(/[^a-zA-Z0-9\u0E00-\u0E7F\s-]/g, ' ')
      .trim();
    if (!base) return '';
    // Reject meaningless camera/screenshot/generic names so visual analyzer can name it
    if (/^(img|dsc|pxl|screenshot|image|photo|untitled|file|idol)[\s_-]*\d*$/i.test(base)) {
      return '';
    }
    const tokens = base.split(/\s+/).filter(Boolean);
    const meaningful = tokens.filter((w) => !NAME_FILLER_WORDS.has(w.toLowerCase()) && !/^\d+$/.test(w));
    const chosen = meaningful.length >= 2
      ? (meaningful.length <= 4 ? meaningful : [meaningful[0], meaningful[1], ...meaningful.slice(-2)])
      : (meaningful.length === 1 ? meaningful : tokens.slice(-3));
    return sanitizePy3sBaseName(chosen.join('-'));
  }

  function analyzeImageColorsForFallback(imageUrl) {
    return new Promise((resolve) => {
      if (!imageUrl || typeof document === 'undefined') {
        resolve(null);
        return;
      }
      const img = new Image();
      if (/^https?:\/\//i.test(imageUrl)) img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = 48;
          canvas.height = 48;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, 48, 48);
          const data = ctx.getImageData(0, 0, 48, 48).data;
          let sumR = 0, sumG = 0, sumB = 0, count = 0;
          let minX = 48, maxX = 0, minY = 48, maxY = 0;
          for (let y = 0; y < 48; y++) {
            for (let x = 0; x < 48; x++) {
              const idx = (y * 48 + x) * 4;
              const r = data[idx], g = data[idx + 1], b = data[idx + 2], a = data[idx + 3];
              if (a < 30) continue;
              // Exclude pure white studio backdrop pixels
              if (r > 238 && g > 238 && b > 238) continue;
              sumR += r; sumG += g; sumB += b; count++;
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
          if (count < 10) {
            resolve(null);
            return;
          }
          const avgR = sumR / count, avgG = sumG / count, avgB = sumB / count;
          const w = Math.max(1, maxX - minX + 1);
          const h = Math.max(1, maxY - minY + 1);
          const aspect = h / w;
          const shapeWord = aspect > 1.35 ? 'tall-relic' : (aspect < 0.72 ? 'wide-vessel' : '3d-artifact');

          let colorWord = 'sculpted';
          let category = 'rigid-solid';
          if (avgR > avgB + 35 && avgG > avgB + 18 && avgR > 125) {
            colorWord = 'golden-brass';
            category = 'metal';
          } else if (avgG > avgR + 12 && avgG > avgB + 8) {
            colorWord = 'emerald-jade';
            category = 'glass';
          } else if (avgB > avgR + 18) {
            colorWord = 'celadon-crystal';
            category = 'glass';
          } else if (avgR > avgG + 35 && avgR > avgB + 35) {
            colorWord = 'crimson-lacquer';
            category = 'rigid-solid';
          } else if (Math.abs(avgR - avgG) < 16 && Math.abs(avgG - avgB) < 16 && avgR > 130) {
            colorWord = 'silver-alloy';
            category = 'metal';
          } else if (avgR > avgB + 20 && avgR < 150) {
            colorWord = 'carved-bronze';
            category = 'metal';
          }
          resolve({
            suggestedName: `${colorWord}-${shapeWord}`,
            category,
            desc: `Analyzed dominant color & proportions from image (${colorWord.replace('-', ' ')})`
          });
        } catch (_) {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = imageUrl;
    });
  }

  function detectPy3sCategoryFromPrompt(prompt) {
    const p = String(prompt || '').toLowerCase();
    // Check translucent/jade/celadon/crystal materials before generic nouns like chalice/cup
    if (/(glass|crystal|celadon|jade|gem|diamond|emerald|sapphire|ceramic|porcelain|translucent|bottle|amphora)/i.test(p)) {
      return {
        category: 'glass',
        reason: 'Detected glass/jade/crystal/celadon surface: Resin + 0.12mm layer + 100% solid for fine surface detail.'
      };
    }
    if (/(gold|golden|brass|bronze|silver|copper|metal|iron|steel|armor|crown|lamp|chalice|goblet|sword)/i.test(p)) {
      return {
        category: 'metal',
        reason: 'Detected metallic/gold relic: PETG-CF + 0.12mm layer + 40% structural infill for crisp edges and strength.'
      };
    }
    if (/(lotus|flower|tree|leaf|foliage|plant|branch|garland|floral)/i.test(p)) {
      return {
        category: 'plant',
        reason: 'Detected foliage/floral geometry: PETG + Tree Support (Everywhere) to protect delicate stems.'
      };
    }
    if (/(cloth|silk|fabric|robe|garment|flag|banner|shawl)/i.test(p)) {
      return {
        category: 'cloth',
        reason: 'Detected flowing cloth/fabric: flexible TPU + Tree Support for draped folds.'
      };
    }
    if (/(statue|figure|dancer|deity|angel|kinnaree|garuda|human|character|skin|face)/i.test(p)) {
      return {
        category: 'skin',
        reason: 'Detected organic/statue sculpt: 0.12mm fine layer height to preserve facial & curved details.'
      };
    }
    return {
      category: 'rigid-solid',
      reason: 'Standard rigid artifact/chest/architecture: PETG-CF + 20% Gyroid infill + Tree Support.'
    };
  }

  function estimatePy3sPrintWeightG(heightMm, material, infillPercent, supportType) {
    const h = Math.max(20, Math.min(500, Number(heightMm) || 120));
    const boundingVolumeCm3 = (h * h * h) / 1000;
    const effectiveSolidCm3 = boundingVolumeCm3 * 0.22 * (0.28 + 0.72 * ((Number(infillPercent) || 20) / 100));
    const density = PY3S_MATERIAL_DENSITY[material] || 1.25;
    const supportMult = PY3S_SUPPORT_FACTOR[supportType] || 1.08;
    return Math.max(1, Math.round(effectiveSolidCm3 * density * supportMult));
  }

  function applyCategoryPresetToPy3sForm(category, lockResinOverrides = false) {
    const preset = PY3S_SMART_PRESETS[category] || PY3S_SMART_PRESETS['rigid-solid'];
    const matEl = document.getElementById('py3s-cfg-material');
    const layerEl = document.getElementById('py3s-cfg-layer');
    const infillEl = document.getElementById('py3s-cfg-infill');
    const supportEl = document.getElementById('py3s-cfg-support');
    const placementEl = document.getElementById('py3s-cfg-placement');
    const overhangEl = document.getElementById('py3s-cfg-overhang');

    if (!lockResinOverrides && matEl) matEl.value = preset.material;
    const activeMat = matEl ? matEl.value : preset.material;
    const isResin = activeMat === 'Resin';
    if (layerEl) layerEl.value = (isResin ? 0.12 : preset.layerHeight).toFixed(2);
    if (infillEl) infillEl.value = String(isResin ? 100 : preset.infillPercent);
    if (supportEl) supportEl.value = preset.supportType;
    if (placementEl) placementEl.value = preset.supportPlacement;
    if (overhangEl) overhangEl.value = String(preset.overhangAngleDeg);
    window.recalcPy3sConfigSummary();
  }

  window.recalcPy3sConfigSummary = function () {
    const heightMm = Math.max(20, Math.min(500, Number(document.getElementById('py3s-cfg-height')?.value) || 120));
    const material = document.getElementById('py3s-cfg-material')?.value || 'PETG-CF';
    const infillPercent = Number(document.getElementById('py3s-cfg-infill')?.value) || 20;
    const supportType = document.getElementById('py3s-cfg-support')?.value || 'tree';
    const weightG = estimatePy3sPrintWeightG(heightMm, material, infillPercent, supportType);

    const dimEl = document.getElementById('py3s-cfg-stat-dim');
    const weightEl = document.getElementById('py3s-cfg-stat-weight');
    if (dimEl) dimEl.textContent = `${heightMm} × ${heightMm} × ${heightMm} mm`;
    if (weightEl) weightEl.textContent = weightG >= 1000 ? `~${(weightG / 1000).toFixed(2)} kg` : `~${weightG} g`;
  };

  window.onPy3sCategoryChange = function () {
    const category = document.getElementById('py3s-cfg-category')?.value || 'rigid-solid';
    applyCategoryPresetToPy3sForm(category, false);
  };

  window.onPy3sMaterialChange = function () {
    const mat = document.getElementById('py3s-cfg-material')?.value || 'PETG-CF';
    if (mat === 'Resin') {
      const layerEl = document.getElementById('py3s-cfg-layer');
      const infillEl = document.getElementById('py3s-cfg-infill');
      if (layerEl) layerEl.value = '0.12';
      if (infillEl) infillEl.value = '100';
    }
    window.recalcPy3sConfigSummary();
  };

  let py3sAiAnalyzeToken = 0;
  let userEditedPy3sName = false;
  let userEditedPy3sPrompt = false;
  let defaultPy3sSystemPrompt = '';

  window.markPy3sFilenameEdited = function () {
    userEditedPy3sName = true;
  };

  function syncSystemPromptResetButton() {
    const resetBtn = document.getElementById('py3s-cfg-reset-prompt');
    if (resetBtn) {
      resetBtn.style.display = userEditedPy3sPrompt ? 'inline-block' : 'none';
    }
  }

  function applyDefaultSystemPromptIfNeeded(nextDefault, forceWrite = false) {
    defaultPy3sSystemPrompt = nextDefault || '';
    const ta = document.getElementById('py3s-cfg-system-prompt');
    if (ta && (!userEditedPy3sPrompt || forceWrite)) {
      ta.value = defaultPy3sSystemPrompt;
    }
    syncSystemPromptResetButton();
  }

  window.onPy3sSystemPromptInput = function () {
    const ta = document.getElementById('py3s-cfg-system-prompt');
    const current = ta ? ta.value : '';
    userEditedPy3sPrompt = current !== defaultPy3sSystemPrompt;
    syncSystemPromptResetButton();
  };

  window.resetPy3sSystemPrompt = function () {
    userEditedPy3sPrompt = false;
    const ta = document.getElementById('py3s-cfg-system-prompt');
    if (ta) ta.value = defaultPy3sSystemPrompt;
    syncSystemPromptResetButton();
  };

  function buildDefaultPy3sSystemPrompt({ rawPrompt = '', aiRes = null, visualRes = null, detection = null } = {}) {
    if (aiRes && aiRes.systemPrompt) {
      const s = String(aiRes.systemPrompt).trim();
      return s.startsWith('Visible 3DGS features') ? s : `Visible 3DGS features: ${s}`;
    }
    const parts = [];
    if (aiRes && aiRes.reason) parts.push(aiRes.reason);
    if (visualRes && visualRes.desc) parts.push(visualRes.desc);
    const cleanScene = extractConciseNameFromPrompt(rawPrompt).replace(/-/g, ' ');
    if (cleanScene) parts.push(`Object: ${cleanScene}`);
    if (detection && detection.reason && !aiRes) parts.push(detection.reason);
    if (parts.length > 0) {
      return `Visible 3DGS features: ${parts.join(' · ')}`;
    }
    return 'Visible 3DGS features: 3D model geometry ready for .py3s export (click "AI Auto-Preset" or describe the visible shape and surface).';
  }

  function setSelectIfValid(el, val) {
    if (!el || val === undefined || val === null) return false;
    const target = String(val);
    const hasOpt = Array.from(el.options).some((opt) => opt.value === target);
    if (hasOpt) {
      el.value = target;
      return true;
    }
    return false;
  }

  async function applyOfflineSmartFallback(draft, detection, isAutoOpen) {
    const nameEl = document.getElementById('py3s-cfg-filename');
    const catEl = document.getElementById('py3s-cfg-category');
    const reasonEl = document.getElementById('py3s-cfg-ai-reason');
    const conciseName = extractConciseNameFromPrompt(draft?.prompt || '');
    const visualRes = (!conciseName || detection.category === 'rigid-solid')
      ? await analyzeImageColorsForFallback(draft?.url)
      : null;

    if (nameEl && (!isAutoOpen || !userEditedPy3sName)) {
      if (conciseName) {
        nameEl.value = conciseName;
      } else if (visualRes && visualRes.suggestedName) {
        nameEl.value = visualRes.suggestedName;
      }
    }

    if (visualRes && !conciseName && visualRes.category && PY3S_SMART_PRESETS[visualRes.category]) {
      if (catEl) catEl.value = visualRes.category;
      applyCategoryPresetToPy3sForm(visualRes.category, false);
      applyDefaultSystemPromptIfNeeded(buildDefaultPy3sSystemPrompt({
        rawPrompt: draft?.prompt || '',
        visualRes,
        detection
      }));
      if (reasonEl) {
        reasonEl.textContent = `👁️ Visual Fallback (AI Offline): ${visualRes.desc}`;
      }
      return;
    }

    applyDefaultSystemPromptIfNeeded(buildDefaultPy3sSystemPrompt({
      rawPrompt: draft?.prompt || '',
      visualRes,
      detection
    }));
    if (reasonEl) {
      reasonEl.textContent = `⚙️ Local Rule (AI Offline): ${detection.reason}`;
    }
  }

  window.applySmartDetectToPy3sModal = async function (isAutoOpen = false) {
    const prompt = activePy3sDropDraft?.prompt || document.getElementById('py3s-cfg-filename')?.value || '';
    const detection = detectPy3sCategoryFromPrompt(prompt);
    const catEl = document.getElementById('py3s-cfg-category');
    const reasonEl = document.getElementById('py3s-cfg-ai-reason');
    const nameEl = document.getElementById('py3s-cfg-filename');
    const aiBtn = document.getElementById('py3s-cfg-ai-btn');

    if (catEl) catEl.value = detection.category;
    applyCategoryPresetToPy3sForm(detection.category, false);

    const draft = activePy3sDropDraft;
    const hybrid = window.SangThongHybridAI;
    if (!hybrid || typeof hybrid.analyzePy3sAsset !== 'function' || !draft || !draft.url) {
      await applyOfflineSmartFallback(draft, detection, isAutoOpen);
      return;
    }

    const myToken = ++py3sAiAnalyzeToken;
    const confirmBtn = document.getElementById('btn-confirm-py3s-convert');
    const actionsRow = document.getElementById('py3s-cfg-actions');
    const loadingStatus = document.getElementById('py3s-cfg-loading-status');
    const setConfirmReady = (ready) => {
      if (actionsRow) actionsRow.style.display = 'flex';
      if (loadingStatus) loadingStatus.style.display = ready ? 'none' : 'inline-flex';
      if (!confirmBtn) return;
      confirmBtn.disabled = !ready;
      confirmBtn.style.display = ready ? 'inline-flex' : 'none';
    };

    setConfirmReady(false);
    if (aiBtn) {
      aiBtn.disabled = true;
      aiBtn.innerHTML = '<span class="py3s-cfg-ai-spinner" aria-hidden="true"></span> Analyzing...';
    }
    if (reasonEl) {
      reasonEl.textContent = '🔥 Analyzing image & naming .py3s with Firebase AI...';
    }

    try {
      const aiRes = await hybrid.analyzePy3sAsset(draft.url, draft.prompt || '');
      if (myToken !== py3sAiAnalyzeToken || !activePy3sDropDraft) return;

      if (!aiRes) {
        await applyOfflineSmartFallback(draft, detection, isAutoOpen);
        return;
      }

      if (aiRes.suggestedName && nameEl && (!isAutoOpen || !userEditedPy3sName)) {
        nameEl.value = sanitizePy3sBaseName(aiRes.suggestedName);
      }

      if (aiRes.objectType && PY3S_SMART_PRESETS[aiRes.objectType]) {
        if (catEl) catEl.value = aiRes.objectType;
        applyCategoryPresetToPy3sForm(aiRes.objectType, false);
      }

      setSelectIfValid(document.getElementById('py3s-cfg-material'), aiRes.material);
      if (aiRes.layerHeight !== undefined) {
        setSelectIfValid(document.getElementById('py3s-cfg-layer'), Number(aiRes.layerHeight).toFixed(2));
      }
      setSelectIfValid(document.getElementById('py3s-cfg-infill'), aiRes.infillPercent);
      setSelectIfValid(document.getElementById('py3s-cfg-support'), aiRes.supportType);
      setSelectIfValid(document.getElementById('py3s-cfg-placement'), aiRes.supportPlacement);
      setSelectIfValid(document.getElementById('py3s-cfg-overhang'), aiRes.overhangAngleDeg);
      window.recalcPy3sConfigSummary();

      const badge = aiRes.source === 'chrome-nano'
        ? '⚡ Gemini Nano'
        : aiRes.source === 'studio-gemini'
          ? '☁️ Gemini AI'
          : '🔥 Firebase AI';
      const note = aiRes.reason || detection.reason;
      applyDefaultSystemPromptIfNeeded(buildDefaultPy3sSystemPrompt({
        rawPrompt: draft.prompt || '',
        aiRes,
        detection
      }));
      if (reasonEl) {
        reasonEl.textContent = `${badge}${aiRes.usedVision ? ' (Vision)' : ''}: ${note}`;
      }
    } catch (err) {
      if (myToken === py3sAiAnalyzeToken) {
        await applyOfflineSmartFallback(draft, detection, isAutoOpen);
      }
      console.warn('[Py3s AI Auto-Preset] fallback:', err);
    } finally {
      if (myToken === py3sAiAnalyzeToken) {
        if (aiBtn) {
          aiBtn.disabled = false;
          aiBtn.textContent = '🤖 AI Auto-Preset';
        }
        setConfirmReady(true);
      }
    }
  };

  window.openPy3sConfigModalForDrop = function ({ url, prompt = 'Idol 3D', dropX = null, dropZ = null } = {}) {
    if (!url || isGeneratingIdol3D) return;
    if (typeof window.closeConceptImagePreview === 'function') window.closeConceptImagePreview();
    if (typeof window.toggleImageBagModal === 'function') window.toggleImageBagModal(false);
    if (typeof window.togglePlacedItemsModal === 'function') window.togglePlacedItemsModal(false);
    window.__MatchanuPendingIdolDrop = null;

    const bridge = window.__MatchanuConjurerBridge;
    if (bridge && typeof bridge.isPlacementMode === 'function' && bridge.isPlacementMode() && typeof window.togglePlacementMode === 'function') {
      window.togglePlacementMode(false);
    }

    const modal = document.getElementById('matchanu-py3s-config-modal');
    if (!modal) {
      generateIdol3DFromImage(url, prompt, dropX, dropZ, null);
      return;
    }

    const placement = bridge?.showPendingPlacement?.(dropX, dropZ);
    if (placement) {
      dropX = placement.x;
      dropZ = placement.z;
    }
    activePy3sDropDraft = { url, prompt, dropX, dropZ };
    userEditedPy3sName = false;
    userEditedPy3sPrompt = false;
    defaultPy3sSystemPrompt = buildDefaultPy3sSystemPrompt({
      rawPrompt: prompt,
      detection: detectPy3sCategoryFromPrompt(prompt)
    });
    const thumbEl = document.getElementById('py3s-cfg-thumb');
    const nameEl = document.getElementById('py3s-cfg-filename');
    const coordsEl = document.getElementById('py3s-cfg-coords');
    if (thumbEl) thumbEl.src = url;
    if (nameEl) {
      nameEl.value = extractConciseNameFromPrompt(prompt) || sanitizePy3sBaseName(prompt);
    }
    applyDefaultSystemPromptIfNeeded(defaultPy3sSystemPrompt, true);
    if (coordsEl) {
      coordsEl.textContent = (typeof dropX === 'number' && typeof dropZ === 'number')
        ? `📍 Drop on Sand (X: ${dropX.toFixed(1)}, Z: ${dropZ.toFixed(1)})`
        : '📍 Place on Sand in front of SangThong';
    }

    modal.style.display = 'flex';
    window.applySmartDetectToPy3sModal(true);
  };

  window.closePy3sConfigModal = function () {
    py3sAiAnalyzeToken++;
    const modal = document.getElementById('matchanu-py3s-config-modal');
    if (modal) modal.style.display = 'none';
    const aiBtn = document.getElementById('py3s-cfg-ai-btn');
    if (aiBtn) {
      aiBtn.disabled = false;
      aiBtn.textContent = '🤖 AI Auto-Preset';
    }
    const actionsRow = document.getElementById('py3s-cfg-actions');
    if (actionsRow) actionsRow.style.display = 'flex';
    const loadingStatus = document.getElementById('py3s-cfg-loading-status');
    if (loadingStatus) loadingStatus.style.display = 'none';
    const confirmBtn = document.getElementById('btn-confirm-py3s-convert');
    if (confirmBtn) {
      confirmBtn.disabled = false;
      confirmBtn.style.display = 'inline-flex';
    }
    if (activePy3sDropDraft) window.__MatchanuConjurerBridge?.hidePendingPlacement?.();
    activePy3sDropDraft = null;
  };

  window.confirmPy3sConfigAndSummon = function () {
    const confirmBtn = document.getElementById('btn-confirm-py3s-convert');
    if ((confirmBtn && confirmBtn.disabled) || !activePy3sDropDraft || !activePy3sDropDraft.url) return;
    const draft = activePy3sDropDraft;
    const fileName = sanitizePy3sBaseName(document.getElementById('py3s-cfg-filename')?.value || draft.prompt);
    const heightMm = Math.max(20, Math.min(500, Number(document.getElementById('py3s-cfg-height')?.value) || 120));
    const material = document.getElementById('py3s-cfg-material')?.value || 'PETG-CF';
    const layerHeight = Number(document.getElementById('py3s-cfg-layer')?.value) || 0.16;
    const infillPercent = Number(document.getElementById('py3s-cfg-infill')?.value) || 20;
    const supportType = document.getElementById('py3s-cfg-support')?.value || 'tree';
    const supportPlacement = document.getElementById('py3s-cfg-placement')?.value || 'build-plate';
    const overhangAngleDeg = Number(document.getElementById('py3s-cfg-overhang')?.value) || 45;
    const objectType = document.getElementById('py3s-cfg-category')?.value || 'rigid-solid';
    const exportMode = document.getElementById('py3s-cfg-exportmode')?.value || 'full';
    const systemPromptRaw = document.getElementById('py3s-cfg-system-prompt')?.value || '';
    const systemPrompt = systemPromptRaw.trim() || defaultPy3sSystemPrompt;
    const estimatedWeightG = estimatePy3sPrintWeightG(heightMm, material, infillPercent, supportType);

    const py3sConfig = {
      fileName: `${fileName}.py3s`,
      objectType,
      heightMm,
      material,
      layerHeight,
      infillPercent,
      supportType,
      supportPlacement,
      overhangAngleDeg,
      exportMode,
      systemPrompt,
      estimatedWeightG,
      includePrintModel: exportMode === 'full'
    };

    window.closePy3sConfigModal();
    generateIdol3DFromImage(draft.url, fileName, draft.dropX, draft.dropZ, py3sConfig);
  };

  function armPendingIdolPlacement(imageUrl, prompt) {
    if (!imageUrl || isGeneratingIdol3D) return;
    if (typeof window.closeConceptImagePreview === 'function') window.closeConceptImagePreview();
    if (typeof window.toggleImageBagModal === 'function') window.toggleImageBagModal(false);
    if (typeof window.togglePlacedItemsModal === 'function') window.togglePlacedItemsModal(false);

    window.__MatchanuPendingIdolDrop = {
      url: imageUrl,
      prompt: prompt || 'Idol 3D'
    };

    if (typeof window.togglePlacementMode === 'function') {
      window.togglePlacementMode(true);
    } else {
      window.openPy3sConfigModalForDrop({ url: imageUrl, prompt });
    }
  }

  window.onSlotEDrop = function (e) {
    e.preventDefault();
    e.stopPropagation();
    window.onSlotEDragLeave();
    extractDroppedImagePayload(e, (payload) => {
      window.openPy3sConfigModalForDrop({
        url: payload.url,
        prompt: payload.prompt,
        dropX: null,
        dropZ: null
      });
    });
  };

  window.sendGeneratedImageToSlotE = function (imageUrl, prompt) {
    armPendingIdolPlacement(imageUrl, prompt);
  };

  // Allow dropping images directly onto the 3D beach canvas to open .py3s config modal at drop coordinates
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
        window.openPy3sConfigModalForDrop({
          url: payload.url,
          prompt: payload.prompt,
          dropX,
          dropZ
        });
      });
    });
  }

  async function uploadImageToR2IfNeeded(imageUrl, falKey = '') {
    if (!imageUrl || (!imageUrl.startsWith('data:') && !imageUrl.startsWith('blob:'))) {
      return imageUrl;
    }
    try {
      const resp = await fetch(imageUrl);
      const blob = await resp.blob();
      const mimeType = (blob.type && blob.type.startsWith('image/')) ? blob.type : 'image/png';
      const ext = mimeType.includes('jpeg') || mimeType.includes('jpg') ? 'jpg' : mimeType.includes('webp') ? 'webp' : 'png';
      const filename = `idol_input_${Date.now()}.${ext}`;

      // 1. Upload via pygrass-media-uploader (preserves real Content-Type: image/png so Fal.ai accepts it)
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 18000);
      try {
        const keyPath = `3d-models/${filename}`;
        const workerUrl = `https://pygrass-media-uploader.patjung-unity.workers.dev/${keyPath}`;
        const uploadRes = await fetch(workerUrl, {
          method: 'PUT',
          headers: {
            'Authorization': 'Bearer pgr_chat_r2_upload_token_default',
            'Content-Type': mimeType
          },
          body: blob,
          signal: controller.signal
        });
        if (uploadRes.ok) {
          // Verify public URL serves valid image/* CORS headers directly from worker
          return workerUrl;
        }
      } finally {
        clearTimeout(timer);
      }

      // 2. Fallback: Official Fal.ai Storage upload when Fal key is provided
      if (falKey) {
        const initRes = await fetch('https://rest.alpha.fal.ai/storage/upload/initiate', {
          method: 'POST',
          headers: {
            'Authorization': `Key ${falKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ file_name: filename, content_type: mimeType })
        });
        if (initRes.ok) {
          const { upload_url, file_url } = await initRes.json();
          if (upload_url && file_url) {
            const putRes = await fetch(upload_url, {
              method: 'PUT',
              headers: { 'Content-Type': mimeType },
              body: blob
            });
            if (putRes.ok) return file_url;
          }
        }
      }
    } catch (err) {
      console.warn('[Slot E] Public image upload failed, using inline URI:', err);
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

  function loadGlbPreview(glbUrl) {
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
          resolve(solidRoot);
        },
        undefined,
        (err) => reject(err || new Error('Failed to load Idol GLB'))
      );
    });
  }

  function buildDenseSplatFromMeshGroup(solidRoot) {
    const ptsPos = [];
    const ptsCol = [];
    const fallbackColor = new THREE.Color(0xfacc15);
    solidRoot.updateMatrixWorld(true);
    solidRoot.traverse((child) => {
      if (child.isMesh && child.geometry && child.geometry.attributes && child.geometry.attributes.position) {
        const posAttr = child.geometry.attributes.position;
        const colAttr = child.geometry.attributes.color;
        const matColor = (child.material && child.material.color) ? child.material.color : fallbackColor;
        const v = new THREE.Vector3();
        const step = Math.max(1, Math.floor(posAttr.count / 14000));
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
    return new THREE.Points(splatGeo, new THREE.PointsMaterial({
      size: 0.052,
      vertexColors: true,
      transparent: false,
      blending: THREE.NormalBlending
    }));
  }

  function convertMatchanuModel(source, format, placement, config) {
    return new Promise((resolve, reject) => {
      const worker = new Worker('js/libs/matchanu-model-worker.js?v=1', { type: 'module' });
      const finish = (error, result) => {
        clearTimeout(timeout);
        worker.terminate();
        if (error) reject(new Error(error));
        else resolve(result);
      };
      const timeout = setTimeout(() => finish('3D mesh conversion timed out'), 120000);
      worker.onmessage = ({ data }) => finish(data.error, data);
      worker.onerror = (error) => finish(error.message || '3D mesh worker failed');
      try {
        worker.postMessage({ source, format, placement, config }, [source]);
      } catch (error) {
        finish(error.message);
      }
    });
  }

  function geometryFromWorker({ positions, indices }) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setIndex(new THREE.BufferAttribute(indices, 1));
    return geometry;
  }

  // Shared materials for lightweight Collision Overlay across all summoned models
  let _collisionDepthMaskMat = null;
  let _collisionWireEdgeMat = null;
  let _collisionWireMeshMat = null;

  // Build clean cyan Wireframe Collision Overlay (Depth Occluder + Crisp Feature Edges) + 2D/height footprint
  function buildAiAssistantCollisionOverlay(colliderGeometry) {
    const geo = colliderGeometry;
    if (!geo.boundingBox) geo.computeBoundingBox();

    if (!_collisionDepthMaskMat) {
      _collisionDepthMaskMat = new THREE.MeshBasicMaterial({
        colorWrite: false,
        depthWrite: true,
        depthTest: true,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: 1.0,
        polygonOffsetUnits: 1.0
      });
    }
    if (!_collisionWireEdgeMat) {
      _collisionWireEdgeMat = new THREE.LineBasicMaterial({
        color: 0x00f0ff,
        transparent: true,
        opacity: 0.92,
        depthTest: true,
        depthWrite: false
      });
    }
    if (!_collisionWireMeshMat) {
      _collisionWireMeshMat = new THREE.MeshBasicMaterial({
        color: 0x00f0ff,
        wireframe: true,
        transparent: true,
        opacity: 0.72,
        depthTest: true,
        depthWrite: false
      });
    }

    const group = new THREE.Group();
    group.name = 'splat-collision-overlay-group';

    // Depth-only occluder inside overlay pass so rear wireframe edges don't clutter front faces
    const depthMesh = new THREE.Mesh(geo, _collisionDepthMaskMat);
    depthMesh.name = 'splat-collision-depth-mask';
    depthMesh.renderOrder = 1;
    group.add(depthMesh);

    const triCount = geo.index ? (geo.index.count / 3) : (geo.attributes.position ? geo.attributes.position.count / 3 : 0);
    let wireObj;
    if (triCount > 0 && triCount <= 100000) {
      const edgeThreshold = triCount > 35000 ? 32 : 26;
      const edgeGeo = new THREE.EdgesGeometry(geo, edgeThreshold);
      wireObj = new THREE.LineSegments(edgeGeo, _collisionWireEdgeMat);
    } else {
      wireObj = new THREE.Mesh(geo, _collisionWireMeshMat);
    }
    wireObj.name = 'splat-collision-wireframe';
    wireObj.renderOrder = 2;
    group.add(wireObj);

    // Extract accurate 2D/height footprint for character ground & platform collision
    const footprint = window.MatchanuPresets?.extractShapeFootprint?.(depthMesh, 1.0) || null;
    group.userData.shapeFootprint = footprint;
    group.visible = false;
    return group;
  }

  async function loadMatchanu15MeshBundle({ splatUrl = '', glbUrl = '' } = {}, printConfig) {
    let solidRoot = new THREE.Group();
    let collisionMesh = null;
    let exportBlob = null;
    let source = null;
    let placement;
    let visualSize;
    const cleanUrl = splatUrl.split(/[?#]/)[0].toLowerCase();
    const format = cleanUrl.endsWith('.ply') ? 'ply' : (cleanUrl.endsWith('.ksplat') ? 'ksplat' : 'splat');

    const G3D = window['Gaussian Splats 3D'] || window.GaussianSplats3D;
    let splatsNode = null;

    if (splatUrl) {
      try {
        const resp = await fetch(splatUrl, { mode: 'cors' });
        if (!resp.ok) throw new Error(`Gaussian download failed (${resp.status})`);
        source = await resp.arrayBuffer();
        if (G3D?.DropInViewer) {
          const blobUrl = URL.createObjectURL(new Blob([source], { type: 'application/octet-stream' }));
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
          try {
            await viewer.addSplatScene(blobUrl, {
              format: format === 'ply' ? G3D.SceneFormat.Ply : (format === 'ksplat' ? G3D.SceneFormat.KSplat : G3D.SceneFormat.Splat),
              // Match the Y-up frame used for the print and collision meshes.
              rotation: [1, 0, 0, 0],
              splatAlphaRemovalThreshold: 12,
              showLoadingUI: false
            });
            if (viewer.splatMesh) viewer.splatMesh.renderOrder = 20;
            if (viewer.callbackMesh) viewer.callbackMesh.renderOrder = 19;
          } finally {
            URL.revokeObjectURL(blobUrl);
          }

          const bounds = viewer.splatMesh.computeBoundingBox(true);
          const size = bounds.getSize(new THREE.Vector3());
          const center = bounds.getCenter(new THREE.Vector3());
          const scale = 2.2 / Math.max(size.x, size.y, size.z, 0.001);
          // Keep grounding and sizing on the viewer while the outer group animates.
          viewer.scale.setScalar(scale);
          viewer.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
          placement = { scale, offset: viewer.position.toArray() };
          visualSize = size.multiplyScalar(scale);

          const splatContainer = new THREE.Group();
          splatContainer.add(viewer);
          splatsNode = splatContainer;
        }
      } catch (splatErr) {
        console.warn('[Matchanu 1.5] DropInViewer .ply/.splat load failed, falling back to mesh splats:', splatErr);
      }
    }

    if (source && format !== 'ksplat') {
      try {
        const model = await convertMatchanuModel(source, format, placement, printConfig);
        const solidGeometry = geometryFromWorker(model.solid);
        solidGeometry.computeVertexNormals();
        solidRoot.add(new THREE.Mesh(solidGeometry, new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.62 })));
        const colliderGeometry = geometryFromWorker(model.collider);
        collisionMesh = buildAiAssistantCollisionOverlay(colliderGeometry);
        if (model.container) exportBlob = new Blob([model.container], { type: 'application/octet-stream' });
        if (model.exportError) console.warn('[Matchanu 1.5] Container export:', model.exportError);
      } catch (error) {
        console.warn('[Matchanu 1.5] Surface reconstruction:', error);
      }
    }

    if (!splatsNode && solidRoot.children.length) splatsNode = buildDenseSplatFromMeshGroup(solidRoot);

    if ((!splatsNode || !solidRoot.children.length) && glbUrl) {
      try {
        const preview = await loadGlbPreview(glbUrl);
        let hasTriangles = false;
        preview.traverse((child) => { if (child.isMesh && child.geometry?.getAttribute('position')?.count >= 3) hasTriangles = true; });
        if (hasTriangles && !solidRoot.children.length) solidRoot = preview;
        if (!splatsNode) splatsNode = hasTriangles ? buildDenseSplatFromMeshGroup(preview) : preview;
      } catch (error) {
        console.warn('[Matchanu 1.5] GLB preview:', error);
      }
    }

    if (!splatsNode) throw new Error('No 3D splat or mesh output could be mounted');

    const boundsSource = solidRoot.children.length ? solidRoot : splatsNode;
    const box = visualSize
      ? new THREE.Box3(new THREE.Vector3(-visualSize.x / 2, 0, -visualSize.z / 2), new THREE.Vector3(visualSize.x / 2, visualSize.y, visualSize.z / 2))
      : new THREE.Box3().setFromObject(boundsSource);
    const sz = new THREE.Vector3();
    const ctr = new THREE.Vector3();
    box.getSize(sz);
    box.getCenter(ctr);

    if (!collisionMesh) {
      const hullGeo = new THREE.BoxGeometry(Math.max(sz.x, 0.7), Math.max(sz.y, 0.7), Math.max(sz.z, 0.7));
      hullGeo.translate(ctr.x, ctr.y, ctr.z);
      collisionMesh = buildAiAssistantCollisionOverlay(hullGeo);
      const fallbackFp = window.MatchanuPresets?.extractShapeFootprint?.(solidRoot, 1.0);
      if (fallbackFp && fallbackFp.length > 0) {
        collisionMesh.userData.shapeFootprint = fallbackFp;
      }
    }

    const seed = new THREE.Mesh(
      new THREE.BoxGeometry(Math.max(sz.x, 0.8), Math.max(sz.y, 0.8), Math.max(sz.z, 0.8)),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.7 })
    );
    seed.position.copy(ctr);

    return {
      splats: splatsNode,
      solid: solidRoot,
      collisionMesh,
      seed,
      exportBlob,
      boxSize: [Math.max(sz.x, 0.7), Math.max(sz.y, 0.7), Math.max(sz.z, 0.7)]
    };
  }

  let _fallbackGaussianDotTex = null;
  function getFallbackGaussianDotTexture() {
    if (_fallbackGaussianDotTex) return _fallbackGaussianDotTex;
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.55, 'rgba(255,255,255,0.92)');
    grad.addColorStop(0.85, 'rgba(255,255,255,0.35)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    _fallbackGaussianDotTex = new THREE.CanvasTexture(c);
    return _fallbackGaussianDotTex;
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

        // Flood-fill from image borders to remove solid white / studio backdrop cleanly
        const totalPx = res * res;
        const isBackdrop = new Uint8Array(totalPx);
        const isNearWhiteOrClear = (pxIdx) => {
          const i4 = pxIdx * 4;
          const r = pixels[i4], g = pixels[i4 + 1], b = pixels[i4 + 2], a = pixels[i4 + 3];
          if (a < 40) return true;
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          return (maxC > 224 && minC > 212 && (maxC - minC) < 28);
        };
        const queue = [];
        for (let x = 0; x < res; x++) {
          queue.push(x, (res - 1) * res + x);
        }
        for (let y = 1; y < res - 1; y++) {
          queue.push(y * res, y * res + (res - 1));
        }
        while (queue.length > 0) {
          const p = queue.pop();
          if (isBackdrop[p] || !isNearWhiteOrClear(p)) continue;
          isBackdrop[p] = 1;
          const px = p % res;
          const py = (p - px) / res;
          if (px > 0) queue.push(p - 1);
          if (px < res - 1) queue.push(p + 1);
          if (py > 0) queue.push(p - res);
          if (py < res - 1) queue.push(p + res);
        }

        const ptsPos = [];
        const ptsCol = [];
        const validCells = [];

        for (let y = 0; y < res; y++) {
          for (let x = 0; x < res; x++) {
            const p = y * res + x;
            if (isBackdrop[p]) continue;
            const idx = p * 4;
            const r = pixels[idx];
            const g = pixels[idx + 1];
            const b = pixels[idx + 2];
            const a = pixels[idx + 3];
            const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            if (a < 40) continue;

            const wx = (x / (res - 1) - 0.5) * 1.9;
            const wy = (1 - y / (res - 1)) * 1.9 + 0.25;
            const depth = 0.16 + (1.0 - Math.abs(lum - 0.5)) * 0.44;

            validCells.push({ wx, wy, depth, r: r / 255, g: g / 255, b: b / 255 });

            const layerSteps = [-0.5, -0.17, 0.17, 0.5];
            for (let li = 0; li < layerSteps.length; li++) {
              const jx = (Math.random() - 0.5) * 0.015;
              const jy = (Math.random() - 0.5) * 0.015;
              ptsPos.push(wx + jx, wy + jy, layerSteps[li] * depth);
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
          size: 0.11,
          map: getFallbackGaussianDotTexture(),
          alphaTest: 0.08,
          vertexColors: true,
          transparent: false,
          blending: THREE.NormalBlending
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

        const reliefBox = new THREE.Box3().setFromObject(solidGroup);
        const rSz = new THREE.Vector3();
        const rCtr = new THREE.Vector3();
        reliefBox.getSize(rSz);
        reliefBox.getCenter(rCtr);
        const reliefHullGeo = new THREE.BoxGeometry(Math.max(rSz.x, 0.7), Math.max(rSz.y, 0.7), Math.max(rSz.z, 0.6));
        reliefHullGeo.translate(rCtr.x, rCtr.y, rCtr.z);
        const collisionMesh = buildAiAssistantCollisionOverlay(reliefHullGeo);
        const cellFp = [];
        const fpBuckets = new Map();
        validCells.forEach((cell) => {
          const gx = Math.round(cell.wx / 0.28);
          const gz = Math.round(0 / 0.28);
          const key = `${gx},${gz}`;
          const prev = fpBuckets.get(key);
          if (!prev) {
            fpBuckets.set(key, { x: cell.wx, z: 0, r: 0.28, maxY: cell.wy + 0.05 });
          } else if (cell.wy + 0.05 > prev.maxY) {
            prev.maxY = cell.wy + 0.05;
          }
        });
        fpBuckets.forEach((pt) => cellFp.push(pt));
        if (cellFp.length > 0) collisionMesh.userData.shapeFootprint = cellFp;

        const seed = new THREE.Mesh(
          new THREE.BoxGeometry(2.0, 2.2, 0.7),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.7 })
        );
        seed.position.y = 1.1;

        resolve({
          splats,
          solid: solidGroup,
          collisionMesh,
          seed,
          boxSize: [Math.max(rSz.x, 0.7), Math.max(rSz.y, 0.7), Math.max(rSz.z, 0.6)]
        });
      };
      img.onerror = () => {
        resolve(getPresetConchFallback());
      };
      img.src = imageUrl;
    });
  }

  function extractStringUrl(c) {
    if (typeof c === 'string' && c.trim()) return c.trim();
    if (c && typeof c === 'object' && typeof c.url === 'string' && c.url.trim()) return c.url.trim();
    return '';
  }

  function isSplatFileUrl(u) {
    if (!u) return false;
    const clean = u.split('?')[0].split('#')[0].toLowerCase();
    return clean.endsWith('.ply') || clean.endsWith('.splat') || clean.endsWith('.ksplat');
  }

  function isGlbFileUrl(u) {
    if (!u) return false;
    const clean = u.split('?')[0].split('#')[0].toLowerCase();
    return clean.endsWith('.glb') || clean.endsWith('.gltf');
  }

  function extractMatchanu3DUrls(obj) {
    if (!obj || typeof obj !== 'object') return { splatUrl: '', glbUrl: '' };
    const p = obj.payload && typeof obj.payload === 'object' ? obj.payload : obj;
    const raw = p.raw && typeof p.raw === 'object' ? p.raw : (obj.raw && typeof obj.raw === 'object' ? obj.raw : {});

    // speridlabs/idol returns model_mesh as .ply 3DGS and model_glb as .glb preview
    const splatCandidates = [
      p.ply_url, p.ply, p.gaussian_splat, p.model_splat, p.splat, p.model_file, p.model_mesh,
      raw.ply_url, raw.ply, raw.gaussian_splat, raw.model_splat, raw.splat, raw.model_file, raw.model_mesh,
      obj.ply_url, obj.ply, obj.gaussian_splat, obj.model_splat, obj.model_file, obj.model_mesh
    ].map(extractStringUrl).filter(Boolean);

    const glbCandidates = [
      p.glb_file, p.model_glb, p.glb, p.mesh_url, p.model_mesh,
      raw.glb_file, raw.model_glb, raw.glb, raw.mesh_url, raw.model_mesh,
      obj.glb_file, obj.model_glb, obj.glb, obj.model_mesh
    ].map(extractStringUrl).filter(Boolean);

    const splatUrl = splatCandidates.find(isSplatFileUrl) || '';
    const glbUrl = glbCandidates.find(isGlbFileUrl) || glbCandidates.find((u) => !isSplatFileUrl(u)) || '';
    return { splatUrl, glbUrl };
  }

  async function generateIdol3DFromImage(imageUrl, prompt = 'Idol 3D', customX = null, customZ = null, py3sConfig = null) {
    if (!imageUrl || isGeneratingIdol3D) return;
    isGeneratingIdol3D = true;
    const cleanPrompt = String(prompt || 'Idol 3D').slice(0, 60);
    const bridge = window.__MatchanuConjurerBridge;
    window.__MatchanuPendingIdolDrop = null;

    if (bridge && typeof bridge.isPlacementMode === 'function' && bridge.isPlacementMode() && typeof window.togglePlacementMode === 'function') {
      window.togglePlacementMode(false);
    }

    try {
      const placement = bridge?.showPendingPlacement?.(customX, customZ);
      if (typeof window.startConjuringRitual === 'function') {
        window.startConjuringRitual();
      }

      let meshBundle = null;
      let engineLabel = 'Pixel-3DGS Relief';
      let onlineErrorReason = '';
      const falKey = window.getSangThongUnifiedFalKey ? window.getSangThongUnifiedFalKey() : (localStorage.getItem('fal_api_key') || '').trim();

      try {
        const publicImgUrl = await uploadImageToR2IfNeeded(imageUrl, falKey);
        const headers = { 'Content-Type': 'application/json' };
        if (falKey) headers['Authorization'] = `Key ${falKey}`;

        const payload = {
          image_url: publicImgUrl,
          prompt: cleanPrompt,
          fal_model: 'speridlabs/idol',
          image_type: 'synthetic',
          num_gaussians: 262144
        };
        if (falKey) payload.fal_api_key = falKey;

        let genRes = null;
        for (let attempt = 0; attempt < 2; attempt++) {
          const controller = new AbortController();
          // Matchanu 1.5 worker polls Fal internally up to 50s before returning
          const timeoutId = setTimeout(() => controller.abort(), 95000);
          try {
            genRes = await fetch('https://matchanu-api-1-5.patjung-unity.workers.dev/v1/3d/generations', {
              method: 'POST',
              headers,
              signal: controller.signal,
              body: JSON.stringify(payload)
            });
            if (genRes.ok || (genRes.status >= 400 && genRes.status < 500)) break;
            if (attempt === 0) {
              await new Promise(r => setTimeout(r, 1500));
            }
          } catch (netErr) {
            if (attempt === 1) throw netErr;
            await new Promise(r => setTimeout(r, 1500));
          } finally {
            clearTimeout(timeoutId);
          }
        }

        if (genRes && genRes.ok) {
          let jobData = await genRes.json();
          let outputs = extractMatchanu3DUrls(jobData);
          if (!outputs.splatUrl && !outputs.glbUrl && jobData.id) {
            let pollErrors = 0;
            for (let attempt = 0; attempt < 28; attempt++) {
              await new Promise(r => setTimeout(r, 2500));
              const pollCtrl = new AbortController();
              const pollTimer = setTimeout(() => pollCtrl.abort(), 12000);
              let pollRes = null;
              try {
                pollRes = await fetch(`https://matchanu-api-1-5.patjung-unity.workers.dev/v1/3d/operations?id=${encodeURIComponent(jobData.id)}&fal_model=speridlabs/idol`, {
                  method: 'POST',
                  headers,
                  signal: pollCtrl.signal,
                  body: JSON.stringify(falKey ? { id: jobData.id, fal_model: 'speridlabs/idol', fal_api_key: falKey } : { id: jobData.id, fal_model: 'speridlabs/idol' })
                });
              } catch (pollNetErr) {
                pollErrors++;
                if (pollErrors >= 3) throw pollNetErr;
                continue;
              } finally {
                clearTimeout(pollTimer);
              }
              if (!pollRes.ok) {
                if (pollRes.status >= 500 && pollErrors < 2) {
                  pollErrors++;
                  continue;
                }
                onlineErrorReason = `Polling HTTP ${pollRes.status}`;
                break;
              }
              pollErrors = 0;
              jobData = await pollRes.json();
              outputs = extractMatchanu3DUrls(jobData);
              if (outputs.splatUrl || outputs.glbUrl) break;
              if (jobData.status === 'FAILED') {
                onlineErrorReason = 'Cloud 3D job failed';
                break;
              }
            }
          }
          if (outputs.splatUrl || outputs.glbUrl) {
            meshBundle = await loadMatchanu15MeshBundle(outputs, py3sConfig || {
              fileName: `${sanitizePy3sBaseName(cleanPrompt)}.py3s`, heightMm: 120,
            });
            engineLabel = outputs.splatUrl ? 'Matchanu 1.5 (3DGS)' : 'Matchanu 1.5 (Mesh)';
            if (!meshBundle.exportBlob && typeof appendMynaMessage === 'function') {
              appendMynaMessage(meshBundle.collisionMesh
                ? 'The collision and solid previews are ready. The .py3s package could not be created.'
                : 'The visual preview is ready. Collision and print files could not be created for this result.', 'bot');
            }
          } else if (!onlineErrorReason) {
            onlineErrorReason = 'No 3D splat or mesh returned';
          }
        } else if (genRes) {
          const errText = await genRes.text().catch(() => '');
          onlineErrorReason = genRes.status === 401 || genRes.status === 403
            ? `HTTP ${genRes.status}: Studio access unauthorized`
            : genRes.status === 402
              ? 'HTTP 402: Studio credits exhausted'
              : `HTTP ${genRes.status}${errText ? ' (' + errText.slice(0, 60) + ')' : ''}`;
        }
      } catch (err) {
        const msg = err && err.message ? String(err.message) : '';
        onlineErrorReason = (err && err.name === 'AbortError')
          ? 'Cloud 3D request timed out'
          : (msg && !/failed to fetch|networkerror|load failed/i.test(msg))
            ? msg
            : 'Cloud 3D service unreachable';
        console.warn('[Slot E] Cloud 3D fallback to Pixel-3DGS Relief:', err);
      }

      if (!meshBundle) {
        if (falKey && onlineErrorReason && typeof appendMynaMessage === 'function') {
          appendMynaMessage(`ℹ️ Cloud 3D unavailable (${onlineErrorReason}) — sculpted a local <strong>Pixel-3DGS 3D Relief</strong> immediately!`, 'bot');
        }
        meshBundle = await createPixelReliefSculptureFromImage(imageUrl, cleanPrompt);
        if (typeof appendMynaMessage === 'function') {
          appendMynaMessage('Local relief preview is ready. Collision and print export require a Matchanu 1.5 Gaussian result.', 'bot');
        }
      }

      if (bridge && typeof bridge.registerSummonedMeshBundle === 'function') {
        const specSuffix = py3sConfig ? ` • ${py3sConfig.material} ${py3sConfig.heightMm}mm` : '';
        bridge.registerSummonedMeshBundle({
          modelType: 'idol',
          name: `${cleanPrompt} (${engineLabel}${specSuffix})`,
          icon: '🗿',
          thumbnailUrl: imageUrl,
          meshBundle,
          customX: placement?.x ?? customX,
          customZ: placement?.z ?? customZ,
          py3sConfig
        });
      }
    } finally {
      isGeneratingIdol3D = false;
      bridge?.hidePendingPlacement?.();
      // ⭐ เมื่อเจนเสร็จ ให้สลับร่างกลับเป็นพระสังข์ทองต้นฉบับ (character.glb) และแสดงท่าดีใจ (Victory Idle)
      if (typeof window.finishConjuringRitual === 'function') {
        window.finishConjuringRitual();
      }
    }
  }
})();
