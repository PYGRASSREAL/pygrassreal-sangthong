// =============================================================================
// PYGRASSREAL SANGTHONG - MATCHANU 2.0 SPATIAL SUMMONING ENGINE
// Backend Core Integration: matchanu-py3s-engine
// Dual Model Pipeline: 3DGS (SPZ Radiance Cloud) ⇄ 3MF (Watertight Solid Mesh) ⇄ Seed (<10KB)
// =============================================================================

(function () {
  // Shared State across matchanu-conjurer, matchanu-transform-bag-ui, matchanu-slot-e-api
  const state = (window.MatchanuState = {
    currentModelType: 'conch', // 'conch', 'matchanu', 'lotus', 'crystal'
    currentDisplayMode: 'splat', // 'splat', 'print', 'seed'
    placedItemsList: [],
    selectedItemIds: new Set(),
    lastSelectedIndex: -1,
    activeTransformItem: null,
    activeTransformMode: null, // null | 'move' | 'rotate' | 'scale'
    isTransformDragging: false,
    transformDragStartX: 0,
    transformDragStartY: 0,
    transformDragStartVal: 0,
    pointerDownX: 0,
    pointerDownY: 0,
    persistentSelectionRing: null,
    isPlacementMode: false,
    isDraggingFromChip: false,
    conjurerMasterGroup: null
  });

  const placedItemsList = state.placedItemsList;
  const selectedItemIds = state.selectedItemIds;
  window.placedItemsList = placedItemsList;
  window.selectedItemIds = selectedItemIds;

  let currentModelType = state.currentModelType;
  let currentDisplayMode = state.currentDisplayMode;
  let activeSummonGroup = null;
  let splatPointsMesh = null;
  let solidPrintMesh = null;
  let seedWireMesh = null;
  let summoningCircle = null;

  // 3D Placement Cursor State
  let isPlacementMode = false;
  let isDraggingFromChip = false;
  let placementCursorGroup = null;
  let placementReticleInner = null;
  let placementReticleOuter = null;
  let placementGhostMesh = null;
  const placementTargetPos = new THREE.Vector3(0, -1.0, 0);
  const groundRaycaster = new THREE.Raycaster();
  const mouseCoords = new THREE.Vector2();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1.0);

  // Master Conjurer Container
  const conjurerMasterGroup = new THREE.Group();
  conjurerMasterGroup.name = 'matchanuConjurerMaster';
  scene.add(conjurerMasterGroup);
  state.conjurerMasterGroup = conjurerMasterGroup;

  // =============================================================================
  // 1.1 HOLOGRAPHIC 3D PLACEMENT CURSOR & TARGETING RETICLE (วงแหวนชี้เป้าวางตำแหน่ง)
  // =============================================================================
  function initPlacementCursor() {
    placementCursorGroup = new THREE.Group();
    placementCursorGroup.name = 'placementCursor';
    placementCursorGroup.position.set(0, -0.98, 0);
    placementCursorGroup.visible = false;
    scene.add(placementCursorGroup);

    // 1. วงแหวนนอกสีทองสุวรรณเรืองแสง (Outer Golden Reticle Ring)
    const outGeo = new THREE.RingGeometry(1.5, 1.62, 48);
    const outMat = new THREE.MeshBasicMaterial({
      color: 0xffd700,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95
    });
    placementReticleOuter = new THREE.Mesh(outGeo, outMat);
    placementReticleOuter.rotation.x = -Math.PI / 2;
    placementCursorGroup.add(placementReticleOuter);

    // 2. วงแหวนในสีอำพันทองอร่าม (Inner Mandala Gold Ring)
    const inGeo = new THREE.RingGeometry(0.85, 0.95, 36);
    const inMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95
    });
    placementReticleInner = new THREE.Mesh(inGeo, inMat);
    placementReticleInner.rotation.x = -Math.PI / 2;
    placementCursorGroup.add(placementReticleInner);

    // 3. กากบาทเล็ง 4 ทิศสีทองคำ (Crosshair Golden Marks)
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      const crossGeo = new THREE.PlaneGeometry(0.04, 0.45);
      const crossMat = new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95
      });
      const cross = new THREE.Mesh(crossGeo, crossMat);
      cross.rotation.x = -Math.PI / 2;
      cross.rotation.z = angle;
      cross.position.set(Math.cos(angle) * 1.25, 0.002, Math.sin(angle) * 1.25);
      placementCursorGroup.add(cross);
    }

    // 4. จุดกึ่งกลางเล็งตำแหน่ง (Target Center Pin)
    const centerPinGeo = new THREE.CircleGeometry(0.12, 16);
    const centerPinMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.98
    });
    const centerPin = new THREE.Mesh(centerPinGeo, centerPinMat);
    centerPin.rotation.x = -Math.PI / 2;
    centerPin.position.y = 0.003;
    placementCursorGroup.add(centerPin);

    // 5. ลำแสงเล็งแนวดิ่งสีทองมงคล (Targeting Golden Beacon Beam)
    const beamGeo = new THREE.CylinderGeometry(0.018, 0.018, 2.2, 8);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.y = 1.1;
    placementCursorGroup.add(beam);

    // 6. Ghost Blueprint Placeholder Container
    placementGhostMesh = new THREE.Group();
    placementCursorGroup.add(placementGhostMesh);
    updateGhostBlueprint();
  }

  function updateGhostBlueprint() {
    if (!placementGhostMesh) return;
    // ล้างโมเดลพรีวิวเดิม
    while (placementGhostMesh.children.length > 0) {
      placementGhostMesh.remove(placementGhostMesh.children[0]);
    }

    const ghostMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.42
    });

    if (currentModelType === 'conch') {
      const g = new THREE.Mesh(new THREE.TorusKnotGeometry(0.72, 0.25, 48, 12, 2, 5), ghostMat);
      g.position.y = 1.1;
      placementGhostMesh.add(g);
    } else if (currentModelType === 'matchanu') {
      const g = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.8, 0.55), ghostMat);
      g.position.y = 0.9;
      placementGhostMesh.add(g);
    } else if (currentModelType === 'lotus') {
      const g = new THREE.Mesh(new THREE.ConeGeometry(1.2, 0.6, 8), ghostMat);
      g.position.y = 0.8;
      placementGhostMesh.add(g);
    } else if (currentModelType === 'crystal') {
      const g = new THREE.Mesh(new THREE.IcosahedronGeometry(0.85, 0), ghostMat);
      g.position.y = 1.2;
      placementGhostMesh.add(g);
    }
  }

  // เรียกสร้าง Placement Cursor ทันที
  initPlacementCursor();

  // =============================================================================
  // 2. PROCEDURAL 3DGS & 3MF SOLID MESH GENERATOR (delegated to matchanu-presets.js)
  // =============================================================================
  function resolveSpawnCoords(customX = null, customZ = null) {
    if (customX !== null && customZ !== null && !isNaN(customX) && !isNaN(customZ)) {
      return { x: customX, y: -1.0, z: customZ };
    }
    const px = (window.charPos && typeof window.charPos.x === 'number') ? window.charPos.x : 0;
    const pz = (window.charPos && typeof window.charPos.z === 'number') ? window.charPos.z : 2.8;
    const rot = (typeof charRotation === 'number') ? charRotation : Math.PI;
    return {
      x: px + (-Math.sin(rot)) * 3.2,
      y: -1.0,
      z: pz + (-Math.cos(rot)) * 3.2
    };
  }

  function registerSummonedMeshBundle({ modelType, name, icon, meshBundle, customX = null, customZ = null }) {
    const coords = resolveSpawnCoords(customX, customZ);
    const spawnX = coords.x;
    const spawnY = coords.y;
    const spawnZ = coords.z;

    const itemId = 'item_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
    const itemGroup = new THREE.Group();
    itemGroup.name = itemId;
    itemGroup.userData = { itemId: itemId, modelType: modelType };
    itemGroup.position.set(spawnX, spawnY, spawnZ);
    conjurerMasterGroup.add(itemGroup);

    const itemWarpGroup = new THREE.Group();
    const itemCircle = window.MatchanuVfx.createSummoningCircleFor(itemWarpGroup);
    itemGroup.add(itemCircle);

    const splatMesh = meshBundle.splats;
    const solidMesh = meshBundle.solid;
    const seedMesh = meshBundle.seed;

    splatMesh.scale.set(0.05, 0.05, 0.05);
    solidMesh.scale.set(0.05, 0.05, 0.05);
    seedMesh.scale.set(0.05, 0.05, 0.05);

    itemGroup.add(splatMesh);
    itemGroup.add(solidMesh);
    itemGroup.add(seedMesh);

    if (currentDisplayMode === 'splat') {
      splatMesh.visible = true;
      solidMesh.visible = false;
      seedMesh.visible = false;
    } else if (currentDisplayMode === 'print') {
      splatMesh.visible = false;
      solidMesh.visible = true;
      seedMesh.visible = false;
    } else if (currentDisplayMode === 'seed') {
      splatMesh.visible = false;
      solidMesh.visible = false;
      seedMesh.visible = true;
    }

    const itemRecord = {
      id: itemId,
      type: modelType,
      name: name || '3D Model',
      icon: icon || '📦',
      group: itemGroup,
      splats: splatMesh,
      solid: solidMesh,
      seed: seedMesh,
      altar: itemCircle,
      warpGroup: itemWarpGroup,
      lightPillar: itemWarpGroup.userData.pillarMesh,
      flashGlow: itemWarpGroup.userData.glowMesh,
      shockwave: itemWarpGroup.userData.swMesh,
      summonTime: 0,
      isSummoning: true,
      pos: { x: spawnX, y: spawnY, z: spawnZ },
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    };

    placedItemsList.push(itemRecord);
    activeSummonGroup = itemGroup;
    splatPointsMesh = splatMesh;
    solidPrintMesh = solidMesh;
    seedWireMesh = seedMesh;
    summoningCircle = itemCircle;

    updatePlacedItemsBadge();
    renderPlacedItemsModal();
    updateTelemetryHUD();

    if (typeof showCharFloatingBubble === 'function') {
      showCharFloatingBubble(`✨ Summoned ${itemRecord.icon} ${itemRecord.name} (${placedItemsList.length} total)!`);
    }
    if (typeof triggerMynaAcrobatics === 'function') {
      triggerMynaAcrobatics(1.5);
    }
    // ตัวป้องกันกรณีฉุกเฉิน (Safety timeout fallback): การันตีว่าพระสังข์ทองจะคืนร่างและทำท่าดีใจเสมอ
    setTimeout(() => {
      if (typeof window.isConjuringRitualActive === 'function' && window.isConjuringRitualActive()) {
        if (typeof window.finishConjuringRitual === 'function') window.finishConjuringRitual();
      }
    }, 2200);

    console.log(`[Matchanu Conjurer] Summoned #${placedItemsList.length} '${modelType}' at (${spawnX.toFixed(2)}, ${spawnY}, ${spawnZ.toFixed(2)})`);
    return itemRecord;
  }

  // =============================================================================
  // 3. MASTER SUMMON / CONJURE FUNCTION (เสกโมเดลลงบนพื้นตรงหน้าตัวละคร หรือตามพิกัดเป้าหมาย)
  // =============================================================================
  window.summonMatchanuAtPlayer = function (targetType = null, customX = null, customZ = null) {
    if (targetType) currentModelType = targetType;

    // ถ้ามีการระบุพิกัดเป้าหมายบนหาดทราย ให้หันหน้าตัวละครไปยังจุดเสกโมเดล
    if (customX !== null && customZ !== null && typeof charPos !== 'undefined' && typeof charGroup !== 'undefined') {
      const dx = customX - charPos.x;
      const dz = customZ - charPos.z;
      if (Math.hypot(dx, dz) > 0.1) {
        charGroup.rotation.y = Math.atan2(dx, dz);
      }
    }

    // ⭐ เริ่มต้นพิธีร่ายมนต์เสก 3D: สลับร่างเป็นเจ้าเงาะ (character_dancer.glb) ร่ายมนต์ทันที!
    if (typeof window.startConjuringRitual === 'function') {
      window.startConjuringRitual();
    }

    const meshBundle = window.MatchanuPresets.createByType(currentModelType);

    const typeNames = {
      conch: 'Golden Magic Conch 2.0',
      matchanu: 'Matchanu Guardian Statue',
      lotus: 'Koh Kaew Celestial Lotus',
      crystal: 'Chindamani Magic Crystal'
    };
    const typeIcons = {
      conch: '🐚',
      matchanu: '🐒',
      lotus: '🪷',
      crystal: '💎'
    };

    registerSummonedMeshBundle({
      modelType: currentModelType,
      name: typeNames[currentModelType] || '3D Model',
      icon: typeIcons[currentModelType] || '📦',
      meshBundle,
      customX,
      customZ
    });
  };

  // =============================================================================
  // 3.1 PLACEMENT MODE & CURSOR POSITIONING LOGIC (Inventory & UI in matchanu-transform-bag-ui.js)
  // =============================================================================
  window.togglePlacementMode = function (forceState = null) {
    if (forceState !== null) {
      isPlacementMode = forceState;
    } else {
      isPlacementMode = !isPlacementMode;
    }

    // ซ่อน Cursor ไว้ก่อนเสมอ จนกว่าเมาส์จะขยับเข้ามาบนพื้น 3D จริง
    if (placementCursorGroup) {
      placementCursorGroup.visible = false;
    }

    const btn = document.getElementById('matchanu-summon-btn');

    if (isPlacementMode) {
      window.deselectAllModels();
      updateGhostBlueprint();

      if (btn) {
        btn.innerHTML = '<span class="btn-sparkle">🎯</span><span>Click Sand to Place (E to Cancel)</span>';
        btn.style.background = 'linear-gradient(135deg, #fef08a 0%, #f59e0b 50%, #b45309 100%)';
        btn.style.color = '#1a0f00';
        btn.style.boxShadow = '0 0 24px rgba(245, 158, 11, 0.75), inset 0 1px 0 rgba(255, 255, 255, 0.4)';
      }

      if (typeof showCharFloatingBubble === 'function') {
        showCharFloatingBubble('🎯 Move your cursor onto the sand and click to summon!');
      }
    } else {
      if (btn) {
        btn.innerHTML = '<span class="btn-sparkle">🪄</span><span>Summon on Sand (Press E)</span>';
        btn.style.background = 'linear-gradient(135deg, #ffd700 0%, #f59e0b 50%, #d97706 100%)';
        btn.style.color = '#1a0f00';
        btn.style.boxShadow = '0 4px 18px rgba(245, 158, 11, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.4)';
      }
    }
  };

  function isTargetOverMatchanuUI(target) {
    return Boolean(target && target.closest && (
      target.closest('#model-transform-toolbar') ||
      target.closest('.matchanu-studio-panel') ||
      target.closest('#placed-items-modal') ||
      target.closest('#image-bag-modal') ||
      target.closest('#matchanu-apikey-modal') ||
      target.closest('#matchanu-help-modal') ||
      target.closest('.myna-chat-hud') ||
      target.closest('.wasd-controller-hud') ||
      target.closest('.header-bar') ||
      target.closest('.stage-selector') ||
      target.closest('.cinema-header')
    ));
  }

  // Pointer tracking: placement cursor + active Move / Rotate / Scale transform
  window.addEventListener('pointermove', (e) => {
    if (!window.is3DActive) return;
    if (typeof camera === 'undefined' || !camera) return;

    if (state.activeTransformItem && state.activeTransformItem.group) {
      if (state.activeTransformMode === 'move') {
        if (!window.MatchanuTransformUI.isTargetOverUI(e.target)) {
          const rect = (typeof renderer !== 'undefined' && renderer && renderer.domElement)
            ? renderer.domElement.getBoundingClientRect()
            : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
          mouseCoords.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          mouseCoords.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          groundRaycaster.setFromCamera(mouseCoords, camera);
          const hitPoint = new THREE.Vector3();
          if (groundRaycaster.ray.intersectPlane(groundPlane, hitPoint)) {
            state.activeTransformItem.group.position.set(hitPoint.x, -1.0, hitPoint.z);
            state.activeTransformItem.pos.x = hitPoint.x;
            state.activeTransformItem.pos.z = hitPoint.z;
            window.MatchanuTransformUI.updateTransformToolbarPosition();
          }
        }
        return;
      } else if (state.isTransformDragging && state.activeTransformMode === 'rotate') {
        const dx = e.clientX - state.transformDragStartX;
        const newRot = state.transformDragStartVal + dx * 0.015;
        state.activeTransformItem.group.rotation.y = newRot;
        const deg = Math.round(((newRot * 180 / Math.PI) % 360 + 360) % 360);
        const subLabel = document.getElementById('tf-sub-label');
        const subSlider = document.getElementById('tf-sub-slider');
        if (subLabel) subLabel.innerText = `Rotate: ${deg}°`;
        if (subSlider) subSlider.value = String(deg);
        return;
      } else if (state.isTransformDragging && state.activeTransformMode === 'scale') {
        const dy = state.transformDragStartY - e.clientY;
        const newScale = Math.max(0.3, Math.min(3.0, state.transformDragStartVal + dy * 0.008));
        state.activeTransformItem.group.scale.set(newScale, newScale, newScale);
        const subLabel = document.getElementById('tf-sub-label');
        const subSlider = document.getElementById('tf-sub-slider');
        if (subLabel) subLabel.innerText = `Scale: ${newScale.toFixed(2)}x`;
        if (subSlider) subSlider.value = String(newScale.toFixed(2));
        return;
      }
    }

    if (!isPlacementMode || !placementCursorGroup) return;

    if (window.MatchanuTransformUI.isTargetOverUI(e.target)) {
      placementCursorGroup.visible = false;
      return;
    }

    mouseCoords.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouseCoords.y = -(e.clientY / window.innerHeight) * 2 + 1;

    groundRaycaster.setFromCamera(mouseCoords, camera);

    const hitPoint = new THREE.Vector3();
    const hit = groundRaycaster.ray.intersectPlane(groundPlane, hitPoint);
    if (hit) {
      placementTargetPos.set(hitPoint.x, -0.98, hitPoint.z);
      placementCursorGroup.position.set(hitPoint.x, -0.98, hitPoint.z);
      placementCursorGroup.visible = true;
    } else {
      placementCursorGroup.visible = false;
    }
  });

  window.addEventListener('pointerleave', () => {
    if (placementCursorGroup) {
      placementCursorGroup.visible = false;
    }
  });

  window.onModelChipPointerDown = function (type, e) {
    isDraggingFromChip = true;
    window.selectMatchanuModel(type);
  };

  window.addEventListener('pointerup', (e) => {
    if (!window.is3DActive) return;

    if (state.isTransformDragging) {
      state.isTransformDragging = false;
      if (typeof controls !== 'undefined' && controls) controls.enabled = true;
      return;
    }

    if (isPlacementMode) {
      if (isDraggingFromChip) {
        isDraggingFromChip = false;
        if (!window.MatchanuTransformUI.isTargetOverUI(e.target)) {
          window.summonMatchanuAtPlayer(currentModelType, placementTargetPos.x, placementTargetPos.z);
          window.togglePlacementMode(false);
        }
      }
      return;
    }

    if (e.button === 0 && !state.activeTransformMode) {
      if (window.MatchanuTransformUI.isTargetOverUI(e.target)) return;

      const dragDist = Math.hypot(e.clientX - state.pointerDownX, e.clientY - state.pointerDownY);
      if (dragDist < 6) {
        const matchedItem = raycastPlacedModel(e.clientX, e.clientY);
        if (matchedItem) {
          const idx = placedItemsList.indexOf(matchedItem);
          if (e.shiftKey) {
            if (selectedItemIds.has(matchedItem.id)) {
              selectedItemIds.delete(matchedItem.id);
            } else {
              selectedItemIds.add(matchedItem.id);
            }
            if (idx !== -1) state.lastSelectedIndex = idx;
            if (selectedItemIds.size > 0) {
              window.MatchanuTransformUI.selectModelForTransform(matchedItem);
            } else {
              window.deselectAllModels();
            }
            window.MatchanuVfx.highlightItemIn3D(matchedItem);
            window.renderPlacedItemsModal();
            if (typeof showCharFloatingBubble === 'function') {
              showCharFloatingBubble(`🎒 SHIFT+Click: ${matchedItem.name} (${selectedItemIds.size} selected)`);
            }
          } else {
            selectedItemIds.clear();
            selectedItemIds.add(matchedItem.id);
            if (idx !== -1) state.lastSelectedIndex = idx;
            window.MatchanuTransformUI.selectModelForTransform(matchedItem);
            window.MatchanuVfx.highlightItemIn3D(matchedItem);
            window.renderPlacedItemsModal();
          }
        } else if (!e.shiftKey) {
          selectedItemIds.clear();
          window.deselectAllModels();
        }
      }
    }
  }, true);

  function raycastPlacedModel(clientX, clientY) {
    if (typeof camera === 'undefined' || !camera || placedItemsList.length === 0) return null;
    const rect = (typeof renderer !== 'undefined' && renderer && renderer.domElement)
      ? renderer.domElement.getBoundingClientRect()
      : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };

    mouseCoords.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    mouseCoords.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    groundRaycaster.setFromCamera(mouseCoords, camera);
    groundRaycaster.params.Points.threshold = 0.14;

    // ทดสอบ Raycast เฉพาะส่วนที่เป็นตัวโมเดลจริงเท่านั้น (ไม่นับแสงวาบ/วงเวทย์ที่ซ่อนอยู่)
    const meshesToTest = [];
    placedItemsList.forEach(item => {
      item.group.updateMatrixWorld(true);
      const activeObj = currentDisplayMode === 'splat'
        ? item.splats
        : (currentDisplayMode === 'print' ? item.solid : item.seed);
      if (activeObj && activeObj.visible) {
        activeObj.traverse(child => {
          if (child.isMesh || child.isPoints) {
            meshesToTest.push({ obj: child, item: item });
          }
        });
      }
    });

    const intersects = groundRaycaster.intersectObjects(meshesToTest.map(m => m.obj), false);
    if (intersects.length > 0) {
      const hitMesh = intersects[0].object;
      const matched = meshesToTest.find(m => m.obj === hitMesh);
      if (matched) return matched.item;
    }

    // Fallback ด้วย Bounding Box เฉพาะตัวโมเดลจริง (item.solid / activeObj) ไม่รวมเอฟเฟกต์วงกว้าง
    let bestDist = Infinity;
    let bestItem = null;
    const hitVec = new THREE.Vector3();
    const box = new THREE.Box3();
    placedItemsList.forEach(item => {
      const boundTarget = item.solid || item.seed || item.splats;
      if (!boundTarget) return;
      box.setFromObject(boundTarget);
      if (groundRaycaster.ray.intersectBox(box, hitVec)) {
        const dist = hitVec.distanceTo(camera.position);
        if (dist < bestDist) {
          bestDist = dist;
          bestItem = item;
        }
      }
    });
    return bestItem;
  }

  // Capture phase pointerdown before OrbitControls
  window.addEventListener('pointerdown', (e) => {
    if (!window.is3DActive) return;

    state.pointerDownX = e.clientX;
    state.pointerDownY = e.clientY;

    if (window.MatchanuTransformUI.isTargetOverUI(e.target)) return;

    if (state.activeTransformItem && state.activeTransformMode === 'move' && e.button === 0) {
      window.setTransformMode(null);
      window.updatePlacedItemsBadge();
      window.renderPlacedItemsModal();
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    if (state.activeTransformItem && (state.activeTransformMode === 'rotate' || state.activeTransformMode === 'scale') && e.button === 0) {
      state.isTransformDragging = true;
      state.transformDragStartX = e.clientX;
      state.transformDragStartY = e.clientY;
      state.transformDragStartVal = state.activeTransformMode === 'rotate'
        ? state.activeTransformItem.group.rotation.y
        : (state.activeTransformItem.group.scale.x || 1);
      if (typeof controls !== 'undefined' && controls) controls.enabled = false;
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    if (!isPlacementMode && e.shiftKey && e.button === 0) {
      const matchedItem = raycastPlacedModel(e.clientX, e.clientY);
      if (matchedItem) {
        e.preventDefault();
        e.stopPropagation();
      }
      return;
    }

    if (!isPlacementMode || e.shiftKey) return;
    if (e.button !== 0) return;

    window.summonMatchanuAtPlayer(currentModelType, placementTargetPos.x, placementTargetPos.z);
    window.togglePlacementMode(false);
  }, true);

  // สลับโหมดการแสดงผล (3DGS ⇄ Solid 3MF ⇄ Seed) ให้มีผลกับทุกโมเดลในฉาก
  window.setMatchanuDisplayMode = function (mode) {
    currentDisplayMode = mode;
    applyDisplayMode();
    updateTelemetryHUD();
    updateStudioUIButtons();
  };

  function applyDisplayMode() {
    placedItemsList.forEach(item => {
      if (item.splats && item.solid && item.seed) {
        if (currentDisplayMode === 'splat') {
          item.splats.visible = true;
          item.solid.visible = false;
          item.seed.visible = false;
        } else if (currentDisplayMode === 'print') {
          item.splats.visible = false;
          item.solid.visible = true;
          item.seed.visible = false;
        } else if (currentDisplayMode === 'seed') {
          item.splats.visible = false;
          item.solid.visible = false;
          item.seed.visible = true;
        }
      }
    });
  }

  // สลับชนิดโมเดล (conch, matchanu, lotus, crystal) และเข้าสู่โหมดชี้วางตำแหน่งบนพื้นทันที
  window.selectMatchanuModel = function (type) {
    currentModelType = type;
    updateGhostBlueprint();
    updateStudioUIButtons();

    // เมื่อคลิกเลือกชนิดโมเดล ให้เปิดโหมดชี้วางตำแหน่ง (Placement Mode) ทันที
    window.togglePlacementMode(true);

    if (typeof showCharFloatingBubble === 'function') {
      const typeNames = {
        conch: '🐚 Golden Magic Conch',
        matchanu: '🐒 Matchanu Guardian Statue',
        lotus: '🪷 Koh Kaew Celestial Lotus',
        crystal: '💎 Chindamani Magic Crystal'
      };
      showCharFloatingBubble(`🎯 Selected ${typeNames[type] || 'model'} — move cursor over the sand and click to summon!`);
    }
  };

  // สลับ Infill Wireframe / Collision Mesh สำหรับ Solid Mesh ทุกโมเดล และหอยสังข์ตรงกลาง
  window.toggleMatchanuWireframe = function () {
    if (typeof toggleWireframe === 'function') {
      toggleWireframe();
    }
    placedItemsList.forEach(item => {
      if (item.solid) {
        if (item.solid.isMesh && item.solid.material) {
          item.solid.material.wireframe = !item.solid.material.wireframe;
        } else if (item.solid.isGroup) {
          item.solid.traverse((child) => {
            if (child.isMesh && child.material) {
              child.material.wireframe = !child.material.wireframe;
            }
          });
        }
      }
    });
  };

  // Export .py3s Container Action (ดาวน์โหลดไฟล์โมเดลจริงจาก local assets)
  window.exportMatchanuPy3s = function () {
    const isConch = currentModelType === 'conch';
    const downloadUrl = isConch
      ? 'assets/models/ornate-golden-conch.py3s'
      : 'assets/models/matchanu_idol_core.py3s';
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = isConch ? 'ornate-golden-conch.py3s' : `matchanu_${currentModelType}_v2.0.py3s`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    if (typeof showCharFloatingBubble === 'function') {
      showCharFloatingBubble('💾 Downloaded .py3s seed! Ready for 3D printing');
    }
    if (typeof playBirdChirp === 'function') {
      playBirdChirp();
    }
    console.log('[Matchanu Conjurer] Exported .py3s container to user.');
  };

  // อัปเดต HUD Telemetry
  function updateTelemetryHUD() {
    const seedEl = document.getElementById('hud-seed');
    const latEl = document.getElementById('hud-latency');
    if (currentDisplayMode === 'seed') {
      if (seedEl) seedEl.innerText = '7.8 KB';
      if (latEl) latEl.innerText = '0 ms';
    } else if (currentDisplayMode === 'splat') {
      if (seedEl) seedEl.innerText = '2.4 MB (.py3s 3DGS)';
      if (latEl) latEl.innerText = '12 ms';
    } else if (currentDisplayMode === 'print') {
      if (seedEl) seedEl.innerText = '1.8 MB (.py3s Solid)';
      if (latEl) latEl.innerText = '18 ms';
    }
  }

  function updateStudioUIButtons() {
    // Mode Buttons
    const btnSplat = document.getElementById('matchanu-btn-splat');
    const btnPrint = document.getElementById('matchanu-btn-print');
    const btnSeed = document.getElementById('matchanu-btn-seed');
    if (btnSplat) btnSplat.classList.toggle('active', currentDisplayMode === 'splat');
    if (btnPrint) btnPrint.classList.toggle('active', currentDisplayMode === 'print');
    if (btnSeed) btnSeed.classList.toggle('active', currentDisplayMode === 'seed');

    // Model Buttons
    const models = ['conch', 'matchanu', 'lotus', 'crystal'];
    models.forEach(m => {
      const el = document.getElementById(`model-chip-${m}`);
      if (el) el.classList.toggle('active', currentModelType === m);
    });
  }

  // =============================================================================
  // 4. ANIMATION UPDATE LOOP (เรียกใน requestAnimationFrame)
  // =============================================================================
  window.updateMatchanuConjurer = function (delta = 0.016) {
    // แอนิเมชันของ 3D Placement Cursor เมื่อเปิดโหมดเล็งตำแหน่ง
    if (isPlacementMode && placementCursorGroup && placementCursorGroup.visible) {
      if (placementReticleOuter) placementReticleOuter.rotation.z += 0.015;
      if (placementReticleInner) placementReticleInner.rotation.z -= 0.022;
      if (placementGhostMesh) placementGhostMesh.rotation.y += 0.01;

      // จังหวะแสงชีพจร (Pulse Scale)
      const p = 1.0 + Math.sin(Date.now() * 0.006) * 0.04;
      placementCursorGroup.scale.set(p, 1.0, p);
    }

    if (state.activeTransformItem && placedItemsList.length > 0 && placedItemsList.includes(state.activeTransformItem)) {
      window.MatchanuTransformUI.updateTransformToolbarPosition();
    } else {
      const toolbar = document.getElementById('model-transform-toolbar');
      if (toolbar && toolbar.style.display !== 'none') {
        window.deselectAllModels();
      }
    }

    if (placedItemsList.length === 0) return;

    for (let i = placedItemsList.length - 1; i >= 0; i--) {
      const item = placedItemsList[i];

      if (item.splats && item.splats.visible) item.splats.rotation.y += 0.006;
      if (item.solid && item.solid.visible) item.solid.rotation.y += 0.005;
      if (item.seed && item.seed.visible) item.seed.rotation.y += 0.004;

      if (item.altar) item.altar.rotation.y += 0.002;

      if (item.isSummoning) {
        window.MatchanuVfx.stepSummonWarpAnimation(item, delta);
      }
    }
  };

  window.addEventListener('keydown', (e) => {
    if (!window.is3DActive) return;
    const tag = e.target.tagName.toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;

    if (e.key === 'e' || e.key === 'E') {
      if (!isPlacementMode) {
        window.togglePlacementMode(true);
      } else {
        window.summonMatchanuAtPlayer(currentModelType, placementTargetPos.x, placementTargetPos.z);
        window.togglePlacementMode(false);
      }
    } else if (e.key === 'b' || e.key === 'B') {
      window.togglePlacedItemsModal();
    } else if (e.key === 'Escape') {
      if (isPlacementMode) {
        window.togglePlacementMode(false);
      }
      if (state.activeTransformMode) {
        window.setTransformMode(null);
      } else if (state.activeTransformItem) {
        window.deselectAllModels();
      }
      window.togglePlacedItemsModal(false);
      if (typeof window.toggleImageBagModal === 'function') window.toggleImageBagModal(false);
      window.closeMatchanuApiKeyModal();
      window.closeMatchanuHelpModal();
    } else if ((e.key === 'Delete' || e.key === 'Backspace') && state.activeTransformItem) {
      e.preventDefault();
      window.deleteActiveSelectedModel();
    } else if (e.key === 't' || e.key === 'T') {
      const nextMode = currentDisplayMode === 'splat' ? 'print' : 'splat';
      window.setMatchanuDisplayMode(nextMode);
    }
  });

  // Expose internal state bridge for matchanu-slot-e-api.js
  window.__MatchanuConjurerBridge = {
    registerSummonedMeshBundle,
    isPlacementMode: () => isPlacementMode
  };

  // ปิดการเสกอัตโนมัติ เพื่อให้พื้นทรายโล่งสะอาดตาตอนเริ่มต้นตามที่ผู้ใช้ต้องการ
  window.initAutoSummonMatchanu = function () {
    // ปล่อยว่างไว้ ให้ผู้ใช้เป็นผู้กดเลือกและเสกโมเดลเอง
  };

})();
