// =============================================================================
// PYGRASSREAL SANGTHONG - LOCAL 2D IMAGE VAULT (IndexedDB + Gallery Modal)
// Stores generated, imported, and 3D snapshot images locally on the user's browser.
// Depends on globals from ai-companion.js: escapeHtmlForMyna, bindIdolImageDragHandlers,
// downloadImageFileToDevice, showCharFloatingBubble
// =============================================================================
(function setupLocalImageBag() {
  const DB_NAME = 'SangThongLocalImageBag';
  const STORE_NAME = 'images';
  const LS_FALLBACK_KEY = 'sangthong_local_image_bag_v1';

  function openImageBagDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
    });
  }

  /**
   * Executes a single IndexedDB objectStore transaction and resolves on completion.
   * @param {'readonly'|'readwrite'} mode
   * @param {(store: IDBObjectStore) => IDBRequest|void} action
   */
  async function withBagStore(mode, action) {
    const db = await openImageBagDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, mode);
      const store = tx.objectStore(STORE_NAME);
      const req = action(store);
      if (mode === 'readonly' && req) {
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      } else {
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      }
    });
  }

  async function readAllBagItems() {
    try {
      const res = await withBagStore('readonly', (store) => store.getAll());
      const items = Array.isArray(res) ? res : [];
      items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      return items;
    } catch (_) {
      try {
        const raw = localStorage.getItem(LS_FALLBACK_KEY);
        const items = raw ? JSON.parse(raw) : [];
        return Array.isArray(items) ? items : [];
      } catch (e) {
        return [];
      }
    }
  }

  async function writeBagItem(item) {
    try {
      await withBagStore('readwrite', (store) => store.put(item));
    } catch (_) {
      try {
        const items = await readAllBagItems();
        items.unshift(item);
        localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(items.slice(0, 12)));
      } catch (e) {}
    }
  }

  async function removeBagItemById(id) {
    try {
      await withBagStore('readwrite', (store) => store.delete(id));
    } catch (_) {
      try {
        const items = (await readAllBagItems()).filter((x) => x.id !== id);
        localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(items));
      } catch (e) {}
    }
  }

  async function wipeBagStore() {
    try {
      await withBagStore('readwrite', (store) => store.clear());
    } catch (_) {}
    try {
      localStorage.removeItem(LS_FALLBACK_KEY);
    } catch (_) {}
  }

  async function refreshImageBagBadge() {
    const items = await readAllBagItems();
    const badge = document.getElementById('image-bag-badge');
    if (badge) badge.textContent = `${items.length} ${items.length === 1 ? 'img' : 'imgs'}`;
    return items;
  }

  window.saveGeneratedImageToLocalBag = async function (imageUrl, prompt, sourceLabel) {
    if (!imageUrl) return;
    const item = {
      id: 'img_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
      url: imageUrl,
      prompt: String(prompt || 'Concept 2D'),
      source: String(sourceLabel || 'Nano Banana'),
      createdAt: Date.now(),
      timeLabel: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    };
    await writeBagItem(item);
    await refreshImageBagBadge();
    const modal = document.getElementById('image-bag-modal');
    if (modal && modal.style.display !== 'none') {
      await window.renderImageBagModal();
    }
  };

  window.renderImageBagModal = async function () {
    const grid = document.getElementById('image-bag-grid');
    if (!grid) return;
    const items = await refreshImageBagBadge();
    grid.innerHTML = '';

    if (items.length === 0) {
      grid.innerHTML = `
        <div class="modal-empty-state" style="grid-column: 1 / -1;">
          <div class="modal-empty-icon">🖼️</div>
          <div>No saved images in local vault yet</div>
          <div class="modal-empty-sub">Type <strong>"generate image ..."</strong> in Myna chat—images save here automatically!</div>
        </div>
      `;
      return;
    }

    items.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'image-bag-card';
      card.draggable = true;
      card.title = 'Drag onto Slot (E) or the 3D beach to sculpt 3D';

      card.innerHTML = `
        <img class="image-bag-thumb" crossorigin="anonymous" src="${item.url}" alt="${escapeHtmlForMyna(item.prompt)}" draggable="true" />
        <div class="image-bag-meta" title="${escapeHtmlForMyna(item.prompt)}">${escapeHtmlForMyna(item.prompt)}</div>
        <div class="image-bag-sub">${escapeHtmlForMyna(item.source)} • ${escapeHtmlForMyna(item.timeLabel || '')}</div>
        <div class="image-bag-actions">
          <button type="button" class="image-bag-btn summon" title="Place on sand &amp; configure .py3s">⚡<span class="bag-btn-txt"> Conjure 3D</span></button>
          <button type="button" class="image-bag-btn" title="Save image as .png">💾<span class="bag-btn-txt"> Save</span></button>
          <button type="button" class="image-bag-btn danger" title="Delete image">🗑️</button>
        </div>
      `;

      const thumbImg = card.querySelector('img');
      if (thumbImg) {
        thumbImg.style.cursor = 'zoom-in';
        thumbImg.addEventListener('click', () => {
          if (typeof window.openConceptImagePreview === 'function') {
            window.openConceptImagePreview(item.url, item.prompt, item.source || 'Saved Concept Art');
          }
        });
      }
      bindIdolImageDragHandlers(card, thumbImg, item.url, item.prompt);

      const btns = card.querySelectorAll('.image-bag-btn');
      if (btns[0]) {
        btns[0].addEventListener('click', () => {
          if (typeof window.sendGeneratedImageToSlotE === 'function') {
            window.sendGeneratedImageToSlotE(item.url, item.prompt);
          }
        });
      }
      if (btns[1]) {
        btns[1].addEventListener('click', () => {
          window.downloadImageFileToDevice(item.url, item.prompt);
        });
      }
      if (btns[2]) {
        btns[2].addEventListener('click', async () => {
          await removeBagItemById(item.id);
          await window.renderImageBagModal();
        });
      }

      grid.appendChild(card);
    });
  };

  window.toggleImageBagModal = function (forceState = null) {
    const modal = document.getElementById('image-bag-modal');
    if (!modal) return;
    if (!window.is3DActive && forceState !== false) {
      modal.style.display = 'none';
      return;
    }
    const isVisible = modal.style.display !== 'none';
    const nextState = forceState !== null ? forceState : !isVisible;
    modal.style.display = nextState ? 'flex' : 'none';
    if (nextState) {
      window.renderImageBagModal();
    }
  };

  window.clearLocalImageBag = async function () {
    await wipeBagStore();
    await window.renderImageBagModal();
    if (typeof showCharFloatingBubble === 'function') {
      showCharFloatingBubble('🧹 Cleared local image vault');
    }
  };

  function importFilesToImageBag(fileList) {
    if (!fileList || fileList.length === 0) return;
    Array.from(fileList).forEach((file) => {
      if (!file.type || !file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = async () => {
        if (typeof reader.result === 'string') {
          await window.saveGeneratedImageToLocalBag(reader.result, file.name.replace(/\.[^.]+$/, ''), 'Imported File');
        }
      };
      reader.readAsDataURL(file);
    });
  }

  window.onImageBagFilesSelected = function (e) {
    if (e && e.target && e.target.files) {
      importFilesToImageBag(e.target.files);
      e.target.value = '';
    }
  };

  window.onImageBagDropFiles = function (e) {
    if (e && e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      e.preventDefault();
      e.stopPropagation();
      importFilesToImageBag(e.dataTransfer.files);
    }
  };

  window.capture3DStageToImageBag = async function () {
    if (typeof renderer === 'undefined' || !renderer || typeof scene === 'undefined' || typeof camera === 'undefined') {
      if (typeof showCharFloatingBubble === 'function') {
        showCharFloatingBubble('⚠️ Enter Preview 3D view before taking a snapshot');
      }
      return;
    }
    try {
      renderer.render(scene, camera);
      const dataUrl = renderer.domElement.toDataURL('image/png');
      const snapName = '3D_Studio_Snapshot';
      await window.saveGeneratedImageToLocalBag(dataUrl, snapName, '3D View Snapshot');
      if (typeof showCharFloatingBubble === 'function') {
        showCharFloatingBubble('📸 Saved 3D scene snapshot to local vault!');
      }
    } catch (err) {
      console.warn('[Snapshot 3D] Failed:', err);
    }
  };

  const BAG_SIZE_LS_KEY = 'sangthong_img_bag_size';
  window.onImageBagSizeChange = function (pxVal) {
    const size = Math.max(72, Math.min(200, Number(pxVal) || 160));
    const grid = document.getElementById('image-bag-grid');
    const slider = document.getElementById('image-bag-size-slider');
    const valEl = document.getElementById('image-bag-size-val');
    if (grid) {
      grid.style.setProperty('--bag-tile-size', size + 'px');
      grid.classList.toggle('compact', size < 128);
    }
    if (slider && Number(slider.value) !== size) slider.value = String(size);
    if (valEl) valEl.textContent = `${size}px`;
    try {
      localStorage.setItem(BAG_SIZE_LS_KEY, String(size));
    } catch (_) {}
  };

  const savedBagSize = localStorage.getItem(BAG_SIZE_LS_KEY);
  if (savedBagSize) window.onImageBagSizeChange(savedBagSize);

  refreshImageBagBadge();
})();
