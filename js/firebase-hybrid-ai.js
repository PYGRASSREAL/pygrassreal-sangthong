// =============================================================================
// PYGRASSREAL SANGTHONG - FIREBASE AI LOGIC HYBRID INFERENCE & APP CHECK MODULE
// Routes prompts between On-Device Gemini Nano (Chrome) & Cloud Gemini via
// Firebase AI Logic SDK (InferenceMode.PREFER_ON_DEVICE) + Firebase App Check.
// =============================================================================
import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app-check.js';
import { getAI, getGenerativeModel, GoogleAIBackend, InferenceMode } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-ai.js';

const LS_FIREBASE_CFG_KEY = 'sangthong_firebase_config';
const LS_APPCHECK_SITE_KEY = 'sangthong_appcheck_site_key';

let firebaseApp = null;
let appCheckInstance = null;
let firebaseAI = null;
let hybridModel = null;
let lastKnownSource = 'detecting';
let lastHybridError = '';
let localConfigAttempted = false;

async function ensureLocalFirebaseConfigLoaded() {
  if (localConfigAttempted || window.SANGTHONG_FIREBASE_CONFIG) return;
  localConfigAttempted = true;
  try {
    await import('./firebase-config.js?v=20261128_appcheck');
  } catch (_) {
    // Optional file: absent on fresh GitHub clones, present on Firebase Hosting
  }
}

function readStoredFirebaseConfig() {
  if (window.SANGTHONG_FIREBASE_CONFIG && window.SANGTHONG_FIREBASE_CONFIG.apiKey) {
    return window.SANGTHONG_FIREBASE_CONFIG;
  }
  try {
    const raw = localStorage.getItem(LS_FIREBASE_CFG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.apiKey && parsed.projectId) {
      return parsed;
    }
  } catch (_) {}
  return null;
}

function updateStatusPill(mode, text) {
  lastKnownSource = mode;
  const pill = document.getElementById('hybrid-ai-status-pill');
  if (!pill) return;
  pill.classList.remove('is-ondevice', 'is-cloud', 'is-local');
  if (mode === 'on-device') {
    pill.classList.add('is-ondevice');
  } else if (mode === 'cloud') {
    pill.classList.add('is-cloud');
  } else {
    pill.classList.add('is-local');
  }
  pill.textContent = text;
}

const NANO_LANG_OPTS = { expectedOutputs: [{ type: 'text', languages: ['en'] }] };

async function checkChromeOnDeviceNano() {
  try {
    if (typeof window.LanguageModel !== 'undefined' && typeof window.LanguageModel.availability === 'function') {
      const status = await window.LanguageModel.availability(NANO_LANG_OPTS);
      if (status === 'available' || status === 'readily' || status === 'downloadable') {
        return status;
      }
    }
    if (window.ai && window.ai.languageModel && typeof window.ai.languageModel.capabilities === 'function') {
      const caps = await window.ai.languageModel.capabilities();
      if (caps && caps.available && caps.available !== 'no') {
        return caps.available;
      }
    }
  } catch (_) {}
  return 'unavailable';
}

function initFirebaseHybridAI(forceReload = false) {
  if (forceReload) {
    hybridModel = null;
    firebaseAI = null;
  }
  const cfg = readStoredFirebaseConfig();
  if (!cfg) {
    return false;
  }

  try {
    const existing = getApps();
    firebaseApp = existing.length > 0 ? existing[0] : initializeApp(cfg);

    const isLocalHost = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    const siteKey = (window.SANGTHONG_APPCHECK_SITE_KEY || localStorage.getItem(LS_APPCHECK_SITE_KEY) || '').trim();
    const explicitDebugToken = (
      (typeof window.SANGTHONG_APPCHECK_DEBUG_TOKEN === 'string' && window.SANGTHONG_APPCHECK_DEBUG_TOKEN) ||
      localStorage.getItem('sangthong_appcheck_debug_token') ||
      ''
    ).trim();

    // Only initialize App Check on localhost when a registered debug token is explicitly supplied,
    // preventing 403 debug-token exchange spam in local dev while enforcing App Check on hosted origins.
    if (!appCheckInstance && siteKey && (!isLocalHost || explicitDebugToken)) {
      if (isLocalHost && explicitDebugToken) {
        self.FIREBASE_APPCHECK_DEBUG_TOKEN = explicitDebugToken;
      }
      appCheckInstance = initializeAppCheck(firebaseApp, {
        provider: new ReCaptchaEnterpriseProvider(siteKey),
        isTokenAutoRefreshEnabled: true
      });
    }

    firebaseAI = getAI(firebaseApp, { backend: new GoogleAIBackend() });
    hybridModel = getGenerativeModel(firebaseAI, {
      mode: InferenceMode.PREFER_ON_DEVICE,
      inCloudParams: { model: 'gemini-3.8-flash' }
    });
    return true;
  } catch (err) {
    console.warn('[Firebase Hybrid AI] Initialization skipped/failed:', err);
    hybridModel = null;
    return false;
  }
}

async function runChromeNanoPrompt(promptText, systemPrompt) {
  const fullPrompt = systemPrompt ? `${systemPrompt}\n\nUser: ${promptText}` : promptText;
  if (typeof window.LanguageModel !== 'undefined' && typeof window.LanguageModel.create === 'function') {
    const session = await window.LanguageModel.create({
      ...NANO_LANG_OPTS,
      initialPrompts: systemPrompt ? [{ role: 'system', content: systemPrompt }] : undefined
    });
    try {
      const reply = await session.prompt(promptText);
      return (reply || '').trim();
    } finally {
      if (typeof session.destroy === 'function') session.destroy();
    }
  }
  if (window.ai && window.ai.languageModel && typeof window.ai.languageModel.create === 'function') {
    const session = await window.ai.languageModel.create({ systemPrompt });
    try {
      const reply = await session.prompt(fullPrompt);
      return (reply || '').trim();
    } finally {
      if (typeof session.destroy === 'function') session.destroy();
    }
  }
  return '';
}

async function generateHybridReply(promptText, systemPrompt) {
  await ensureLocalFirebaseConfigLoaded();
  // 1. Primary path: Firebase AI Logic Hybrid SDK (InferenceMode.PREFER_ON_DEVICE + App Check)
  if (!hybridModel) initFirebaseHybridAI(false);
  if (firebaseAI) {
    const combined = systemPrompt ? `${systemPrompt}\n\nUser: ${promptText}` : promptText;
    const cloudCandidates = ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-3.5-flash-lite'];
    const withTimeout = (promise, ms) => Promise.race([
      promise,
      new Promise((_, reject) => setTimeout(() => reject(new Error(`Timeout after ${ms / 1000}s`)), ms))
    ]);
    for (let i = 0; i < cloudCandidates.length; i++) {
      const modelId = cloudCandidates[i];
      try {
        const model = i === 0 && hybridModel
          ? hybridModel
          : getGenerativeModel(firebaseAI, {
              mode: InferenceMode.PREFER_ON_DEVICE,
              inCloudParams: { model: modelId }
            });
        const result = await withTimeout(model.generateContent(combined), 12000);
        const response = result && result.response;
        const text = response && typeof response.text === 'function' ? response.text().trim() : '';
        if (text) {
          lastHybridError = '';
          const src = String((response && (response.inferenceSource || result.inferenceSource)) || '').toLowerCase();
          const isOnDevice = src.includes('device') || src.includes('local');
          const label = isOnDevice
            ? '⚡ On-Device (Gemini Nano via Firebase AI Logic)'
            : `☁️ Cloud (${modelId} via Firebase AI Logic)`;
          updateStatusPill(isOnDevice ? 'on-device' : 'cloud', label);
          return { text, source: isOnDevice ? 'on-device' : 'cloud', label };
        }
      } catch (err) {
        lastHybridError = (err && err.message) ? err.message : String(err || 'Unknown Firebase AI error');
        console.warn(`[Firebase AI Logic] Attempt ${i + 1} (${modelId}) failed:`, err);
      }
    }
  }

  // 2. Direct Chrome On-Device Gemini Nano path (works 100% offline without Firebase config)
  const nanoStatus = await checkChromeOnDeviceNano();
  if (nanoStatus === 'available' || nanoStatus === 'readily') {
    try {
      const text = await runChromeNanoPrompt(promptText, systemPrompt);
      if (text) {
        const label = '⚡ On-Device (Chrome Gemini Nano)';
        updateStatusPill('on-device', label);
        return { text, source: 'on-device', label };
      }
    } catch (err) {
      console.warn('[Chrome Gemini Nano] On-device prompt fallback:', err);
    }
  }

  return null;
}

async function refreshHybridStatusPill() {
  await ensureLocalFirebaseConfigLoaded();
  const hasFirebase = initFirebaseHybridAI(false);
  const nanoStatus = await checkChromeOnDeviceNano();
  if (nanoStatus === 'available' || nanoStatus === 'readily') {
    updateStatusPill(
      'on-device',
      hasFirebase ? '⚡ Hybrid Ready: On-Device Nano + Firebase Cloud' : '⚡ On-Device: Chrome Gemini Nano Ready'
    );
  } else if (hasFirebase) {
    updateStatusPill('cloud', '☁️ Cloud Ready: Firebase AI Logic + App Check');
  } else if ((localStorage.getItem('myna_chat_api_key') || localStorage.getItem('pygrass_personal_api_key') || '').trim()) {
    updateStatusPill('cloud', '☁️ Cloud Ready: Studio Hybrid AI');
  } else {
    updateStatusPill('local', '🪶 Hybrid Mode: Local Studio Engine');
  }
}

window.SangThongHybridAI = {
  init: initFirebaseHybridAI,
  refreshStatus: refreshHybridStatusPill,
  updateStatusPill,
  generateReply: generateHybridReply,
  getLastSource: () => lastKnownSource,
  getLastError: () => lastHybridError
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', refreshHybridStatusPill);
} else {
  refreshHybridStatusPill();
}
