// =============================================================================
// PYGRASSREAL SANGTHONG - MYNA CHAT ENGINE & HYBRID IMAGE GENERATOR
// Chat Log UI, Intent Router, Gemini/Hanuman Live Chat, Nano Banana Concept Art
// Depends on: ai-companion.js (showCharFloatingBubble, showMynaFloatingBubble,
//             playBirdChirp, triggerMynaAcrobatics), concept-art-2d.js
// =============================================================================

function appendMynaMessage(htmlText, sender) {
  const container = document.getElementById('myna-messages');
  if (!container) return;

  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const msgDiv = document.createElement('div');
  msgDiv.className = `myna-msg myna-${sender}`;

  const metaDiv = document.createElement('div');
  metaDiv.className = 'myna-msg-meta';

  if (sender === 'bot') {
    metaDiv.innerHTML = `<span class="myna-sender-name" style="color: var(--gold-light);">🦜 Golden Myna AI</span> <span class="myna-msg-time">${timeStr}</span>`;
  } else if (sender === 'user') {
    metaDiv.innerHTML = `<span class="myna-sender-name" style="color: #38bdf8;">🧑‍🚀 You (Prince Sang)</span> <span class="myna-msg-time">${timeStr}</span>`;
  } else {
    metaDiv.innerHTML = `<span class="myna-sender-name" style="color: #34d399;">● System</span> <span class="myna-msg-time">${timeStr}</span>`;
  }

  const bubbleDiv = document.createElement('div');
  bubbleDiv.className = 'myna-msg-bubble';
  bubbleDiv.innerHTML = htmlText;

  const isNearBottom = (container.scrollHeight - container.scrollTop - container.clientHeight) < 80;
  msgDiv.appendChild(metaDiv);
  msgDiv.appendChild(bubbleDiv);
  container.appendChild(msgDiv);
  if (isNearBottom || sender === 'user') {
    container.scrollTop = container.scrollHeight;
  }
  return msgDiv;
}

function appendMynaThinkingBubble() {
  const html = '<span class="myna-thinking-row"><span class="myna-spinner" aria-hidden="true"></span><span>AI กำลังคิดคำตอบ... (Thinking...)</span></span>';
  return appendMynaMessage(html, 'bot');
}

function removeMynaThinkingBubble(el) {
  if (el && el.parentNode) {
    el.parentNode.removeChild(el);
  }
}

function clearMynaMessages() {
  const container = document.getElementById('myna-messages');
  if (container) {
    container.innerHTML = `
      <div class="myna-msg myna-system">
        <div class="myna-msg-meta">
          <span class="myna-sender-name" style="color: #34d399;">● System</span>
          <span class="myna-msg-time">LOG RESET</span>
        </div>
        <div class="myna-msg-bubble" style="border-left-color: #34d399; font-style: italic; color: #94a3b8;">
          Chat log cleared. Ready for your next command or adventure... 🪶
        </div>
      </div>
    `;
  }
}

function switchChatTab() { }

// Vertical height drag-slider & wheel/pointer isolation for Myna Chat HUD
(function initChatScrollAndDrag() {
  function setup() {
    const chatHud = document.getElementById('myna-chat-hud');
    const dragHandle = document.getElementById('myna-drag-handle');
    const messageStream = document.getElementById('myna-messages');
    if (!chatHud || !dragHandle || !messageStream) return;

    chatHud.addEventListener('wheel', (e) => {
      e.stopPropagation();
    }, { passive: false });

    chatHud.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
    });

    let isDragging = false;
    let startY = 0;
    let startHeight = 160;
    let hasMoved = false;

    dragHandle.addEventListener('pointerdown', (e) => {
      isDragging = true;
      hasMoved = false;
      startY = e.clientY;
      startHeight = messageStream.offsetHeight || 160;
      dragHandle.classList.add('dragging');
      dragHandle.setPointerCapture(e.pointerId);
      e.preventDefault();
      e.stopPropagation();
    });

    dragHandle.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const deltaY = startY - e.clientY;
      if (Math.abs(deltaY) > 3) hasMoved = true;
      const newHeight = Math.min(360, Math.max(90, startHeight + deltaY));
      messageStream.style.height = `${newHeight}px`;
      messageStream.style.maxHeight = `${newHeight}px`;
    });

    const endDrag = (e) => {
      if (!isDragging) return;
      isDragging = false;
      dragHandle.classList.remove('dragging');
      try {
        if (e && e.pointerId) dragHandle.releasePointerCapture(e.pointerId);
      } catch (_) { }

      if (!hasMoved) {
        const curH = messageStream.offsetHeight || 160;
        const targetH = curH > 180 ? 130 : 240;
        messageStream.style.height = `${targetH}px`;
        messageStream.style.maxHeight = `${targetH}px`;
      }
    };

    dragHandle.addEventListener('pointerup', endDrag);
    dragHandle.addEventListener('pointercancel', endDrag);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setup);
  } else {
    setup();
  }
})();

// Main Myna chat command & lore responder (supports English + Thai keywords)
function talkMynaBird(query) {
  if (!query || !query.trim()) return;
  const userText = query.trim();

  appendMynaMessage(userText, 'user');
  showCharFloatingBubble(`🧑‍🚀 "${userText}"`);

  playBirdChirp();
  triggerMynaAcrobatics(0.6);

  const lower = userText.toLowerCase();
  let botReply = '';
  let shortSpeech = '';

  const wantsImageGen = (
    lower.includes('เจนรูป') ||
    lower.includes('สร้างรูป') ||
    lower.includes('วาดรูป') ||
    lower.includes('วาดภาพ') ||
    lower.includes('ภาพร่าง') ||
    lower.includes('banana') ||
    lower.includes('concept') ||
    lower.includes('image') ||
    lower.includes('generate') ||
    lower.includes('draw') ||
    lower.includes('เจนภาพ')
  );

  if (wantsImageGen) {
    triggerMynaAcrobatics(1.2);
    const cleanPrompt = userText
      .replace(/^(please\s*)?(generate|create|draw|make)\s+(an?\s+)?(image|concept|picture|art)?(\s+of)?\s*/i, '')
      .replace(/^(ช่วย|กรุณา)?(เจนรูป|สร้างรูป|วาดรูป|วาดภาพ|เจนภาพ)\s*/i, '')
      .trim() || 'glowing golden conch with intricate thai ornaments';
    setTimeout(() => {
      triggerMynaImageGeneration(cleanPrompt);
    }, 250);
    return;
  } else if (lower.includes('summon') || lower.includes('conjure') || lower.includes('เสก') || lower.includes('model') || lower.includes('โมเดล') || lower.includes('bench') || lower.includes('lotus') || lower.includes('carriage') || lower.includes('stele') || lower.includes('ตั่ง') || lower.includes('อ่างบัว') || lower.includes('ราชรถ') || lower.includes('เสา')) {
    let targetType = 'bench';
    if (lower.includes('bowl') || lower.includes('อ่าง')) targetType = 'lotus_bowl';
    else if (lower.includes('carriage') || lower.includes('รถ')) targetType = 'carriage';
    else if (lower.includes('stele') || lower.includes('pillar') || lower.includes('เสา')) targetType = 'lotus_stele';
    else if (lower.includes('lotus') || lower.includes('บัว')) targetType = 'lotus_bowl';

    if (typeof summonMatchanuAtPlayer === 'function') {
      summonMatchanuAtPlayer(targetType);
    }
    triggerMynaAcrobatics(1.4);
    botReply = 'Squawk! At your service, Master! I channeled the <strong>Matchanu 2.0 Engine</strong> to hydrate a <code>.py3s</code> model from its Dehydrated Seed right onto the sand ahead of you! Toggle between <code>.py3s (3DGS)</code> ⇄ <code>.py3s (Solid)</code> anytime! 🪄✨';
    shortSpeech = '3D model summoned onto the sand! 🪄✨';
  } else if (lower.includes('cave') || lower.includes('cavern') || lower.includes('ถ้ำ') || lower.includes('ถ้าทอง') || lower.includes('หินผา') || lower.includes('เรืองแสง') || lower.includes('ถ้ำทอง')) {
    botReply = 'The giant glowing crystal cave lies to the <strong>Northwest</strong> (X: -32, Z: -18). Turn left and walk straight toward the cliffside to see its grand entrance and blazing campfire! 🪨🔥';
    shortSpeech = 'Golden Cave is to the left! 🪨';
  } else if (lower.includes('island') || lower.includes('where') || lower.includes('เกาะ') || lower.includes('ที่ไหน') || lower.includes('สถานที่')) {
    botReply = 'This enchanted realm is <strong>Crystal Island (Koh Kaeo Phitsadan)</strong> from the classic Thai legend of Sang Thong! Surrounded by azure waves and sea foam, featuring the ancient Bamboo Hut, beachside campfire, and glowing cavern. 🏝️✨';
    shortSpeech = 'Welcome to Crystal Island! 🏝️';
  } else if (lower.includes('hut') || lower.includes('bamboo') || lower.includes('ngaw') || lower.includes('กระท่อม') || lower.includes('เงาะ') || lower.includes('เรือนไทย') || lower.includes('บ้าน')) {
    botReply = 'The traditional <strong>Bamboo Hut (Ngaw Pa Hut)</strong> woven from bamboo and thatch rests against the boulders to the <strong>Northeast</strong> (X: 25, Z: -10), shaded by tall coconut palms! 🛖🌴';
    shortSpeech = 'The Bamboo Hut is to your right! 🛖';
  } else if (lower.includes('mantra') || lower.includes('jindamani') || lower.includes('conch') || lower.includes('reveal') || lower.includes('มนต์') || lower.includes('จินดามณี') || lower.includes('หอยสังข์') || lower.includes('ถอดรูป')) {
    if (typeof toggleGoldenForm === 'function') toggleGoldenForm();
    botReply = 'The <strong>Jindamani Mantra</strong> is the sacred invocation granted to Prince Sang! I have triggered its golden 3DGS stardust radiance upon the Sacred Conch pedestal for you! 🐚✨';
    shortSpeech = 'Chanting the Jindamani Mantra! ✨';
  } else if (lower.includes('fly') || lower.includes('flip') || lower.includes('acrobat') || lower.includes('dance') || lower.includes('บิน') || lower.includes('โชว์') || lower.includes('ตีลังกา') || lower.includes('เล่น') || lower.includes('เต้น')) {
    triggerMynaAcrobatics(1.2);
    botReply = 'Squawk! Watch this! Performing a 360-degree aerial barrel roll across Crystal Island sky! Wheee~ 🪶✨';
    shortSpeech = 'Watch my 360° aerial flip! 🪶';
  } else if (lower.includes('sun') || lower.includes('sky') || lower.includes('ดวงอาทิตย์') || lower.includes('พระอาทิตย์') || lower.includes('แดด') || lower.includes('ตะวัน')) {
    botReply = 'The radiant golden sun shines high in the upper-right sky, casting warm light across the sandy beach and rolling ocean waves! ☀️';
    shortSpeech = 'The sun shines in the upper-right sky! ☀️';
  } else if (lower.includes('wave') || lower.includes('ocean') || lower.includes('sea') || lower.includes('water') || lower.includes('คลื่น') || lower.includes('ฟอง') || lower.includes('ทะเล') || lower.includes('น้ำ')) {
    botReply = 'White ocean foam sweeps gently up and down the shoreline waves all around the island—cool and refreshing! 🌊🤍';
    shortSpeech = 'Refreshing ocean waves along the shore! 🌊';
  } else if (lower.includes('wildlife') || lower.includes('animal') || lower.includes('deer') || lower.includes('cow') || lower.includes('สัตว์') || lower.includes('กวาง') || lower.includes('วัว') || lower.includes('เนื้อ') || lower.includes('ปลา')) {
    botReply = 'Drawn by the <strong>Great Jindamani Mantra</strong>, wild deer and forest cattle gather peacefully near the hut and palm trees to graze without fear! 🦌🐂✨';
    shortSpeech = 'Deer and forest cattle are gathering! 🦌';
  } else if (lower.includes('raft') || lower.includes('boat') || lower.includes('pier') || lower.includes('bridge') || lower.includes('เรือ') || lower.includes('แพ') || lower.includes('สะพาน')) {
    botReply = 'A traditional bamboo house-raft floats peacefully over the sea to the <strong>East</strong> (X: 61.5, Z: 49) with a wooden pier extending right from the beach so you can walk aboard! ⛵🌊';
    shortSpeech = 'The floating bamboo raft is to the east! ⛵';
  } else if (lower.includes('สวัสดี') || lower.includes('ดีครับ') || lower.includes('ดีจ้า') || lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
    botReply = 'Squawk! Hello Master! Skies are crystal clear above the island today—ready to explore together whenever you are! 🪶';
    shortSpeech = 'Hello, Master! 🪶';
  } else if (lower.includes('who') || lower.includes('name') || lower.includes('bird') || lower.includes('ชื่อ') || lower.includes('ใคร') || lower.includes('นก')) {
    botReply = 'I am the <strong>Golden Myna</strong>, faithful AI companion of Prince Sang—glossy black plumage, bright orange beak, and golden cheek wattles, ready to guide you around Crystal Island! 🦜';
    shortSpeech = 'I am your Golden Myna AI guide! 🦜';
  } else {
    const chatKey = (
      localStorage.getItem('myna_chat_api_key') ||
      localStorage.getItem('pygrass_personal_api_key') ||
      localStorage.getItem('gemini_api_key') ||
      ''
    ).trim();

    if (chatKey || window.SangThongHybridAI) {
      setTimeout(() => {
        triggerMynaLiveChat(userText, chatKey);
      }, 200);
      return;
    }
    botReply = `Squawk! Understood, Master! Use WASD to explore the island or try quick chips [1]–[8] above! 🪶✨`;
    shortSpeech = 'Squawk! Ready when you are, Master! 🪶';
  }

  setTimeout(() => {
    appendMynaMessage(botReply, 'bot');
    showMynaFloatingBubble(shortSpeech || botReply);
  }, 350);
}

function toggleMynaChat() {
  const hud = document.getElementById('myna-chat-hud');
  const btn = document.getElementById('myna-toggle-btn');
  if (hud) {
    const isMin = hud.classList.toggle('minimized');
    if (btn) {
      btn.textContent = isMin ? '+' : '−';
      btn.title = isMin ? 'Expand Chat' : 'Minimize Chat';
    }
  }
}

function handleMynaSubmit(e) {
  if (e && e.preventDefault) e.preventDefault();
  const input = document.getElementById('myna-input');
  if (input && input.value) {
    const text = input.value;
    input.value = '';
    talkMynaBird(text);
  }
}

function askMyna(promptText) {
  const input = document.getElementById('myna-input');
  if (input) {
    input.value = '';
  }
  talkMynaBird(promptText);
}

const RANDOM_ARTIFACT_PROMPTS = [
  'Generate image of an ancient ornate Thai golden Chada royal crown',
  'Generate image of an antique Ayutthaya bronze Naga temple candlestick',
  'Generate image of an ancient carved jade lotus Chalice relic',
  'Generate image of an antique gilded Siamese royal betel nut chest',
  'Generate image of an ornate ancient bronze astrolabe with celestial rings',
  'Generate image of an antique Sukhothai celadon dragon ceramic amphora',
  'Generate image of an ancient embossed silver royal floral offering bowl',
  'Generate image of an antique carved teakwood Garuda architectural finial',
  'Generate image of an ornate ancient golden Thai Kinnari hanging lantern',
  'Generate image of an antique khmer sandstone Guardian Lion miniature sculpture',
  'Generate image of an ancient engraved golden brass ceremonial oil lamp',
  'Generate image of an antique inlaid mother-of-pearl royal treasure coffer'
];
let lastRandomArtifactIdx = -1;

function suggestRandomArtifactPrompt() {
  let idx = Math.floor(Math.random() * RANDOM_ARTIFACT_PROMPTS.length);
  if (idx === lastRandomArtifactIdx && RANDOM_ARTIFACT_PROMPTS.length > 1) {
    idx = (idx + 1) % RANDOM_ARTIFACT_PROMPTS.length;
  }
  lastRandomArtifactIdx = idx;
  const prompt = RANDOM_ARTIFACT_PROMPTS[idx];
  const input = document.getElementById('myna-input');
  if (input) {
    input.value = prompt;
    input.focus();
  }
  const label = document.getElementById('myna-random-prompt-label');
  if (label) {
    label.innerText = 'Another Relic Prompt';
  }
  return prompt;
}
window.suggestRandomArtifactPrompt = suggestRandomArtifactPrompt;

function clearMynaChat() {
  const input = document.getElementById('myna-input');
  if (input) input.value = '';
  const container = document.getElementById('myna-messages');
  if (container) {
    container.innerHTML = `
      <div class="myna-msg myna-bot" style="animation:none; opacity:1;">
        <div class="myna-msg-meta">
          <span class="myna-sender-name" style="color: var(--gold-light);">🦜 Golden Myna Companion</span>
          <span class="myna-msg-time">ONLINE</span>
        </div>
        <div class="myna-msg-bubble">
          <strong>Squawk! Greetings, Master!</strong> I am your wise AI companion. Ask me about Crystal Island, the
          Golden Cave, the Jindamani Mantra, or ask me to generate 2D concept art &amp; 3D models! 🪶✨
        </div>
      </div>
    `;
    container.scrollTop = 0;
  }
}
window.clearMynaChat = clearMynaChat;

// =============================================================================
// 5. MYNA 2D CONCEPT IMAGE GENERATOR (Nano Banana API / Concept Art Fallback)
// =============================================================================
function describeApiFailure(status, bodyText) {
  let detail = '';
  try {
    const parsed = JSON.parse(bodyText || '{}');
    detail = (parsed && parsed.error && parsed.error.message) || parsed.message || '';
  } catch (_) {}
  if (status === 401 || status === 403) return `HTTP ${status}: Invalid API Key or insufficient permissions`;
  if (status === 402) return 'HTTP 402: API credits exhausted';
  if (status === 429) return 'HTTP 429: Quota / Rate limit reached';
  if (status === 404) return `HTTP 404: Model unavailable${detail ? ' (' + detail + ')' : ''}`;
  if (status >= 500) return `HTTP ${status}: Upstream server error`;
  return detail ? `HTTP ${status || 'ERR'}: ${detail}` : `HTTP ${status || 'Network/Timeout'}`;
}

async function fetchWithTimeout(url, options, timeoutMs = 18000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function triggerMynaLiveChat(userText, chatKey) {
  showMynaFloatingBubble('Squawk! Thinking of a reply... 🪶');
  const thinkingEl = appendMynaThinkingBubble();
  const sysPrompt = 'You are the "Golden Myna", a wise, friendly AI bird companion of Prince Sang on Crystal Island in PyGrassReal SangThong. Always reply in the same language as the user (Thai if the user writes in Thai, English if in English), in 2-4 concise, warm, playful sentences.';

  try {
  // 1. Try Firebase AI Logic Hybrid SDK (InferenceMode.PREFER_ON_DEVICE) or Chrome Gemini Nano first
  if (window.SangThongHybridAI && typeof window.SangThongHybridAI.generateReply === 'function') {
    try {
      const hybridRes = await window.SangThongHybridAI.generateReply(userText, sysPrompt);
      if (hybridRes && hybridRes.text) {
        const badgeColor = hybridRes.source === 'on-device' ? '#34d399' : '#38bdf8';
        const safeHtml = `<div style="font-size:10px;font-weight:700;color:${badgeColor};margin-bottom:3px;">${escapeHtmlForMyna(hybridRes.label)}</div>` +
          escapeHtmlForMyna(hybridRes.text).replace(/\n/g, '<br>');
        appendMynaMessage(safeHtml, 'bot');
        showMynaFloatingBubble(hybridRes.text.length > 75 ? hybridRes.text.slice(0, 75) + '...' : hybridRes.text);
        return;
      }
    } catch (err) {
      console.warn('[Myna] Hybrid AI router fallback:', err);
    }
  }

  if (!chatKey) {
    const errHint = (window.SangThongHybridAI && typeof window.SangThongHybridAI.getLastError === 'function')
      ? window.SangThongHybridAI.getLastError()
      : '';
    const detail = errHint ? ` <span style="opacity:0.75;font-size:10.5px;">(${escapeHtmlForMyna(errHint)})</span>` : '';
    const fallbackReply = `Squawk! You asked "<em>${escapeHtmlForMyna(userText)}</em>" — Hybrid AI could not reach Cloud Gemini right now${detail}. Tap 🎲 Random Relic Prompt or type <code>generate image ...</code>! 🪶✨`;
    appendMynaMessage(fallbackReply, 'bot');
    showMynaFloatingBubble('Tap 🎲 Random Prompt or type "generate image ..." 🪶');
    return;
  }

  let replyText = '';
  let failReason = '';
  try {
    if (chatKey.startsWith('AIza')) {
      const chatModels = ['gemini-2.5-flash', 'gemini-2.0-flash'];
      for (const modelName of chatModels) {
        const gUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(chatKey)}`;
        const resp = await fetchWithTimeout(gUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: sysPrompt }] },
            contents: [{ role: 'user', parts: [{ text: userText }] }]
          })
        }, 15000);
        if (resp.ok) {
          const data = await resp.json();
          const parts = (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
          replyText = parts.map((p) => p.text || '').join('').trim();
          if (replyText) break;
        } else {
          const errTxt = await resp.text().catch(() => '');
          failReason = describeApiFailure(resp.status, errTxt);
          if (resp.status === 401 || resp.status === 403 || resp.status === 429) break;
        }
      }
    } else {
      const resp = await fetchWithTimeout('https://api.pygrassreal.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + chatKey
        },
        body: JSON.stringify({
          model: 'pygrassreal/hanuman1.5',
          messages: [
            { role: 'system', content: sysPrompt },
            { role: 'user', content: userText }
          ]
        })
      }, 15000);
      if (resp.ok) {
        const data = await resp.json();
        replyText = (data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content || '').trim();
      } else {
        const errTxt = await resp.text().catch(() => '');
        failReason = describeApiFailure(resp.status, errTxt);
      }
    }
  } catch (err) {
    failReason = (err && err.name === 'AbortError') ? 'Request timeout' : 'Network or CORS error';
    console.warn('[Myna] Live Chat API fallback:', err);
  }

  if (!replyText) {
    const reasonHint = failReason ? ` (${failReason})` : '';
    replyText = `Squawk! Could not reach live AI chat right now${reasonHint} — you can still tap 🎲 Random Relic Prompt or type "generate image ..." to sculpt 3D models anytime! 🪶✨`;
  }

  const safeHtml = escapeHtmlForMyna(replyText).replace(/\n/g, '<br>');
  appendMynaMessage(safeHtml, 'bot');
  showMynaFloatingBubble(replyText.length > 75 ? replyText.slice(0, 75) + '...' : replyText);
  } finally {
    removeMynaThinkingBubble(thinkingEl);
  }
}

function resolveUnifiedStudioImageKey() {
  if (typeof window.getSangThongUnifiedFalKey === 'function') {
    return window.getSangThongUnifiedFalKey();
  }
  return (
    window.SANGTHONG_FAL_API_KEY ||
    window.SANGTHONG_API_KEY ||
    localStorage.getItem('fal_api_key') ||
    localStorage.getItem('pygrass_personal_api_key') ||
    localStorage.getItem('gemini_api_key') ||
    ''
  ).trim();
}

function extractImageUrlFromFalResult(data) {
  if (!data || typeof data !== 'object') return '';
  const imgs = Array.isArray(data.images) ? data.images : (Array.isArray(data.data) ? data.data : []);
  if (imgs.length > 0) {
    const first = imgs[0];
    if (typeof first === 'string' && first) return first;
    if (first && typeof first.url === 'string' && first.url) return first.url;
    if (first && typeof first.b64_json === 'string' && first.b64_json) {
      return `data:image/png;base64,${first.b64_json}`;
    }
  }
  if (typeof data.image === 'string' && data.image) return data.image;
  if (data.image && typeof data.image.url === 'string' && data.image.url) return data.image.url;
  return '';
}

const ISOMETRIC_WHITE_SHADELESS_SUFFIX =
  'isometric 3D view, single isolated object centered on a pure solid #FFFFFF white background, completely flat even diffuse studio lighting, shadeless unlit albedo colors, no shadows, no cast shadow, no drop shadow, no ambient occlusion, no rim lighting, no reflections, crisp clean silhouette for 3D reconstruction';

function buildIsometric3DAssetPrompt(promptText) {
  return `${String(promptText || '').trim()}, ${ISOMETRIC_WHITE_SHADELESS_SUFFIX}`;
}

async function generate2DConceptViaFal(falKey, promptText) {
  const styledPrompt = buildIsometric3DAssetPrompt(promptText);
  const endpoints = ['fal-ai/flux-2-pro', 'fal-ai/nano-banana-2'];
  let failReason = '';

  for (const modelId of endpoints) {
    const reqBody = modelId.includes('flux')
      ? {
          prompt: styledPrompt,
          image_size: 'square_hd',
          output_format: 'png',
          enable_safety_checker: true,
          safety_tolerance: '2'
        }
      : {
          prompt: styledPrompt,
          aspect_ratio: '1:1',
          num_images: 1
        };

    const resp = await fetchWithTimeout(`https://fal.run/${modelId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Key ${falKey}`
      },
      body: JSON.stringify(reqBody)
    }, 30000);

    if (!resp.ok) {
      const errTxt = await resp.text().catch(() => '');
      failReason = describeApiFailure(resp.status, errTxt);
      if (resp.status === 401 || resp.status === 402 || resp.status === 403 || resp.status === 429) {
        return { url: '', failReason };
      }
      continue;
    }

    let data = await resp.json();
    let imgUrl = extractImageUrlFromFalResult(data);
    const requestId = data && (data.request_id || data.id);
    if (!imgUrl && requestId && (data.status === 'IN_QUEUE' || data.status === 'queued' || data.status === 'IN_PROGRESS')) {
      for (let attempt = 0; attempt < 15; attempt++) {
        await new Promise((r) => setTimeout(r, 1500));
        const stRes = await fetchWithTimeout(`https://queue.fal.run/${modelId}/requests/${requestId}/status`, {
          headers: { 'Authorization': `Key ${falKey}` }
        }, 8000);
        if (!stRes.ok) break;
        const stData = await stRes.json();
        if (stData && stData.status === 'COMPLETED') {
          const outRes = await fetchWithTimeout(`https://queue.fal.run/${modelId}/requests/${requestId}`, {
            headers: { 'Authorization': `Key ${falKey}` }
          }, 12000);
          if (outRes.ok) {
            data = await outRes.json();
            imgUrl = extractImageUrlFromFalResult(data);
          }
          break;
        }
        if (stData && stData.status === 'FAILED') {
          failReason = 'Studio 2D queue failed';
          break;
        }
      }
    }

    if (imgUrl) {
      return { url: imgUrl, failReason: '' };
    }
    failReason = failReason || 'No image returned';
  }
  return { url: '', failReason };
}

async function inlineRemoteImageForCoep(url) {
  if (!url || !/^https?:\/\//i.test(url)) return url;
  try {
    const resp = await fetchWithTimeout(url, { mode: 'cors' }, 15000);
    if (!resp.ok) return url;
    const blob = await resp.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : url);
      reader.onerror = () => resolve(url);
      reader.readAsDataURL(blob);
    });
  } catch (_) {
    return url;
  }
}

async function triggerMynaImageGeneration(prompt) {
  const statusMsg = `<span class="myna-thinking-row"><span class="myna-spinner" aria-hidden="true"></span><span>🎨 กำลังสร้างภาพ 2D Concept Art: "<strong>${escapeHtmlForMyna(prompt)}</strong>"...</span></span>`;
  const loadingEl = appendMynaMessage(statusMsg, 'bot');
  showMynaFloatingBubble('Painting your 2D concept art! 🎨');

  let imageUrl = '';
  let sourceLabel = '2D Concept Studio';
  let failReason = '';
  const apiKey = resolveUnifiedStudioImageKey();

  try {
    if (apiKey && apiKey.startsWith('AIza')) {
      const imgModels = ['gemini-2.5-flash-image', 'gemini-2.0-flash-exp-image-generation'];
      for (const modelName of imgModels) {
        const gUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const resp = await fetchWithTimeout(gUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [{ text: buildIsometric3DAssetPrompt(prompt) }]
            }],
            generationConfig: { responseModalities: ['IMAGE'] }
          })
        }, 25000);
        if (resp.ok) {
          const gData = await resp.json();
          const parts = (gData && gData.candidates && gData.candidates[0] && gData.candidates[0].content && gData.candidates[0].content.parts) || [];
          const imgPart = parts.find((p) => p && p.inlineData && p.inlineData.data);
          if (imgPart) {
            const mime = imgPart.inlineData.mimeType || 'image/png';
            imageUrl = `data:${mime};base64,${imgPart.inlineData.data}`;
            sourceLabel = '2D Concept Studio (Live)';
            break;
          }
          failReason = 'No image returned by model';
        } else {
          const errTxt = await resp.text().catch(() => '');
          failReason = describeApiFailure(resp.status, errTxt);
          if (resp.status === 401 || resp.status === 403 || resp.status === 429) break;
        }
      }
    } else if (apiKey && apiKey.startsWith('pgr_')) {
      const resp = await fetchWithTimeout('https://api.pygrassreal.ai/v1/images/generations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + apiKey
        },
        body: JSON.stringify({
          prompt: buildIsometric3DAssetPrompt(prompt),
          model: 'gemini-2.5-flash-image',
          aspect_ratio: '1:1'
        })
      }, 25000);
      if (resp.ok) {
        const data = await resp.json();
        const urlCandidate = extractImageUrlFromFalResult(data);
        if (urlCandidate) {
          imageUrl = urlCandidate;
          sourceLabel = '2D Concept Studio (Live)';
        } else {
          failReason = 'No image URL returned';
        }
      } else {
        const errTxt = await resp.text().catch(() => '');
        failReason = describeApiFailure(resp.status, errTxt);
      }
    } else if (apiKey) {
      // Single unified FAL_API_KEY -> fal-ai/flux-2-pro (with fal-ai/nano-banana-2 fallback)
      const res = await generate2DConceptViaFal(apiKey, prompt);
      if (res.url) {
        imageUrl = res.url;
        sourceLabel = '2D Concept Studio (Live)';
      } else {
        failReason = res.failReason;
      }
    } else {
      // Silent worker fallback when FAL_API_KEY is stored only on the server worker
      const resp = await fetchWithTimeout('https://matchanu-api-1-5.patjung-unity.workers.dev/v1/images/generations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: buildIsometric3DAssetPrompt(prompt),
          aspect_ratio: '1:1'
        })
      }, 25000);
      if (resp.ok) {
        const data = await resp.json();
        const urlCandidate = extractImageUrlFromFalResult(data);
        if (urlCandidate) {
          imageUrl = urlCandidate;
          sourceLabel = '2D Concept Studio (Cloud)';
        }
      }
    }
    if (imageUrl && /^https?:\/\//i.test(imageUrl)) {
      imageUrl = await inlineRemoteImageForCoep(imageUrl);
    }
  } catch (err) {
    failReason = (err && err.name === 'AbortError') ? 'Request timeout' : 'Network unavailable';
    console.warn('[Myna] Live 2D fallback to Concept Canvas:', err);
  } finally {
    removeMynaThinkingBubble(loadingEl);
  }

  if (!imageUrl) {
    if (apiKey && failReason) {
      appendMynaMessage(`ℹ️ Cloud 2D studio unavailable (${escapeHtmlForMyna(failReason)}) — synthesized a 2D concept image locally so you can still drag it to Slot E!`, 'bot');
    }
    imageUrl = renderProceduralConceptArt2D(prompt);
    sourceLabel = '2D Concept Studio (Local)';
  }

  appendGeneratedImageCardToMyna(imageUrl, prompt, sourceLabel);
  if (typeof window.openConceptImagePreview === 'function') {
    window.openConceptImagePreview(imageUrl, prompt, sourceLabel);
  }
  showMynaFloatingBubble('Concept art ready! Drag it into Slot E! 🪄');
}

function escapeHtmlForMyna(str) {
  return String(str || '').replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function bindIdolImageDragHandlers(cardEl, imgEl, imageUrl, prompt, onDragStartExtra) {
  const onDragStartHandler = (e) => {
    window.__draggedIdolImage = { url: imageUrl, prompt: prompt };
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'copy';
      try {
        e.dataTransfer.setData('text/uri-list', imageUrl);
        e.dataTransfer.setData('text/plain', imageUrl);
        e.dataTransfer.setData('application/x-myna-idol', JSON.stringify({ url: imageUrl, prompt: prompt }));
      } catch (_) {}
    }
    const slotE = document.getElementById('matchanu-summon-btn');
    if (slotE) slotE.classList.add('drop-hover');
    if (typeof onDragStartExtra === 'function') onDragStartExtra();
  };

  const onDragEndHandler = () => {
    const slotE = document.getElementById('matchanu-summon-btn');
    if (slotE) slotE.classList.remove('drop-hover');
  };

  if (cardEl) {
    cardEl.addEventListener('dragstart', onDragStartHandler);
    cardEl.addEventListener('dragend', onDragEndHandler);
  }
  if (imgEl) {
    imgEl.addEventListener('dragstart', onDragStartHandler);
    imgEl.addEventListener('dragend', onDragEndHandler);
  }
}

window.downloadImageFileToDevice = async function (imageUrl, nameHint = 'sangthong_art') {
  if (!imageUrl) return;
  const safeBase = String(nameHint || 'sangthong_art').replace(/[^a-zA-Z0-9ก-๙_-]+/g, '_').slice(0, 40) || 'sangthong_art';
  const fileName = `${safeBase}_${Date.now()}.png`;
  let hrefUrl = imageUrl;
  let revokeAfter = false;

  try {
    if (!imageUrl.startsWith('data:')) {
      const resp = await fetch(imageUrl);
      if (resp.ok) {
        const blob = await resp.blob();
        hrefUrl = URL.createObjectURL(blob);
        revokeAfter = true;
      }
    }
  } catch (err) {
    console.warn('[Save Image] Direct link fallback:', err);
  }

  const a = document.createElement('a');
  a.href = hrefUrl;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  if (revokeAfter) {
    setTimeout(() => URL.revokeObjectURL(hrefUrl), 2000);
  }

  if (typeof showCharFloatingBubble === 'function') {
    showCharFloatingBubble(`💾 Saved ${fileName} to your device!`);
  }
};

window.openConceptImagePreview = function (imageUrl, prompt, sourceLabel = '2D Concept Art') {
  const modal = document.getElementById('image-preview-modal');
  const img = document.getElementById('preview-concept-img');
  const titleEl = document.getElementById('preview-concept-title');
  const promptEl = document.getElementById('preview-concept-prompt');
  const conjureBtn = document.getElementById('btn-preview-conjure');
  const saveBtn = document.getElementById('btn-preview-save');
  if (!modal || !img) return;

  img.src = imageUrl || '';
  if (titleEl) titleEl.textContent = `🎨 ${sourceLabel}`;
  if (promptEl) promptEl.textContent = prompt || '';

  if (conjureBtn) {
    conjureBtn.onclick = () => {
      window.closeConceptImagePreview();
      if (typeof window.sendGeneratedImageToSlotE === 'function') {
        window.sendGeneratedImageToSlotE(imageUrl, prompt);
      }
    };
  }
  if (saveBtn) {
    saveBtn.onclick = () => {
      window.downloadImageFileToDevice(imageUrl, prompt);
    };
  }
  modal.style.display = 'flex';
};

window.closeConceptImagePreview = function () {
  const modal = document.getElementById('image-preview-modal');
  if (modal) modal.style.display = 'none';
};

function appendGeneratedImageCardToMyna(imageUrl, prompt, sourceLabel) {
  if (typeof window.saveGeneratedImageToLocalBag === 'function') {
    window.saveGeneratedImageToLocalBag(imageUrl, prompt, sourceLabel);
  }

  const container = document.getElementById('myna-messages') || document.getElementById('myna-chat-messages');
  if (!container) return;

  const wrapper = document.createElement('div');
  wrapper.className = 'myna-msg myna-bot';
  wrapper.style.animation = 'none';
  wrapper.style.opacity = '1';

  const card = document.createElement('div');
  card.className = 'myna-gen-img-card';
  card.draggable = true;
  card.title = 'Drag onto Slot (E) button or the 3D beach to generate a 3D Idol!';

  const safePrompt = escapeHtmlForMyna(prompt);
  card.innerHTML = `
    <div style="font-size:11px; color:#facc15; font-weight:700; margin-bottom:4px;">🎨 ${escapeHtmlForMyna(sourceLabel)}</div>
    <img class="myna-gen-img-preview" crossorigin="anonymous" src="${imageUrl}" alt="${safePrompt}" draggable="true" />
    <div style="font-size:11px; color:#e2e8f0; margin:5px 0 4px;">Saved to Local Vault • Drag onto sand or click below!</div>
    <div class="myna-gen-img-actions">
      <button type="button" class="myna-send-e-btn">⚡ Place &amp; Convert .py3s</button>
      <button type="button" class="myna-save-btn" title="Save PNG to your device">💾 Save</button>
    </div>
  `;

  const scrollChatBottom = () => {
    container.scrollTo({ top: container.scrollHeight, behavior: 'auto' });
  };
  const previewImg = card.querySelector('img');
  if (previewImg) {
    previewImg.addEventListener('load', scrollChatBottom);
    previewImg.addEventListener('click', () => {
      window.openConceptImagePreview(previewImg.src || imageUrl, prompt, sourceLabel);
    });
    previewImg.addEventListener('error', () => {
      if (previewImg.dataset.fallbackApplied) return;
      previewImg.dataset.fallbackApplied = '1';
      if (typeof renderProceduralConceptArt2D === 'function') {
        previewImg.removeAttribute('crossorigin');
        previewImg.src = renderProceduralConceptArt2D(prompt);
      }
    });
  }
  bindIdolImageDragHandlers(card, previewImg, imageUrl, prompt);

  const sendBtn = card.querySelector('.myna-send-e-btn');
  if (sendBtn) {
    sendBtn.addEventListener('click', () => {
      if (typeof window.sendGeneratedImageToSlotE === 'function') {
        window.sendGeneratedImageToSlotE(imageUrl, prompt);
      }
    });
  }

  const saveBtn = card.querySelector('.myna-save-btn');
  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      window.downloadImageFileToDevice(imageUrl, prompt);
    });
  }

  wrapper.appendChild(card);
  container.appendChild(wrapper);
  scrollChatBottom();
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(scrollChatBottom);
  }
}

// Drag-and-drop image import directly into the Myna chat HUD
(function setupMynaChatImageDrop() {
  const hud = document.getElementById('myna-chat-hud');
  if (!hud) return;
  hud.addEventListener('dragover', (e) => {
    e.preventDefault();
  });
  hud.addEventListener('drop', (e) => {
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (!file || !file.type.startsWith('image/')) return;
    e.preventDefault();
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        appendGeneratedImageCardToMyna(reader.result, file.name, 'Imported Image (Ready for Slot E)');
      }
    };
    reader.readAsDataURL(file);
  });
})();
