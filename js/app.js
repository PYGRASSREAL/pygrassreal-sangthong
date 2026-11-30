// =============================================================================
// PYGRASSREAL SANGTHONG - MAIN APPLICATION ORCHESTRATOR
// Mode Switchers (2D/3D), Main Render Loop, and Window Event Handlers
// =============================================================================

let is3DAnimLoopRunning = false;
let cachedMynaChatHud = null;
let stage2PushHideTimer = null;

function switchTo2D() {
  window.is3DActive = false;
  if (stage2PushHideTimer) {
    clearTimeout(stage2PushHideTimer);
    stage2PushHideTimer = null;
  }
  if (typeof window.deselectAllModels === 'function') window.deselectAllModels();
  document.body.style.overflow = ''; // คืนค่าการ Scroll ตามปกติในโหมด 2D Story
  const sc = document.getElementById('scroll-canvas-layer');
  const lo = document.getElementById('loop-overlay');
  const ch = document.querySelector('.cinema-header');
  const tl = document.getElementById('threejs-layer');
  const cp = document.getElementById('control-panel');
  const wh = document.getElementById('wasd-hud');
  const sh = document.getElementById('scroll-hint');
  const mc = document.getElementById('myna-chat-hud');
  const fb = document.getElementById('myna-floating-bubble');
  const cb = document.getElementById('char-floating-bubble');
  const mp = document.getElementById('matchanu-studio-panel');
  const ib = document.getElementById('image-bag-modal');
  const pm = document.getElementById('placed-items-modal');
  const ak = document.getElementById('matchanu-apikey-modal');
  const hm = document.getElementById('matchanu-help-modal');
  const mt = document.getElementById('model-transform-toolbar');
  if (sc) sc.classList.remove('stage2-pushed-up');
  if (lo) lo.classList.remove('stage2-pushed-up');
  if (ch) ch.classList.remove('stage3-push-in');
  if (tl) tl.classList.remove('active');
  if (cp) cp.classList.remove('visible');
  if (wh) wh.classList.remove('visible');
  if (mc) mc.classList.remove('visible');
  if (fb) fb.classList.remove('active');
  if (cb) cb.classList.remove('active');
  if (mp) mp.classList.remove('visible');
  if (ib) ib.style.display = 'none';
  if (pm) pm.style.display = 'none';
  if (ak) ak.style.display = 'none';
  if (hm) hm.style.display = 'none';
  if (mt) mt.style.display = 'none';
  if (sh) sh.style.display = 'flex';
  if (typeof window.resumeTimelineLoop === 'function') window.resumeTimelineLoop();
}

function switchTo3D() {
  window.is3DActive = true;
  document.body.style.overflow = 'hidden'; // ล็อก Scroll บนหน้าต่าง ไม่ให้เลื่อนตกกลับ 2D เมื่อหมุนหรือซูมกล้อง 3D
  if (stage2PushHideTimer) {
    clearTimeout(stage2PushHideTimer);
    stage2PushHideTimer = null;
  }
  const sc = document.getElementById('scroll-canvas-layer');
  const lo = document.getElementById('loop-overlay');
  const ch = document.querySelector('.cinema-header');
  const tl = document.getElementById('threejs-layer');
  const cp = document.getElementById('control-panel');
  const wh = document.getElementById('wasd-hud');
  const sh = document.getElementById('scroll-hint');
  const mc = document.getElementById('myna-chat-hud');
  const mp = document.getElementById('matchanu-studio-panel');

  // ดันภาพ Stage 2 ขึ้นด้านบนอย่างนุ่มนวลขณะ Stage 3 เลื่อนขึ้นมาแทนที่
  if (sc) sc.classList.add('stage2-pushed-up');
  if (lo) {
    lo.classList.add('stage2-pushed-up');
    stage2PushHideTimer = setTimeout(() => {
      if (window.is3DActive && lo) {
        lo.classList.remove('visible');
        lo.style.display = 'none';
      }
    }, 1350);
  }
  if (ch) {
    ch.classList.remove('stage3-push-in');
    void ch.offsetWidth; // บังคับ reflow ให้เล่น animation เลื่อนขึ้นใหม่ทุกครั้งที่เข้า Stage 3
    ch.classList.add('stage3-push-in');
  }
  if (tl) tl.classList.add('active');
  if (cp) cp.classList.add('visible');
  if (wh) wh.classList.add('visible');
  if (mc) mc.classList.add('visible');
  if (mp) mp.classList.add('visible');
  if (sh) sh.style.display = 'none';

  // ปรับมุมมองกล้องเริ่มต้นให้เห็นตัวละครเต็มตัว ยืนหน้าแท่นบูชาหอยสังข์ และมองเห็นดวงอาทิตย์บนท้องฟ้า
  if (typeof camera !== 'undefined' && typeof controls !== 'undefined' && typeof charPos !== 'undefined') {
    camera.position.set(charPos.x, charPos.y + 1.5, charPos.z + 3.8);
    controls.target.set(charPos.x, charPos.y + 1.0, charPos.z);
    controls.update();
  }

  // รีเซ็ต clock delta แล้วปลุกลูป 3D เฉพาะเมื่ออยู่ในโหมด 3D เท่านั้น
  if (typeof clock !== 'undefined') clock.getDelta();
  if (!is3DAnimLoopRunning) {
    is3DAnimLoopRunning = true;
    requestAnimationFrame(animate);
  }
}

// ป้องกัน Wheel Event ในโหมด 3D ไม่ให้ทะลุไปรบกวนหน้าต่างหลัก
document.addEventListener('DOMContentLoaded', () => {
  const threeLayer = document.getElementById('threejs-layer');
  if (threeLayer) {
    threeLayer.addEventListener('wheel', (e) => {
      if (window.is3DActive) {
        e.stopPropagation();
      }
    }, { passive: true });
  }
});

// ย่อ/ขยายแผงควบคุม Matchanu Studio
function toggleMatchanuPanel() {
  const p = document.getElementById('matchanu-studio-panel');
  const btn = document.getElementById('matchanu-panel-toggle');
  if (p) {
    const isMin = p.classList.toggle('minimized');
    if (btn) btn.innerText = isMin ? '+' : '−';
  }
}

// =============================================================================
// MAIN 3D RENDER LOOP
// =============================================================================
function animate() {
  if (!window.is3DActive) {
    is3DAnimLoopRunning = false;
    return;
  }
  requestAnimationFrame(animate);
  if (document.hidden) return;
  const hasClock = typeof clock !== 'undefined';
  const delta = hasClock ? Math.min(clock.getDelta(), 0.1) : 0.016;
  const elapsed = hasClock ? clock.elapsedTime : 0;

  // การันตีการแสดงผลของกล่องแชทนกขุนทองเมื่ออยู่ในโหมด 3D (cache element ไว้ไม่ต้อง query ทุกเฟรม)
  if (!cachedMynaChatHud) cachedMynaChatHud = document.getElementById('myna-chat-hud');
  if (cachedMynaChatHud && !cachedMynaChatHud.classList.contains('visible')) {
    cachedMynaChatHud.classList.add('visible');
  }

    // หมุนประกายแสงสุริยะของดวงอาทิตย์อย่างมีชีวิตชีวา
    if (typeof sunRing !== 'undefined' && sunRing) {
      sunRing.rotation.z += 0.005;
    }

    // หมุนโมเดลหอยสังข์และแท่นบูชาอย่างสง่างาม
    if (typeof mainGroup !== 'undefined') {
      mainGroup.rotation.y += 0.003;
    }
    if (typeof particleCloud !== 'undefined') {
      particleCloud.rotation.y -= 0.002;
    }
    if (typeof pedestalGroup !== 'undefined') {
      pedestalGroup.rotation.y += 0.001;
    }

    // อัปเดตระลอกคลื่นทะเล 3D สไตล์ Low-Poly
    if (hasClock && typeof updateLowPolyWater === 'function') {
      updateLowPolyWater(elapsed);
    }

    // อัปเดตฟองคลื่นสีขาวซัดซ่าริมหาดทรายรอบเกาะ (Shoreline Sea Foam)
    if (hasClock && typeof updateShorelineFoam === 'function') {
      updateShorelineFoam(elapsed);
    }

    // อัปเดตการลอยกระเพื่อมตามระลอกคลื่นของเรือแพริมหาด (Floating Bamboo House-Raft Bobbing)
    if (hasClock && typeof updateBambooRaft === 'function') {
      updateBambooRaft(elapsed);
    }

    // อัปเดตแอนิเมชันสัตว์ป่ามนต์จินดามณี (ฝูงกวางและวัวป่าเล็มหญ้า)
    if (typeof updateWildlife === 'function') {
      updateWildlife(delta);
    }

    // อัปเดตนกกระสาบินวนรอบทะเลตามแนวเมฆ และผีเสื้อกระพือปีกรอบพุ่มไม้ (Pass-through / No Collision)
    if (hasClock && typeof updateSkyCritters === 'function') {
      updateSkyCritters(delta, elapsed);
    }

    // อัปเดตระบบเสกโมเดล 3D Matchanu Altar และเอฟเฟกต์วงเวทย์บนพื้น
    if (typeof updateMatchanuConjurer === 'function') {
      updateMatchanuConjurer(delta);
    }

    // อัปเดตการลอยละล่องของก้อนเมฆบนท้องฟ้า
    if (typeof updateClouds === 'function') {
      updateClouds(delta);
    }

    // อัปเดตกองไฟหน้าถ้ำ (เปลวไฟเต้นระบำ และแสงไฟกะพริบ)
    if (hasClock && typeof updateCampfire === 'function') {
      updateCampfire(elapsed);
    }

    // อัปเดตการเคลื่อนที่และฟิสิกส์ของตัวละคร (WASD เดิน/วิ่ง/กระโดด/Follow Cam)
    if (typeof updateCharacterPhysics === 'function') {
      updateCharacterPhysics(delta);
    }

    if (typeof controls !== 'undefined' && controls) {
      controls.update();
    }

    if (typeof renderer !== 'undefined' && typeof scene !== 'undefined' && typeof camera !== 'undefined') {
      if (typeof window.sortMatchanu3DGSRenderOrder === 'function') {
        window.sortMatchanu3DGSRenderOrder(camera);
      }
      if (typeof window.prepareMainRenderCollisionOverlays === 'function') {
        window.prepareMainRenderCollisionOverlays();
      }
      renderer.render(scene, camera);
      if (typeof window.renderMatchanuCollisionOverlayPass === 'function') {
        window.renderMatchanuCollisionOverlayPass(renderer, camera);
      }
    }
}
if (window.is3DActive) {
  is3DAnimLoopRunning = true;
  animate();
}

// หน้าต่าง Resize Responsive
window.addEventListener('resize', () => {
  if (typeof camera !== 'undefined' && typeof renderer !== 'undefined') {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
});

// ตรวจสอบ Direct Deep-Link เข้าสู่ Stage 3 (Interactive 3D Studio) ทันที
if (window.location.hash === '#3d' || window.location.search.includes('stage=3')) {
  if (typeof window.jumpToStage === 'function') {
    window.jumpToStage(3);
  }
}
