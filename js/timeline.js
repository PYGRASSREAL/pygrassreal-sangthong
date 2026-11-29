// =============================================================================
// PYGRASSREAL SANGTHONG - DUAL-STAGE CONTINUOUS SCROLL TIMELINE ARCHITECTURE
// Stage 1: Clip 1 (Scroll 120 frames) -> Loop 1 (Boy flying with glass shoes)
// Stage 2: Clip 2 (Scroll 120 frames) -> Loop 2 (Golden prince on conch)
// Stage 3: Preview 3D Studio (Three.js WebGL / Character Viewport)
// =============================================================================

const TOTAL_SCROLL_FRAMES = 120;
const clip1Frames = new Array(TOTAL_SCROLL_FRAMES);
const clip2Frames = new Array(TOTAL_SCROLL_FRAMES);
let clip2PreloadStarted = false;

// โหลดเฟรมแรกทันทีเพื่อไม่ให้หน้าเว็บค้างตอนเปิด
function loadFrame(arr, clipFolder, idx, onReady) {
  if (arr[idx]) return arr[idx];
  const idxStr = String(idx).padStart(4, '0');
  const frameUrl = `assets/scroll_webp/${clipFolder}/frame_${idxStr}.webp`;
  const img = new Image();
  img.decoding = 'async';
  let settled = false;
  let retries = 0;
  const finishOnce = () => {
    if (settled) return;
    settled = true;
    if (onReady) onReady();
  };
  img.onload = finishOnce;
  img.onerror = () => {
    if (retries < 1) {
      retries++;
      setTimeout(() => {
        img.src = `${frameUrl}?retry=${retries}`;
      }, 250);
    } else {
      finishOnce();
    }
  };
  img.src = frameUrl;
  arr[idx] = img;
  return img;
}

// โหลดเฟรมแบบแบ่งชุด (Batch Preloading) ลดอาการกระตุกและไม่แย่งแบนด์วิดท์ตอนเปิดหน้า
function preloadClipBatched(arr, clipFolder, startIdx, batchSize, onAllDone) {
  let cursor = startIdx;
  function nextBatch() {
    if (cursor >= TOTAL_SCROLL_FRAMES) {
      if (onAllDone) onAllDone();
      return;
    }
    const end = Math.min(TOTAL_SCROLL_FRAMES, cursor + batchSize);
    let pending = end - cursor;
    for (let i = cursor; i < end; i++) {
      if (arr[i] && arr[i].complete) {
        pending--;
        if (pending === 0) setTimeout(nextBatch, 16);
      } else {
        loadFrame(arr, clipFolder, i, () => {
          pending--;
          if (pending <= 0) setTimeout(nextBatch, 16);
        });
      }
    }
    cursor = end;
  }
  nextBatch();
}

function startClip2Preload() {
  if (clip2PreloadStarted) return;
  clip2PreloadStarted = true;
  preloadClipBatched(clip2Frames, 'clip_02', 0, 6, () => {
    const loop2 = new Image();
    loop2.decoding = 'async';
    loop2.src = 'assets/loops/loop_stage_2.webp?v=20261121_67';
  });
}

// โหลดเฟรม 0 ทันที แล้วค่อยทยอยโหลด Clip 1 ทีละ 6 เฟรม จากนั้นจึงโหลด Clip 2 และ Loop 1
loadFrame(clip1Frames, 'clip_01', 0, () => {
  drawFirstFrame();
  preloadClipBatched(clip1Frames, 'clip_01', 1, 6, () => {
    const loop1 = new Image();
    loop1.decoding = 'async';
    loop1.src = 'assets/loops/loop_stage_1.webp?v=20261121_67';
    startClip2Preload();
  });
});

const canvas = document.getElementById('scroll-canvas-layer');
const ctx = canvas.getContext('2d', { alpha: false });
const loopOverlay = document.getElementById('loop-overlay');
const progressBar = document.getElementById('progress-bar');
const scrollHint = document.getElementById('scroll-hint');

const cinemaBadge = document.getElementById('cinema-badge');
const cinemaTitle = document.getElementById('cinema-title');
const cinemaDesc = document.getElementById('cinema-desc');

const btnStage1 = document.getElementById('btn-nav-stage1');
const btnStage2 = document.getElementById('btn-nav-stage2');
const btnStage3 = document.getElementById('btn-nav-stage3');

let currentStage = 1;
let lastSubStageKey = '';
window.is3DActive = false;

// Reset scroll to top on refresh
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

function drawFirstFrame() {
  const f0 = clip1Frames[0];
  if (f0 && f0.complete && f0.naturalWidth > 0) {
    ctx.drawImage(f0, 0, 0, canvas.width, canvas.height);
  }
}
window.addEventListener('DOMContentLoaded', drawFirstFrame);
window.addEventListener('load', drawFirstFrame);

// --- HIGH-PERFORMANCE 60 FPS SMOOTH SCROLL TIMELINE DRIVER ---
let currentProgress = 0;
let targetProgress = 0;
let renderedFrameIdx = -1;
let renderedStage = -1;
let loopFadeTimer = null;
let isTimelineLoopRunning = false;
let wasMovingLastFrame = false;

// Stage Gating State
let isStage1Finished = false;
let isStage2Finished = false;

if (scrollHint) {
  scrollHint.style.cursor = 'pointer';
  scrollHint.title = 'Click to advance to the next stage';
  scrollHint.addEventListener('click', () => {
    if (currentStage === 1) {
      window.jumpToStage(2);
    } else if (currentStage === 2) {
      window.jumpToStage(3);
    }
  });
}

// ดักจับการ Scroll พร้อมระบบ Stage Gating (ใช้ passive: true เพื่อให้เบราว์เซอร์เลื่อนลื่น 60 FPS)
window.addEventListener('scroll', () => {
  if (window.is3DActive) return;

  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  let rawProgress = maxScroll > 0 ? Math.min(1.0, Math.max(0, window.scrollY / maxScroll)) : 0;

  if (!isStage1Finished && rawProgress > 0.42) {
    rawProgress = 0.42;
    window.scrollTo(0, maxScroll * 0.42);
  }

  if (isStage1Finished && !isStage2Finished && rawProgress > 0.86) {
    rawProgress = 0.86;
    window.scrollTo(0, maxScroll * 0.86);
  }

  // เริ่มโหลด Clip 2 ล่วงหน้าทันทีที่ผู้ใช้เริ่มเลื่อนเข้าสู่ครึ่งหลังของ Stage 1
  if (rawProgress >= 0.18) {
    startClip2Preload();
  }

  targetProgress = rawProgress;
  if (progressBar) progressBar.style.width = `${targetProgress * 100}%`;

  if (loopOverlay && loopOverlay.classList.contains('visible')) {
    loopOverlay.classList.remove('visible');
  }

  clearTimeout(loopFadeTimer);
  loopFadeTimer = setTimeout(() => {
    checkShowLoop(currentProgress);
  }, 180);
}, { passive: true });

function checkShowLoop(prog) {
  if (window.is3DActive) {
    if (loopOverlay) {
      loopOverlay.classList.remove('visible');
      loopOverlay.style.display = 'none';
    }
    return;
  }

  if (prog >= 0.38 && prog < 0.45) {
    if (loopOverlay.src.indexOf('loop_stage_1.webp') === -1) {
      loopOverlay.src = 'assets/loops/loop_stage_1.webp?v=20261121_67';
    }
    loopOverlay.style.display = 'block';
    requestAnimationFrame(() => loopOverlay.classList.add('visible'));
  } else if (prog >= 0.82 && prog < 0.90) {
    if (loopOverlay.src.indexOf('loop_stage_2.webp') === -1) {
      loopOverlay.src = 'assets/loops/loop_stage_2.webp?v=20261121_67';
    }
    loopOverlay.style.display = 'block';
    requestAnimationFrame(() => loopOverlay.classList.add('visible'));
  } else if (loopOverlay.classList.contains('visible')) {
    loopOverlay.classList.remove('visible');
    setTimeout(() => {
      if (!loopOverlay.classList.contains('visible')) {
        loopOverlay.style.display = 'none';
      }
    }, 350);
  }
}

const STAGE1_PROLOGUE_DESC =
  'Meditating inside the enchanted cavern, Prince Sang extracts spatial geometry parameters locally via On-Device Gemini Nano into an ultra-compact Dehydrated Seed (<10 MB).';

function setSubStageUI(key, badge, title, desc, hintHtml) {
  if (lastSubStageKey === key) return;
  lastSubStageKey = key;
  updateCinemaInfo(badge, title, desc);
  if (scrollHint && hintHtml !== null) {
    scrollHint.innerHTML = hintHtml;
  }
}

function renderTimelineFrame() {
  if (window.is3DActive) {
    isTimelineLoopRunning = false;
    return;
  }
  requestAnimationFrame(renderTimelineFrame);

  const diff = targetProgress - currentProgress;
  const maxStepPerFrame = 0.012;
  let step = diff * 0.20;
  if (step > maxStepPerFrame) step = maxStepPerFrame;
  if (step < -maxStepPerFrame) step = -maxStepPerFrame;

  if (Math.abs(diff) > 0.0002) {
    currentProgress += step;
    wasMovingLastFrame = true;
  } else {
    currentProgress = targetProgress;
    if (wasMovingLastFrame) {
      wasMovingLastFrame = false;
      checkShowLoop(currentProgress);
    }
  }

  const progress = currentProgress;

  if (progress >= 0.38 && !isStage1Finished) isStage1Finished = true;
  if (progress >= 0.82 && !isStage2Finished) isStage2Finished = true;

  // --- STAGE 1: Transition 1 (Cave 1 -> Sky Flying 3) ---
  if (progress < 0.45) {
    if (currentStage !== 1) {
      switchTo2D();
      currentStage = 1;
      updateNavButtons(1);
    }

    if (progress < 0.20) {
      setSubStageUI(
        '1a',
        'PROLOGUE: THE ENCHANTED CAVERN',
        'Jindamani Mantra & 3D Parametric Seed',
        STAGE1_PROLOGUE_DESC,
        '<span>Scroll Down to Fly</span><span>↓</span>'
      );
    } else if (progress < 0.38) {
      setSubStageUI(
        '1b',
        'STAGE 1: FLIGHT OF KUEAK KAEO',
        'Soaring Beyond the Cloud Bridge',
        'Wearing glowing crystal slippers, Prince Sang launches across the cloud bridge toward Firebase Cloud carrying the <10 MB Dehydrated Seed.',
        '<span>Scroll Down to Island</span><span>↓</span>'
      );
    } else {
      setSubStageUI(
        '1c',
        'STAGE 1: COMPLETED ✨',
        'Arrived Above Crystal Island!',
        'Prince Sang has arrived above Crystal Island • Keep scrolling or click below to witness the Golden Reveal (Stage 2).',
        '<span>✨ Stage 1 Complete • Scroll for Golden Reveal (Stage 2)</span><span>↓</span>'
      );
    }

    const localProg = Math.min(1.0, progress / 0.38);
    const frameIdx = Math.min(TOTAL_SCROLL_FRAMES - 1, Math.floor(localProg * TOTAL_SCROLL_FRAMES));
    if (frameIdx !== renderedFrameIdx || renderedStage !== 1) {
      const f = clip1Frames[frameIdx] || loadFrame(clip1Frames, 'clip_01', frameIdx);
      if (f && f.complete && f.naturalWidth > 0) {
        ctx.drawImage(f, 0, 0, canvas.width, canvas.height);
        renderedFrameIdx = frameIdx;
        renderedStage = 1;
      }
    }

  // --- STAGE 2: Transition 2 (Sky Flight 2 -> Golden Conch 4) ---
  } else if (progress < 0.89) {
    startClip2Preload();
    if (currentStage !== 2) {
      switchTo2D();
      currentStage = 2;
      updateNavButtons(2);
    }

    if (progress < 0.82) {
      setSubStageUI(
        '2a',
        'STAGE 2: THE GOLDEN REVEAL',
        'Casting Off Disguise & Golden Transformation',
        'The moment of revelation! The outer shell dissolves into golden 3DGS stardust, hydrating in RAM in just 12ms to reveal the radiant Golden Prince standing above the Sacred Conch at 60 FPS.',
        '<span>Scroll Down to Reveal Prince</span><span>↓</span>'
      );
    } else {
      setSubStageUI(
        '2b',
        'STAGE 2: COMPLETED ✨',
        'Golden Transformation Complete!',
        'The Golden Prince stands triumphant atop the lotus & sacred conch • Scroll down or click below to enter the Interactive 3D Studio.',
        '<span>✨ Stage 2 Complete • Scroll to Enter 3D Studio</span><span>↓</span>'
      );
    }

    const localProg = Math.min(1.0, Math.max(0, (progress - 0.45) / 0.37));
    const frameIdx = Math.min(TOTAL_SCROLL_FRAMES - 1, Math.floor(localProg * TOTAL_SCROLL_FRAMES));
    if (frameIdx !== renderedFrameIdx || renderedStage !== 2) {
      const f = clip2Frames[frameIdx] || loadFrame(clip2Frames, 'clip_02', frameIdx);
      if (f && f.complete && f.naturalWidth > 0) {
        ctx.drawImage(f, 0, 0, canvas.width, canvas.height);
        renderedFrameIdx = frameIdx;
        renderedStage = 2;
      }
    }

  // --- STAGE 3: Full Interactive 3D Studio (>= 0.89) ---
  } else {
    if (currentStage !== 3) {
      currentStage = 3;
      updateNavButtons(3);
      setSubStageUI(
        '3',
        'STAGE 3: PREVIEW 3D STUDIO',
        'Interactive 3D Spatial Studio',
        'Chat with the Myna AI, generate 2D concept art, drag images into Slot (E) for .py3s 3D Idols, toggle .py3s Visual ⇄ Solid Print views, and sculpt freely in 360°.',
        null
      );
      switchTo3D();
    }
  }
}

window.resumeTimelineLoop = function() {
  if (!isTimelineLoopRunning && !window.is3DActive) {
    isTimelineLoopRunning = true;
    requestAnimationFrame(renderTimelineFrame);
  }
};

if (!window.is3DActive) {
  isTimelineLoopRunning = true;
  requestAnimationFrame(renderTimelineFrame);
}

function updateNavButtons(stageNum) {
  if (btnStage1) btnStage1.classList.toggle('active', stageNum === 1);
  if (btnStage2) btnStage2.classList.toggle('active', stageNum === 2);
  if (btnStage3) btnStage3.classList.toggle('active', stageNum === 3);
}

function updateCinemaInfo(badge, title, desc) {
  if (cinemaBadge) cinemaBadge.innerText = badge;
  if (cinemaTitle) cinemaTitle.innerText = title;
  if (cinemaDesc) cinemaDesc.innerText = desc;
}

window.jumpToStage = function(stageNum) {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

  if (stageNum === 3) {
    isStage1Finished = true;
    isStage2Finished = true;
    currentStage = 3;
    updateNavButtons(3);
    setSubStageUI(
      '3',
      'STAGE 3: PREVIEW 3D STUDIO',
      'Interactive 3D Spatial Studio',
      'Chat with the Myna AI, generate 2D concept art, drag images into Slot (E) for .py3s 3D Idols, toggle .py3s Visual ⇄ Solid Print views, and sculpt freely in 360°.',
      null
    );
    targetProgress = 1.0;
    currentProgress = 1.0;
    if (maxScroll > 0) window.scrollTo(0, maxScroll);
    if (progressBar) progressBar.style.width = '100%';
    if (typeof switchTo3D === 'function') switchTo3D();
  } else if (stageNum === 2) {
    startClip2Preload();
    isStage1Finished = true;
    isStage2Finished = false;
    currentStage = 2;
    updateNavButtons(2);
    setSubStageUI(
      '2a',
      'STAGE 2: THE GOLDEN REVEAL',
      'Casting Off Disguise & Golden Transformation',
      'The moment of revelation! The outer shell dissolves into golden 3DGS stardust, hydrating in RAM in just 12ms to reveal the radiant Golden Prince standing above the Sacred Conch at 60 FPS.',
      '<span>Scroll Down to Reveal Prince</span><span>↓</span>'
    );
    if (typeof switchTo2D === 'function') switchTo2D();
    targetProgress = 0.46;
    currentProgress = 0.46;
    if (maxScroll > 0) window.scrollTo(0, maxScroll * 0.46);
    if (progressBar) progressBar.style.width = '46%';
    if (loopOverlay) {
      loopOverlay.classList.remove('visible');
      loopOverlay.style.display = 'none';
    }
  } else {
    isStage1Finished = false;
    isStage2Finished = false;
    currentStage = 1;
    updateNavButtons(1);
    setSubStageUI(
      '1a',
      'PROLOGUE: THE ENCHANTED CAVERN',
      'Jindamani Mantra & 3D Parametric Seed',
      STAGE1_PROLOGUE_DESC,
      '<span>Scroll Down to Fly</span><span>↓</span>'
    );
    if (typeof switchTo2D === 'function') switchTo2D();
    targetProgress = 0.0;
    currentProgress = 0.0;
    window.scrollTo(0, 0);
    if (progressBar) progressBar.style.width = '0%';
    if (loopOverlay) {
      loopOverlay.classList.remove('visible');
      loopOverlay.style.display = 'none';
    }
  }
};

function initInitialStage() {
  if (window.location.hash === '#3d' || window.location.search.includes('stage=3')) {
    setTimeout(() => {
      if (typeof window.jumpToStage === 'function') {
        window.jumpToStage(3);
      }
    }, 250);
  } else {
    if (typeof switchTo2D === 'function') switchTo2D();
  }
}

window.addEventListener('load', initInitialStage);
if (document.readyState === 'complete') {
  initInitialStage();
}
