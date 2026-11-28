# PyGrassReal SangThong — `js/` Architecture & AI Context Map

This directory contains classic browser scripts loaded sequentially by `../index.html` (no bundler required). Almost every module is kept under **800 lines / 45 KB** so both developers and AI assistants can read any file in a single pass.

---

## 1. Script Load Order (Strict Dependency Layers)

```text
Layer 0 (Vendor)
  1. SkeletonUtils.js            -> THREE.SkeletonUtils (SkinnedMesh clone/retarget helper)

Layer 1 (Core WebGL Scene & World)
  2. scene3d.js                  -> scene, camera, renderer, clock, controls, worldColliders, registerWorldCollider()
  3. environment.js              -> skyDome, sunGroup, getTerrainHeight(), updateClouds(), updateLowPolyWater(), updateShorelineFoam()
  4. nature-props.js             -> coconut palms, mountains, karst pillars, grass, bushes, canopy trees, boulders
  5. folklore-props.js           -> Ngaw Pa hut, stone cave, campfire, triggerCampfireSparks(), updateCampfire()
  6. props-raft.js               -> createBambooHouseRaft(), updateBambooRaft()
  7. wildlife.js                 -> activeWildAnimals, initJindamaniWildlife(), updateWildlife()
  8. sky-critters.js             -> butterflies & flying storks, initSkyCritters(), updateSkyCritters()
  9. sacred-conch.js             -> center golden pedestal, toggleGoldenForm(), toggleWireframe()

Layer 2 (Matchanu 2.0 Spatial Conjurer)
 10. matchanu-presets.js         -> window.MatchanuPresets (Conch, Matchanu Statue, Lotus, Crystal builders)
 11. matchanu-vfx.js             -> window.MatchanuVfx (summoning circle, blossom vortex, disappear burst, stepSummonWarpAnimation)
 12. matchanu-conjurer.js        -> window.MatchanuState, __MatchanuConjurerBridge, cursor placement, raycast & summon loop
 13. matchanu-transform-bag-ui.js-> window.MatchanuTransformUI, Move/Rotate/Scale toolbar, Placed 3D Bag modal, draggable modals
 14. matchanu-slot-e-api.js      -> API Key/Help modals, .txt key parser, Slot E drag/drop, fal.ai Idol + GLB + Pixel-3DGS Relief

Layer 3 (Player & Hybrid AI Companion)
 15. character.js                -> window.charPos, charGroup, WASD/jump/campfire physics, updateCharacterPhysics()
 16. concept-art-2d.js           -> renderProceduralConceptArt2D() (512x512 local Canvas fallback)
 17. firebase-hybrid-ai.js       -> ES module: Firebase AI Logic (InferenceMode.PREFER_ON_DEVICE) + App Check + Chrome Nano
 18. ai-companion.js             -> 3D Myna Bird mesh/flight AI, playBirdChirp(), floating speech bubbles
 19. myna-chat-engine.js         -> chat log HUD, talkMynaBird() intent router, Hybrid AI + Nano Banana image gen
 20. image-bag-db.js             -> IndexedDB local 2D image vault, gallery modal, 3D snapshot capture & tile size slider

Layer 4 (App Lifecycle)
 21. timeline.js                 -> 2D continuous scroll narrative (Stage 1 & Stage 2), jumpToStage(), window.is3DActive
 22. app.js                      -> 2D <-> Preview 3D switcher, 3D loader controls, master requestAnimationFrame animate()
```

---

## 2. Key Global Contracts (`window.*`)

| Namespace / Symbol | Defined In | Consumed By |
| :--- | :--- | :--- |
| `scene`, `camera`, `renderer`, `controls`, `registerWorldCollider` | `scene3d.js` | World props, `character.js`, `matchanu-*`, `image-bag-db.js`, `app.js` |
| `window.MatchanuPresets` | `matchanu-presets.js` | `matchanu-conjurer.js`, `matchanu-slot-e-api.js` |
| `window.MatchanuVfx` | `matchanu-vfx.js` | `matchanu-conjurer.js`, `matchanu-transform-bag-ui.js` |
| `window.MatchanuState` | `matchanu-conjurer.js` | `matchanu-transform-bag-ui.js` |
| `window.__MatchanuConjurerBridge` | `matchanu-conjurer.js` | `matchanu-slot-e-api.js` (`registerSummonedMeshBundle`, `isPlacementMode`) |
| `window.MatchanuTransformUI` | `matchanu-transform-bag-ui.js` | `matchanu-conjurer.js` |
| `window.charPos`, `window.charGroup` | `character.js` | `matchanu-conjurer.js`, `ai-companion.js`, `wildlife.js` |
| `showCharFloatingBubble`, `showMynaFloatingBubble` | `ai-companion.js` | `character.js`, `myna-chat-engine.js`, `image-bag-db.js`, `matchanu-*` |
| `appendMynaMessage`, `bindIdolImageDragHandlers`, `escapeHtmlForMyna` | `myna-chat-engine.js` | `character.js`, `image-bag-db.js`, `matchanu-slot-e-api.js` |
| `window.is3DActive`, `window.show3DLoader`, `window.hide3DLoader` | `timeline.js` / `app.js` | `matchanu-*`, `image-bag-db.js` |
