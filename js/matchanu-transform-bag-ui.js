// =============================================================================
// PYGRASSREAL SANGTHONG - MATCHANU TRANSFORM TOOLBAR & PLACED 3D BAG UI
// Inventory Delete/Clear, 3D Selection Ring, Move/Rotate/Scale Toolbar,
// Placed Models Modal, and Draggable Modal Windows
// Depends on: matchanu-conjurer.js (window.MatchanuState), matchanu-vfx.js
// =============================================================================
(function () {
  function getState() {
    return window.MatchanuState;
  }

  function disposeHierarchy(obj) {
    if (!obj) return;
    obj.traverse((child) => {
      if (child && child !== obj && child.splatMesh && typeof child.dispose === 'function') {
        try { child.dispose(); } catch (_) {}
      }
      if (child.geometry && !(child.geometry.userData && child.geometry.userData.isSharedResource)) {
        child.geometry.dispose();
      }
      if (child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach((m) => {
            if (!(m.userData && m.userData.isSharedResource)) m.dispose();
          });
        } else if (!(child.material.userData && child.material.userData.isSharedResource)) {
          child.material.dispose();
        }
      }
    });
  }

  function removeItemCollider(item) {
    if (!item || !item.collider || !Array.isArray(window.worldColliders)) return;
    const colIdx = window.worldColliders.indexOf(item.collider);
    if (colIdx !== -1) window.worldColliders.splice(colIdx, 1);
    item.collider = null;
  }

  window.deletePlacedItem = function (id) {
    const s = getState();
    const index = s.placedItemsList.findIndex((item) => item.id === id);
    if (index !== -1) {
      const item = s.placedItemsList[index];
      if (s.activeTransformItem && s.activeTransformItem.id === id) {
        window.deselectAllModels();
      }
      removeItemCollider(item);
      window.MatchanuVfx.createDisappearBurst(item.pos.x, item.pos.y, item.pos.z);
      s.conjurerMasterGroup.remove(item.group);
      disposeHierarchy(item.group);
      s.placedItemsList.splice(index, 1);
      s.selectedItemIds.delete(id);
      window.updatePlacedItemsBadge();
      window.renderPlacedItemsModal();
      if (typeof showCharFloatingBubble === 'function') {
        showCharFloatingBubble(`🗑️ Deleted ${item.name}!`);
      }
    }
  };

  window.deleteSelectedPlacedItems = function () {
    const s = getState();
    if (s.selectedItemIds.size === 0) return;
    const count = s.selectedItemIds.size;
    if (s.activeTransformItem && s.selectedItemIds.has(s.activeTransformItem.id)) {
      window.deselectAllModels();
    }
    s.selectedItemIds.forEach((id) => {
      const index = s.placedItemsList.findIndex((item) => item.id === id);
      if (index !== -1) {
        const item = s.placedItemsList[index];
        removeItemCollider(item);
        window.MatchanuVfx.createDisappearBurst(item.pos.x, item.pos.y, item.pos.z);
        s.conjurerMasterGroup.remove(item.group);
        disposeHierarchy(item.group);
        s.placedItemsList.splice(index, 1);
      }
    });
    s.selectedItemIds.clear();
    window.updatePlacedItemsBadge();
    window.renderPlacedItemsModal();
    if (typeof showCharFloatingBubble === 'function') {
      showCharFloatingBubble(`🗑️ Deleted ${count} selected ${count === 1 ? 'model' : 'models'}!`);
    }
  };

  window.clearAllPlacedItems = function () {
    const s = getState();
    window.deselectAllModels();
    if (s.placedItemsList.length === 0) return;
    const count = s.placedItemsList.length;
    s.placedItemsList.forEach((item) => {
      removeItemCollider(item);
      window.MatchanuVfx.createDisappearBurst(item.pos.x, item.pos.y, item.pos.z);
      s.conjurerMasterGroup.remove(item.group);
      disposeHierarchy(item.group);
    });
    s.placedItemsList.length = 0;
    s.selectedItemIds.clear();
    window.updatePlacedItemsBadge();
    window.renderPlacedItemsModal();
    if (typeof showCharFloatingBubble === 'function') {
      showCharFloatingBubble(`🧹 Cleared all ${count} ${count === 1 ? 'model' : 'models'} from the sand!`);
    }
  };

  // =============================================================================
  // FLOATING 3D TRANSFORM TOOLBAR (Move, Rotate, Scale, Bin)
  // =============================================================================
  function ensureSelectionRing() {
    const s = getState();
    if (!s.persistentSelectionRing) {
      const geo = new THREE.RingGeometry(1.15, 1.32, 48);
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffd700,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95
      });
      s.persistentSelectionRing = new THREE.Mesh(geo, mat);
      s.persistentSelectionRing.rotation.x = -Math.PI / 2;
      s.persistentSelectionRing.position.y = 0.03;
    }
    return s.persistentSelectionRing;
  }

  let lastToolbarX = -9999;
  let lastToolbarY = -9999;
  let cachedToolbarEl = null;

  function updateTransformToolbarPosition() {
    const s = getState();
    if (!cachedToolbarEl) cachedToolbarEl = document.getElementById('model-transform-toolbar');
    const toolbar = cachedToolbarEl;
    if (!toolbar || !s.activeTransformItem || !s.activeTransformItem.group) return;
    if (typeof camera === 'undefined' || !camera) return;

    const worldPos = s.activeTransformItem.group.position.clone();
    worldPos.y += 1.9 * (s.activeTransformItem.group.scale.y || 1);
    worldPos.project(camera);

    const rect = (typeof renderer !== 'undefined' && renderer && renderer.domElement)
      ? renderer.domElement.getBoundingClientRect()
      : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };

    let screenX = Math.round(rect.left + (worldPos.x * 0.5 + 0.5) * rect.width - (toolbar.offsetWidth || 260) / 2);
    let screenY = Math.round(rect.top + (-worldPos.y * 0.5 + 0.5) * rect.height - (toolbar.offsetHeight || 110));

    const maxW = window.innerWidth - (toolbar.offsetWidth || 270) - 16;
    const maxH = window.innerHeight - (toolbar.offsetHeight || 120) - 16;
    screenX = Math.max(16, Math.min(maxW, screenX));
    screenY = Math.max(80, Math.min(maxH, screenY));

    if (Math.abs(screenX - lastToolbarX) >= 1 || Math.abs(screenY - lastToolbarY) >= 1) {
      lastToolbarX = screenX;
      lastToolbarY = screenY;
      toolbar.style.left = `${screenX}px`;
      toolbar.style.top = `${screenY}px`;
    }
  }

  function getSingleSelectedPlacedItem() {
    const s = getState();
    if (!s || !Array.isArray(s.placedItemsList)) return null;
    const count = s.selectedItemIds ? s.selectedItemIds.size : 0;
    if (count > 1) return null;
    if (count === 1) {
      const onlyId = s.selectedItemIds.values().next().value;
      return s.placedItemsList.find((item) => item.id === onlyId) || null;
    }
    return (s.activeTransformItem && s.placedItemsList.includes(s.activeTransformItem))
      ? s.activeTransformItem
      : null;
  }

  window.getSingleSelectedMatchanuItem = getSingleSelectedPlacedItem;

  window.updateMatchanuExportButtonState = function () {
    const btn = document.getElementById('matchanu-btn-export');
    if (!btn) return;
    const s = getState();
    const selectedCount = s && s.selectedItemIds ? s.selectedItemIds.size : 0;
    const singleItem = getSingleSelectedPlacedItem();
    const hasPackage = singleItem && (singleItem.type !== 'idol' || singleItem.exportBlob);
    const canExport = Boolean(hasPackage) && selectedCount <= 1;

    btn.disabled = !canExport;
    btn.classList.toggle('is-disabled', !canExport);
    if (canExport) {
      btn.title = `Export "${singleItem.name}" as .py3s`;
    } else if (selectedCount > 1) {
      btn.title = `${selectedCount} items selected — select only 1 item to Export .py3s`;
    } else if (singleItem) {
      btn.title = 'A .py3s package is unavailable for this model';
    } else {
      btn.title = 'Select 1 object on the sand (or in 3D Bag) to Export .py3s';
    }
  };

  function selectModelForTransform(item) {
    const s = getState();
    s.activeTransformItem = item;
    const ring = ensureSelectionRing();
    if (item && item.group) {
      item.group.add(ring);
      ring.visible = true;
    }

    const toolbar = document.getElementById('model-transform-toolbar');
    const labelEl = document.getElementById('transform-target-label');
    if (labelEl && item) {
      const countTxt = s.selectedItemIds.size > 1 ? ` (+${s.selectedItemIds.size - 1} more)` : '';
      labelEl.innerText = `${item.icon} ${item.name}${countTxt}`;
    }
    if (toolbar) {
      toolbar.style.display = 'flex';
      updateTransformToolbarPosition();
    }
    window.setTransformMode(s.activeTransformMode);
    window.updateMatchanuExportButtonState();
  }

  window.deselectAllModels = function () {
    const s = getState();
    window.setTransformMode(null);
    s.activeTransformItem = null;
    if (s.selectedItemIds) s.selectedItemIds.clear();
    if (s.persistentSelectionRing && s.persistentSelectionRing.parent) {
      s.persistentSelectionRing.parent.remove(s.persistentSelectionRing);
    }
    const toolbar = document.getElementById('model-transform-toolbar');
    if (toolbar) toolbar.style.display = 'none';
    if (typeof window.returnCameraToCharacterFollow === 'function') {
      window.returnCameraToCharacterFollow();
    }
    window.updateMatchanuExportButtonState();
  };

  window.setTransformMode = function (mode) {
    const s = getState();
    s.activeTransformMode = (s.activeTransformMode === mode && mode !== null) ? null : mode;
    if (!s.activeTransformItem) s.activeTransformMode = null;

    const btnMove = document.getElementById('btn-tf-move');
    const btnRotate = document.getElementById('btn-tf-rotate');
    const btnScale = document.getElementById('btn-tf-scale');
    const subCtrl = document.getElementById('transform-sub-control');
    const subLabel = document.getElementById('tf-sub-label');
    const subSlider = document.getElementById('tf-sub-slider');
    const hintText = document.getElementById('transform-hint-text');

    if (btnMove) btnMove.classList.toggle('active', s.activeTransformMode === 'move');
    if (btnRotate) btnRotate.classList.toggle('active', s.activeTransformMode === 'rotate');
    if (btnScale) btnScale.classList.toggle('active', s.activeTransformMode === 'scale');

    if (s.activeTransformMode === 'move') {
      if (subCtrl) subCtrl.style.display = 'none';
      if (hintText) {
        hintText.style.display = 'block';
        hintText.innerText = '✥ Hover over the sand and left-click to reposition';
      }
      if (typeof controls !== 'undefined' && controls) controls.enabled = false;
    } else if (s.activeTransformMode === 'rotate' && s.activeTransformItem) {
      if (subCtrl) subCtrl.style.display = 'flex';
      const deg = Math.round(((s.activeTransformItem.group.rotation.y * 180 / Math.PI) % 360 + 360) % 360);
      if (subLabel) subLabel.innerText = `Rotate: ${deg}°`;
      if (subSlider) {
        subSlider.min = '0';
        subSlider.max = '360';
        subSlider.step = '1';
        subSlider.value = String(deg);
      }
      if (hintText) {
        hintText.style.display = 'block';
        hintText.innerText = '↻ Adjust slider or drag left/right on the scene to rotate';
      }
    } else if (s.activeTransformMode === 'scale' && s.activeTransformItem) {
      if (subCtrl) subCtrl.style.display = 'flex';
      const sc = Number((s.activeTransformItem.group.scale.x || 1).toFixed(2));
      if (subLabel) subLabel.innerText = `Scale: ${sc.toFixed(2)}x`;
      if (subSlider) {
        subSlider.min = '0.3';
        subSlider.max = '3.0';
        subSlider.step = '0.05';
        subSlider.value = String(sc);
      }
      if (hintText) {
        hintText.style.display = 'block';
        hintText.innerText = '⤢ Adjust slider or drag up/down on the scene to resize';
      }
    } else {
      if (subCtrl) subCtrl.style.display = 'none';
      if (hintText) hintText.style.display = 'none';
      if (typeof controls !== 'undefined' && controls) controls.enabled = true;
    }
  };

  window.onTransformSliderInput = function (val) {
    const s = getState();
    if (!s.activeTransformItem || !s.activeTransformItem.group) return;
    const num = parseFloat(val);
    const subLabel = document.getElementById('tf-sub-label');

    if (s.activeTransformMode === 'rotate') {
      s.activeTransformItem.group.rotation.y = (num * Math.PI) / 180;
      if (subLabel) subLabel.innerText = `Rotate: ${Math.round(num)}°`;
    } else if (s.activeTransformMode === 'scale') {
      s.activeTransformItem.group.scale.set(num, num, num);
      if (subLabel) subLabel.innerText = `Scale: ${num.toFixed(2)}x`;
    }
  };

  window.deleteActiveSelectedModel = function () {
    const s = getState();
    if (s.selectedItemIds.size > 1) {
      window.deleteSelectedPlacedItems();
      window.deselectAllModels();
    } else if (s.activeTransformItem) {
      const targetId = s.activeTransformItem.id;
      window.deselectAllModels();
      window.deletePlacedItem(targetId);
    }
  };

  // =============================================================================
  // PLACED MODELS BAG MODAL & DRAGGABLE WINDOW MANAGER
  // =============================================================================
  window.togglePlacedItemsModal = function (forceState = null) {
    const modal = document.getElementById('placed-items-modal');
    if (!modal) return;
    if (!window.is3DActive && forceState !== false) {
      modal.style.display = 'none';
      return;
    }
    const isVisible = modal.style.display !== 'none';
    const nextState = forceState !== null ? forceState : !isVisible;
    modal.style.display = nextState ? 'flex' : 'none';
    if (nextState) {
      window.renderPlacedItemsModal();
    } else {
      window.deselectAllModels();
    }
  };

  window.openPlacedItemsModal = function () {
    window.togglePlacedItemsModal(true);
  };

  window.renderPlacedItemsModal = function () {
    const s = getState();
    const listEl = document.getElementById('modal-items-list');
    const deleteBtn = document.getElementById('modal-delete-selected-btn');
    const selectedCountEl = document.getElementById('modal-selected-count');
    const selectAllCb = document.getElementById('modal-select-all-cb');

    if (!listEl) return;

    if (selectedCountEl) selectedCountEl.innerText = s.selectedItemIds.size;
    if (deleteBtn) deleteBtn.disabled = s.selectedItemIds.size === 0;
    if (selectAllCb) {
      selectAllCb.checked = s.placedItemsList.length > 0 && s.selectedItemIds.size === s.placedItemsList.length;
      selectAllCb.indeterminate = s.selectedItemIds.size > 0 && s.selectedItemIds.size < s.placedItemsList.length;
    }
    window.updateMatchanuExportButtonState();

    if (s.placedItemsList.length === 0) {
      listEl.innerHTML = `
        <div class="modal-empty-state">
          <div class="modal-empty-icon">🌱</div>
          <div>No models placed on the sand yet</div>
          <div style="font-size:10.5px; color:#64748b; margin-top:4px;">Select a preset above or press E to start placing models</div>
        </div>
      `;
      return;
    }

    let html = '';
    s.placedItemsList.forEach((item) => {
      const isSelected = s.selectedItemIds.has(item.id);
      const presetCfg = (window.MatchanuPresets && typeof window.MatchanuPresets.resolveConfig === 'function')
        ? window.MatchanuPresets.resolveConfig(item.type)
        : null;
      const thumbUrl = item.thumbnailUrl || (presetCfg && presetCfg.thumbnailUrl) || null;
      const thumbMarkup = thumbUrl
        ? `<img class="placed-item-thumb" src="${thumbUrl}" alt="${item.name}" />`
        : `<span class="placed-item-icon">${item.icon}</span>`;

      html += `
        <div class="placed-item-card ${isSelected ? 'selected' : ''}" id="card-${item.id}" onclick="handlePlacedItemClick('${item.id}', event, false)" title="Click to locate & focus camera on this 3D model">
          <input type="checkbox" class="item-checkbox" ${isSelected ? 'checked' : ''} onclick="event.stopPropagation(); handlePlacedItemClick('${item.id}', event, true)">
          ${thumbMarkup}
          <div class="placed-item-info">
            <div class="placed-item-name">${item.name}</div>
            <div class="placed-item-meta">
              <span class="meta-coord">📍 X: ${item.pos.x.toFixed(1)}, Z: ${item.pos.z.toFixed(1)}</span>
              <span class="meta-time">🕒 ${item.timestamp}</span>
            </div>
          </div>
          <div class="placed-item-actions">
            <button class="item-delete-btn" onclick="event.stopPropagation(); deletePlacedItem('${item.id}')" title="Delete this model">🗑️</button>
          </div>
        </div>
      `;
    });
    listEl.innerHTML = html;
  };

  window.handlePlacedItemClick = function (id, event, isCheckboxOnly = false) {
    const s = getState();
    const idx = s.placedItemsList.findIndex((item) => item.id === id);
    if (idx === -1) return;
    const targetItem = s.placedItemsList[idx];

    if (event && event.shiftKey && s.lastSelectedIndex !== -1) {
      const start = Math.min(s.lastSelectedIndex, idx);
      const end = Math.max(s.lastSelectedIndex, idx);
      for (let i = start; i <= end; i++) {
        s.selectedItemIds.add(s.placedItemsList[i].id);
      }
    } else if (isCheckboxOnly) {
      if (s.selectedItemIds.has(id)) {
        s.selectedItemIds.delete(id);
      } else {
        s.selectedItemIds.add(id);
      }
      s.lastSelectedIndex = idx;
    } else {
      // Clicking the item card selects it, highlights it with a 3D beacon, and focuses the camera on it
      s.selectedItemIds.clear();
      s.selectedItemIds.add(id);
      s.lastSelectedIndex = idx;

      selectModelForTransform(targetItem);
      if (window.MatchanuVfx && typeof window.MatchanuVfx.highlightItemIn3D === 'function') {
        window.MatchanuVfx.highlightItemIn3D(targetItem);
      }
      if (targetItem.group && typeof window.focusCameraOnPosition === 'function') {
        const gp = targetItem.group.position;
        window.focusCameraOnPosition(gp.x, gp.y, gp.z);
      }
      if (typeof showCharFloatingBubble === 'function') {
        showCharFloatingBubble(`📍 ${targetItem.name} (X: ${targetItem.pos.x.toFixed(1)}, Z: ${targetItem.pos.z.toFixed(1)})`);
      }
    }
    window.renderPlacedItemsModal();
  };

  window.toggleItemSelection = function (id, isChecked) {
    const s = getState();
    if (isChecked) {
      s.selectedItemIds.add(id);
    } else {
      s.selectedItemIds.delete(id);
    }
    const idx = s.placedItemsList.findIndex((item) => item.id === id);
    if (idx !== -1) s.lastSelectedIndex = idx;
    window.renderPlacedItemsModal();
  };

  window.toggleSelectAllPlacedItems = function (checked) {
    const s = getState();
    if (checked) {
      s.placedItemsList.forEach((item) => s.selectedItemIds.add(item.id));
    } else {
      s.selectedItemIds.clear();
    }
    window.renderPlacedItemsModal();
  };

  window.updatePlacedItemsBadge = function () {
    const s = getState();
    const badge = document.getElementById('placed-models-badge');
    if (badge) {
      badge.innerText = `${s.placedItemsList.length} ${s.placedItemsList.length === 1 ? 'item' : 'items'}`;
    }
  };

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

  let topBagZIndex = 105;
  window.setupDraggableGameWindow = function (modalId) {
    const modal = document.getElementById(modalId);
    if (!modal || modal.dataset.dragInit === '1') return;
    const win = modal.querySelector('.modal-glass-container');
    const header = modal.querySelector('.modal-header');
    if (!win || !header) return;
    modal.dataset.dragInit = '1';

    let dragging = false;
    let startX = 0, startY = 0, startLeft = 0, startTop = 0;

    const bringToFront = () => {
      topBagZIndex += 1;
      modal.style.zIndex = String(topBagZIndex);
    };

    win.addEventListener('pointerdown', bringToFront);

    header.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest('button')) return;
      bringToFront();

      const rect = win.getBoundingClientRect();
      win.style.left = rect.left + 'px';
      win.style.top = rect.top + 'px';
      win.style.transform = 'none';
      win.classList.add('is-positioned', 'is-dragging');

      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      startLeft = rect.left;
      startTop = rect.top;
      e.preventDefault();
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      const maxLeft = Math.max(8, window.innerWidth - win.offsetWidth - 8);
      const maxTop = Math.max(8, window.innerHeight - win.offsetHeight - 8);
      const nextLeft = Math.min(maxLeft, Math.max(8, startLeft + dx));
      const nextTop = Math.min(maxTop, Math.max(72, startTop + dy));
      win.style.left = nextLeft + 'px';
      win.style.top = nextTop + 'px';
    });

    const stopDrag = () => {
      if (!dragging) return;
      dragging = false;
      win.classList.remove('is-dragging');
    };
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);
  };

  window.setupDraggableGameWindow('placed-items-modal');
  window.setupDraggableGameWindow('image-bag-modal');

  window.MatchanuTransformUI = {
    updateTransformToolbarPosition,
    selectModelForTransform,
    isTargetOverUI: isTargetOverMatchanuUI
  };

  window.updateMatchanuExportButtonState();
})();
