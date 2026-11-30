// =============================================================================
// PYGRASSREAL SANGTHONG - MATCHANU 2.0 SPATIAL SUMMONING ENGINE
// Backend Core Integration: matchanu-py3s-engine
// Dual Model Pipeline: 3DGS (SPZ Radiance Cloud) ⇄ 3MF (Watertight Solid Mesh) ⇄ Seed (<10KB)
// =============================================================================

(function () {
  // Shared State across matchanu-conjurer, matchanu-transform-bag-ui, matchanu-slot-e-api
  const state = (window.MatchanuState = {
    currentModelType: 'bench', // 'bench', 'lotus_bowl', 'carriage', 'lotus_stele'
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
  const pendingPlacementLights = window.MatchanuVfx.createPlacementLights();
  const pendingPlacementMarker = pendingPlacementLights.group;
  pendingPlacementMarker.name = 'pendingPlacementMarker';
  pendingPlacementMarker.visible = false;
  scene.add(pendingPlacementMarker);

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

    const cfg = (window.MatchanuPresets && typeof window.MatchanuPresets.resolveConfig === 'function')
      ? window.MatchanuPresets.resolveConfig(currentModelType)
      : { boxSize: [1.4, 1.8, 1.4] };
    const [bw, bh, bd] = cfg.boxSize || [1.4, 1.8, 1.4];
    const g = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), ghostMat);
    g.position.y = bh * 0.5;
    placementGhostMesh.add(g);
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

  function showPendingPlacement(customX, customZ) {
    const coords = resolveSpawnCoords(customX, customZ);
    pendingPlacementMarker.position.set(coords.x, coords.y + 0.02, coords.z);
    pendingPlacementMarker.visible = true;
    return coords;
  }

  function hidePendingPlacement() {
    pendingPlacementMarker.visible = false;
  }

  function registerSummonedMeshBundle({ modelType, name, icon, thumbnailUrl = null, meshBundle, customX = null, customZ = null, py3sConfig = null }) {
    const coords = resolveSpawnCoords(customX, customZ);
    const spawnX = coords.x;
    const spawnY = coords.y;
    const spawnZ = coords.z;

    const itemId = 'item_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
    const itemGroup = new THREE.Group();
    itemGroup.name = itemId;
    itemGroup.userData = { itemId: itemId, modelType: modelType, py3sConfig: py3sConfig || null };
    itemGroup.position.set(spawnX, spawnY, spawnZ);
    conjurerMasterGroup.add(itemGroup);

    const itemWarpGroup = new THREE.Group();
    const itemCircle = window.MatchanuVfx.createSummoningCircleFor(itemWarpGroup);
    itemGroup.add(itemCircle);

    const splatMesh = meshBundle.splats;
    const solidMesh = meshBundle.solid;
    const collisionMesh = meshBundle.collisionMesh;
    const seedMesh = meshBundle.seed;

    splatMesh.scale.set(0.05, 0.05, 0.05);
    solidMesh.scale.set(0.05, 0.05, 0.05);
    seedMesh.scale.set(0.05, 0.05, 0.05);

    itemGroup.add(splatMesh);
    itemGroup.add(solidMesh);
    itemGroup.add(seedMesh);
    if (collisionMesh) {
      collisionMesh.scale.copy(solidMesh.scale);
      itemGroup.add(collisionMesh);
    }

    // Register 3D World Physics Collider so Prince Sang cannot walk through summoned models
    const cfg = (window.MatchanuPresets && typeof window.MatchanuPresets.resolveConfig === 'function')
      ? window.MatchanuPresets.resolveConfig(modelType)
      : { boxSize: [1.4, 1.8, 1.4] };
    const [bw, bh, bd] = meshBundle.boxSize || cfg.boxSize || [1.4, 1.8, 1.4];
    const baseColliderRadius = Math.max(bw, bd) * 0.42;
    const worldCollider = (typeof registerWorldCollider === 'function' && (modelType !== 'idol' || collisionMesh))
      ? registerWorldCollider(spawnX, spawnZ, baseColliderRadius, modelType === 'idol' ? 'idol' : (cfg.id || modelType), {
          isPlatform: true,
          baseY: spawnY,
          topY: spawnY + bh,
          stepHeight: 0.35
        })
      : null;
    if (worldCollider && collisionMesh && collisionMesh.userData && collisionMesh.userData.shapeFootprint) {
      worldCollider.shapePoints = collisionMesh.userData.shapeFootprint;
    } else if (worldCollider && solidMesh.userData && solidMesh.userData.shapeFootprint) {
      worldCollider.shapePoints = solidMesh.userData.shapeFootprint;
    }

    const itemRecord = {
      id: itemId,
      type: modelType,
      name: name || '3D Model',
      icon: icon || '📦',
      thumbnailUrl: thumbnailUrl || (cfg && cfg.thumbnailUrl) || null,
      group: itemGroup,
      splats: splatMesh,
      solid: solidMesh,
      collisionMesh,
      exportBlob: meshBundle.exportBlob,
      seed: seedMesh,
      altar: itemCircle,
      warpGroup: itemWarpGroup,
      lightPillar: itemWarpGroup.userData.pillarMesh,
      flashGlow: itemWarpGroup.userData.glowMesh,
      shockwave: itemWarpGroup.userData.swMesh,
      collider: worldCollider,
      baseColliderRadius,
      baseBoxHeight: bh,
      summonTime: 0,
      isSummoning: true,
      py3sConfig: py3sConfig || null,
      pos: { x: spawnX, y: spawnY, z: spawnZ },
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    };

    solidMesh.userData.onLoaded = () => {
      if (worldCollider && solidMesh.userData.shapeFootprint && solidMesh.userData.shapeFootprint.length > 0) {
        worldCollider.shapePoints = solidMesh.userData.shapeFootprint;
      }
      applyWireframeStateToItem(itemRecord, isPresetWireframeOverlayActive);
      updateItemDisplayMode(itemRecord);
    };
    if (worldCollider && solidMesh.userData.shapeFootprint && solidMesh.userData.shapeFootprint.length > 0) {
      worldCollider.shapePoints = solidMesh.userData.shapeFootprint;
    }
    applyWireframeStateToItem(itemRecord, isPresetWireframeOverlayActive);
    updateItemDisplayMode(itemRecord);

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
    const cfg = (window.MatchanuPresets && typeof window.MatchanuPresets.resolveConfig === 'function')
      ? window.MatchanuPresets.resolveConfig(currentModelType)
      : null;

    registerSummonedMeshBundle({
      modelType: cfg ? cfg.id : currentModelType,
      name: cfg ? cfg.name : '3D Model',
      icon: cfg ? cfg.icon : '📦',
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

      const pendingIdol = window.__MatchanuPendingIdolDrop;
      if (btn) {
        btn.innerHTML = pendingIdol
          ? '<span class="btn-sparkle">🎯</span><span>Click Sand to Configure .py3s (E Cancel)</span>'
          : '<span class="btn-sparkle">🎯</span><span>Click Sand to Place (E to Cancel)</span>';
        btn.style.background = 'linear-gradient(135deg, #fef08a 0%, #f59e0b 50%, #b45309 100%)';
        btn.style.color = '#1a0f00';
        btn.style.boxShadow = '0 0 24px rgba(245, 158, 11, 0.75), inset 0 1px 0 rgba(255, 255, 255, 0.4)';
      }

      if (typeof showCharFloatingBubble === 'function') {
        showCharFloatingBubble(
          pendingIdol
            ? '🎯 Click on the sand (or drag an image) to open the .py3s conversion settings!'
            : '🎯 Move your cursor onto the sand and click to summon!'
        );
      }
    } else {
      window.__MatchanuPendingIdolDrop = null;
      if (btn) {
        btn.innerHTML = '<span class="btn-sparkle">🪄</span><span>Summon on Sand (Press E)</span>';
        btn.style.background = 'linear-gradient(135deg, #ffd700 0%, #f59e0b 50%, #d97706 100%)';
        btn.style.color = '#1a0f00';
        btn.style.boxShadow = '0 4px 18px rgba(245, 158, 11, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.4)';
      }
    }
  };

  function completePlacementAt(x, z) {
    const pendingIdol = window.__MatchanuPendingIdolDrop;
    window.__MatchanuPendingIdolDrop = null;
    window.togglePlacementMode(false);
    if (pendingIdol && typeof window.openPy3sConfigModalForDrop === 'function') {
      window.openPy3sConfigModalForDrop({
        url: pendingIdol.url,
        prompt: pendingIdol.prompt,
        dropX: x,
        dropZ: z
      });
      return;
    }
    window.summonMatchanuAtPlayer(currentModelType, x, z);
  }

  function isTargetOverMatchanuUI(target) {
    return Boolean(target && target.closest && (
      target.closest('#model-transform-toolbar') ||
      target.closest('.matchanu-studio-panel') ||
      target.closest('#placed-items-modal') ||
      target.closest('#image-bag-modal') ||
      target.closest('#image-preview-modal') ||
      target.closest('#matchanu-py3s-config-modal') ||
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
          completePlacementAt(placementTargetPos.x, placementTargetPos.z);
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
      const activeObj = currentDisplayMode === 'seed' ? item.seed : (item.splats.visible ? item.splats : item.solid);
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

    completePlacementAt(placementTargetPos.x, placementTargetPos.z);
  }, true);

  // สลับโหมดการแสดงผล (3DGS ⇄ Solid 3MF ⇄ Seed) ให้มีผลกับทุกโมเดลในฉาก
  window.setMatchanuDisplayMode = function (mode) {
    currentDisplayMode = mode;
    applyDisplayMode();
    updateTelemetryHUD();
    updateStudioUIButtons();
  };

  let isPresetWireframeOverlayActive = false;

  function applyWireframeStateToItem(item, active) {
    if (!item || !item.solid || item.type === 'idol') return;
    const setMeshWire = (mesh, enable) => {
      if (!mesh || !mesh.material) return;
      mesh.renderOrder = enable ? 25 : 0;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => {
        if (!m) return;
        if (m.userData._origColorHex === undefined && m.color) {
          m.userData._origColorHex = m.color.getHex();
        }
        if (m.userData._origEmissiveHex === undefined && m.emissive) {
          m.userData._origEmissiveHex = m.emissive.getHex();
        }
        m.wireframe = enable;
        if (enable) {
          if (m.color) m.color.setHex(0x38bdf8);
          if (m.emissive) m.emissive.setHex(0x0ea5e9);
        } else {
          if (m.color && m.userData._origColorHex !== undefined) m.color.setHex(m.userData._origColorHex);
          if (m.emissive && m.userData._origEmissiveHex !== undefined) m.emissive.setHex(m.userData._origEmissiveHex);
        }
      });
    };
    if (item.solid.isMesh) {
      setMeshWire(item.solid, active);
    } else if (item.solid.isGroup) {
      item.solid.traverse((child) => {
        if (child.isMesh) setMeshWire(child, active);
      });
    }
  }

  function setItemSplatOpacity(item, opacity) {
    if (!item || !item.splats) return;
    item.splats.traverse((child) => {
      const sMesh = child.splatMesh || (child.scenes ? child : null);
      if (sMesh) {
        const count = typeof sMesh.getSceneCount === 'function' ? sMesh.getSceneCount() : (sMesh.scenes ? sMesh.scenes.length : 0);
        for (let i = 0; i < count; i++) {
          const sc = typeof sMesh.getScene === 'function' ? sMesh.getScene(i) : sMesh.scenes[i];
          if (sc) sc.opacity = opacity;
        }
        if (sMesh.material && sMesh.material.uniforms && sMesh.material.uniforms.sceneOpacity && Array.isArray(sMesh.material.uniforms.sceneOpacity.value)) {
          for (let i = 0; i < count; i++) {
            if (sMesh.material.uniforms.sceneOpacity.value[i] !== undefined) {
              sMesh.material.uniforms.sceneOpacity.value[i] = opacity;
            }
          }
          sMesh.material.uniformsNeedUpdate = true;
        }
        if (typeof sMesh.updateTransforms === 'function') sMesh.updateTransforms();
      }
      if (child.isPoints && child.material) {
        const nextTrans = opacity < 0.99;
        const nextDepthWrite = !nextTrans;
        if (child.material.transparent !== nextTrans || child.material.depthWrite !== nextDepthWrite) {
          child.material.transparent = nextTrans;
          child.material.depthWrite = nextDepthWrite;
          child.material.needsUpdate = true;
        }
        child.material.opacity = opacity;
      }
    });
  }

  function updateItemDisplayMode(item) {
    const printVisible = currentDisplayMode === 'print' && (item.type !== 'idol' || item.solid.children.length > 0);
    const seedVisible = currentDisplayMode === 'seed';
    item.splats.visible = !seedVisible && !printVisible;
    item.solid.visible = printVisible || (item.type !== 'idol' && currentDisplayMode === 'splat' && isPresetWireframeOverlayActive);
    item.seed.visible = seedVisible;
    if (item.collisionMesh) item.collisionMesh.visible = !seedVisible && isPresetWireframeOverlayActive;
    setItemSplatOpacity(item, (!seedVisible && !printVisible && isPresetWireframeOverlayActive) ? 0.72 : 1.0);
  }

  // Back-to-Front 3DGS RenderOrder Sorter (prevents distant 3DGS like Golden Conch from drawing over closer 3DGS models)
  const splatSortEntries = [];
  const _splatSortVec = new THREE.Vector3();

  function setSplatRootRenderOrder(root, order) {
    if (!root) return;
    if (root.splatMesh || root.scenes) {
      root.renderOrder = order;
      if (root.splatMesh) root.splatMesh.renderOrder = order;
      if (root.callbackMesh) root.callbackMesh.renderOrder = 19;
      return;
    }
    root.traverse((child) => {
      if (child.splatMesh || child.scenes) {
        child.renderOrder = order;
        if (child.splatMesh) child.splatMesh.renderOrder = order;
        if (child.callbackMesh) child.callbackMesh.renderOrder = 19;
      } else if (child.isPoints) {
        child.renderOrder = order;
      }
    });
  }

  window.sortMatchanu3DGSRenderOrder = function (cam) {
    if (!cam) return;
    splatSortEntries.length = 0;
    const camPos = cam.position;

    if (typeof window.getSacredConchSplatTarget === 'function') {
      const conchInfo = window.getSacredConchSplatTarget();
      if (conchInfo && conchInfo.viewer && conchInfo.worldPosObj) {
        conchInfo.worldPosObj.getWorldPosition(_splatSortVec);
        splatSortEntries.push({
          distSq: camPos.distanceToSquared(_splatSortVec),
          viewer: conchInfo.viewer,
          auraPoints: conchInfo.auraPoints || null,
          root: null
        });
      }
    }

    for (let i = 0; i < placedItemsList.length; i++) {
      const item = placedItemsList[i];
      if (!item || !item.group || !item.splats || !item.splats.visible) continue;
      const gp = item.group.position;
      const halfH = (item.baseBoxHeight || 1.4) * 0.5 * (item.group.scale.y || 1);
      _splatSortVec.set(gp.x, gp.y + halfH, gp.z);
      splatSortEntries.push({
        distSq: camPos.distanceToSquared(_splatSortVec),
        viewer: null,
        auraPoints: null,
        root: item.splats
      });
    }

    if (splatSortEntries.length === 0) return;
    if (splatSortEntries.length > 1) {
      splatSortEntries.sort((a, b) => b.distSq - a.distSq);
    }

    for (let i = 0; i < splatSortEntries.length; i++) {
      const entry = splatSortEntries[i];
      const order = 20 + i * 2;
      if (entry.viewer) {
        setSplatRootRenderOrder(entry.viewer, order);
        if (entry.auraPoints) entry.auraPoints.renderOrder = order + 1;
      } else if (entry.root) {
        setSplatRootRenderOrder(entry.root, order);
      }
    }
  };

  // Dedicated Overlay Pass (renders Collision Wireframe AFTER 3DGS DropInViewer so 3DGS never covers it)
  const collisionOverlayScene = new THREE.Scene();
  const stagedOverlayItems = [];
  const overlayAnchorPool = [];

  window.prepareMainRenderCollisionOverlays = function () {
    stagedOverlayItems.length = 0;
    if (!isPresetWireframeOverlayActive || currentDisplayMode === 'seed') return;
    for (let i = 0; i < placedItemsList.length; i++) {
      const item = placedItemsList[i];
      if (item && item.collisionMesh && item.collisionMesh.visible) {
        item.collisionMesh.visible = false;
        stagedOverlayItems.push(item);
      }
    }
  };

  window.renderMatchanuCollisionOverlayPass = function (r, cam) {
    if (!r || !cam || stagedOverlayItems.length === 0) return;

    let activeCount = 0;
    for (let i = 0; i < stagedOverlayItems.length; i++) {
      const item = stagedOverlayItems[i];
      if (!item || !item.group || !item.collisionMesh) continue;
      let anchor = overlayAnchorPool[activeCount];
      if (!anchor) {
        anchor = new THREE.Group();
        overlayAnchorPool.push(anchor);
      }
      anchor.position.copy(item.group.position);
      anchor.quaternion.copy(item.group.quaternion);
      anchor.scale.copy(item.group.scale);
      item.collisionMesh.visible = true;
      anchor.add(item.collisionMesh);
      collisionOverlayScene.add(anchor);
      stagedOverlayItems[activeCount] = item;
      activeCount++;
    }

    if (activeCount > 0) {
      // Preserve main scene depth buffer (charGroup, terrain, props) so foreground objects occlude wireframe cleanly,
      // while 3DGS DropInViewer (depthWrite: false) stays underneath the collision wireframe.
      const savedAutoClear = r.autoClear;
      r.autoClear = false;
      r.render(collisionOverlayScene, cam);
      r.autoClear = savedAutoClear;

      for (let i = 0; i < activeCount; i++) {
        const item = stagedOverlayItems[i];
        const anchor = overlayAnchorPool[i];
        if (item.group && item.collisionMesh) {
          item.group.add(item.collisionMesh);
        }
        collisionOverlayScene.remove(anchor);
      }
    }
    stagedOverlayItems.length = 0;
  };

  function applyDisplayMode() {
    placedItemsList.forEach(updateItemDisplayMode);
  }

  // สลับชนิดโมเดล (bench, lotus_bowl, carriage, lotus_stele) และเข้าสู่โหมดชี้วางตำแหน่งบนพื้นทันที
  window.selectMatchanuModel = function (type) {
    window.__MatchanuPendingIdolDrop = null;
    const cfg = (window.MatchanuPresets && typeof window.MatchanuPresets.resolveConfig === 'function')
      ? window.MatchanuPresets.resolveConfig(type)
      : null;
    currentModelType = cfg ? cfg.id : type;
    updateGhostBlueprint();
    updateStudioUIButtons();

    // เมื่อคลิกเลือกชนิดโมเดล ให้เปิดโหมดชี้วางตำแหน่ง (Placement Mode) ทันที
    window.togglePlacementMode(true);

    if (typeof showCharFloatingBubble === 'function') {
      const label = cfg ? `${cfg.icon} ${cfg.name}` : '3D model';
      showCharFloatingBubble(`🎯 Selected ${label} (.py3s) — move cursor over the sand and click to summon!`);
    }
  };

  // สลับ Infill Wireframe / Collision Mesh สำหรับ Solid Mesh ทุกโมเดล และหอยสังข์ตรงกลาง
  window.toggleMatchanuWireframe = function () {
    isPresetWireframeOverlayActive = !isPresetWireframeOverlayActive;
    if (typeof toggleWireframe === 'function') {
      toggleWireframe();
    }
    placedItemsList.forEach(item => {
      applyWireframeStateToItem(item, isPresetWireframeOverlayActive);
    });
    applyDisplayMode();
    updateStudioUIButtons();
  };

  // Export .py3s Container Action (ส่งออกได้เฉพาะเมื่อเลือกวัตถุบนฉาก 1 ชิ้นเท่านั้น)
  window.exportMatchanuPy3s = async function () {
    const selectedCount = selectedItemIds ? selectedItemIds.size : 0;
    const singleItem = (typeof window.getSingleSelectedMatchanuItem === 'function')
      ? window.getSingleSelectedMatchanuItem()
      : (selectedCount <= 1 ? state.activeTransformItem : null);

    if (!singleItem || selectedCount > 1) {
      if (typeof window.updateMatchanuExportButtonState === 'function') {
        window.updateMatchanuExportButtonState();
      }
      if (typeof showCharFloatingBubble === 'function') {
        showCharFloatingBubble(
          selectedCount > 1
            ? '⚠️ Multiple objects selected — select only 1 object to Export .py3s'
            : '⚠️ Click an object on the sand (1 item) before exporting .py3s'
        );
      }
      return;
    }

    const triggerBlobDownload = (url, name, revoke = false) => {
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        if (a.parentNode) a.parentNode.removeChild(a);
        if (revoke) URL.revokeObjectURL(url);
      }, 2500);
    };

    const activeIdolCfg = singleItem.py3sConfig;
    let fileName = 'thai-gold-carved-bench.py3s';

    if (singleItem.type === 'idol') {
      if (!singleItem.exportBlob) return;
      fileName = activeIdolCfg?.fileName || 'matchanu-3d-idol.py3s';
      triggerBlobDownload(URL.createObjectURL(singleItem.exportBlob), fileName, true);
    } else {
      const cfg = (window.MatchanuPresets && typeof window.MatchanuPresets.resolveConfig === 'function')
        ? window.MatchanuPresets.resolveConfig(singleItem.type || currentModelType)
        : null;
      const downloadUrl = cfg ? cfg.py3sFile : 'assets/models/thai-gold-carved-bench.py3s';
      fileName = cfg ? `${cfg.slug}.py3s` : 'thai-gold-carved-bench.py3s';
      try {
        const res = await fetch(downloadUrl);
        if (res.ok) {
          const blob = await res.blob();
          triggerBlobDownload(URL.createObjectURL(blob), fileName, true);
        } else {
          triggerBlobDownload(downloadUrl, fileName, false);
        }
      } catch (_) {
        triggerBlobDownload(downloadUrl, fileName, false);
      }
    }

    if (typeof showCharFloatingBubble === 'function') {
      showCharFloatingBubble(`💾 Downloaded ${fileName}`);
    }
    if (typeof playBirdChirp === 'function') {
      playBirdChirp();
    }
    console.log(`[Matchanu Conjurer] Exported ${fileName} container for selected item ${singleItem.id}.`);
  };

  // อัปเดต HUD Telemetry
  function updateTelemetryHUD() {
    const seedEl = document.getElementById('hud-seed');
    const latEl = document.getElementById('hud-latency');
    if (currentDisplayMode === 'seed') {
      if (seedEl) seedEl.innerText = '7.8 KB';
      if (latEl) latEl.innerText = '0 ms';
    } else if (currentDisplayMode === 'splat') {
      if (seedEl) seedEl.innerText = '~4.3 MB (.py3s 3DGS)';
      if (latEl) latEl.innerText = '12 ms';
    } else if (currentDisplayMode === 'print') {
      if (seedEl) seedEl.innerText = '~1.2 MB (.py3s Solid)';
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

    const btnCollision = document.getElementById('matchanu-btn-collision');
    if (btnCollision) btnCollision.classList.toggle('active', isPresetWireframeOverlayActive);

    // Model Buttons
    const models = ['bench', 'lotus_bowl', 'carriage', 'lotus_stele'];
    models.forEach(m => {
      const el = document.getElementById(`model-chip-${m}`);
      if (el) el.classList.toggle('active', currentModelType === m);
    });
  }

  let cachedTransformToolbarEl = null;

  // =============================================================================
  // 4. ANIMATION UPDATE LOOP (เรียกใน requestAnimationFrame)
  // =============================================================================
  window.updateMatchanuConjurer = function (delta = 0.016) {
    if (pendingPlacementMarker.visible) {
      pendingPlacementLights.update(delta);
    }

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
      if (!cachedTransformToolbarEl) cachedTransformToolbarEl = document.getElementById('model-transform-toolbar');
      if (cachedTransformToolbarEl && cachedTransformToolbarEl.style.display !== 'none') {
        window.deselectAllModels();
      }
    }

    if (placedItemsList.length === 0) return;

    for (let i = placedItemsList.length - 1; i >= 0; i--) {
      const item = placedItemsList[i];

      if (item.collider && item.group) {
        const nx = item.group.position.x;
        const nz = item.group.position.z;
        const sc = item.group.scale.x || 1;
        const ry = item.group.rotation.y || 0;
        const nr = (item.baseColliderRadius || 0.8) * sc;
        if (item.collider.x !== nx) item.collider.x = nx;
        if (item.collider.z !== nz) item.collider.z = nz;
        if (item.collider.r !== nr) item.collider.r = nr;
        if (item.collider.scale !== sc) item.collider.scale = sc;
        if (item.collider.rotY !== ry) item.collider.rotY = ry;
      }

      if (item.isSummoning) {
        window.MatchanuVfx.stepSummonWarpAnimation(item, delta);
        if (item.collisionMesh) item.collisionMesh.scale.copy(item.solid.scale);
      }
    }
  };

  window.addEventListener('keydown', (e) => {
    if (!window.is3DActive) return;
    const tag = e.target.tagName.toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

    if (e.key === 'e' || e.key === 'E') {
      if (!isPlacementMode) {
        window.togglePlacementMode(true);
      } else {
        completePlacementAt(placementTargetPos.x, placementTargetPos.z);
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
      if (typeof window.closePy3sConfigModal === 'function') window.closePy3sConfigModal();
      window.closeMatchanuApiKeyModal();
      window.closeMatchanuHelpModal();
      if (typeof window.closeConceptImagePreview === 'function') window.closeConceptImagePreview();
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
    showPendingPlacement,
    hidePendingPlacement,
    isPlacementMode: () => isPlacementMode
  };

  // ปิดการเสกอัตโนมัติ เพื่อให้พื้นทรายโล่งสะอาดตาตอนเริ่มต้นตามที่ผู้ใช้ต้องการ
  window.initAutoSummonMatchanu = function () {
    // ปล่อยว่างไว้ ให้ผู้ใช้เป็นผู้กดเลือกและเสกโมเดลเอง
  };

})();
