# 🏛️ Technical Architecture: PyGrassReal SangThong
### Dual-State Hybrid 3D Engine Powered by Chrome Gemini Nano & Firebase Cloud

---

## 1. System Overview

PyGrassReal SangThong is designed to bridge **On-Device Local AI** and **Cloud Infrastructure**, solving the biggest bottleneck of modern Spatial Computing: **massive 3D asset size (30–100 MB) and high inference costs**.

```
                       [ User Prompt: Thai Natural Language / Voice ]
                                             │
                                             ▼
                 ┌────────────────────────────────────────────────────────┐
                 │           CLIENT: CHROME BUILT-IN AI (GEMINI NANO)      │
                 │   • Runs 100% offline via `window.ai.languageModel`    │
                 │   • Parses spatial intent, scale, materials, stressors │
                 │   • Generates JSON DNA Spec in < 150 ms                │
                 └───────────────────────────┬────────────────────────────┘
                                             │
                                             ▼
                 ┌────────────────────────────────────────────────────────┐
                 │            .py3s DEHYDRATED SEED GENERATOR             │
                 │   • Encodes Header (128B) + Brotli/Zstd Spec           │
                 │   • Package Size: < 10 MB (Compact Binary Container)   │
                 └───────────────────────────┬────────────────────────────┘
                                             │ Hybrid Routing (PREFER_ON_DEVICE)
                                             ▼
                 ┌────────────────────────────────────────────────────────┐
                 │      CLOUD: FIREBASE AI LOGIC, APP CHECK & SLOT E      │
                 │   • Firebase AI Logic SDK routes Cloud Gemini fallback │
                 │   • Firebase App Check verifies client requests        │
                 │   • Cloudflare Worker + R2 + fal.ai Idol sculpts 3D    │
                 └───────────────────────────┬────────────────────────────┘
                                             │ Stream Return
                                             ▼
                 ┌────────────────────────────────────────────────────────┐
                 │             CLIENT: INSTANT WEB HYDRATION              │
                 │   • Zero-GPU-Server WebGL/WebGPU unpacks in memory     │
                 │   • Photorealistic 3DGS (60 FPS) + Watertight Collision│
                 │   • Export binary STL/3MF for direct 3D printing       │
                 └────────────────────────────────────────────────────────┘
```

---

## 2. On-Device Component: Chrome Built-in Prompt API (Gemini Nano)

### Interface Implementation:
```typescript
interface SpatialIntentSpec {
  entityType: 'thai_pavilion' | 'sacred_conch' | 'folklore_statue' | 'parametric_temple';
  goldFoilRatio: number; // 0.0 - 1.0 (Sang Thong Gold Shading)
  dimensions: [width: number, height: number, depth: number];
  fractureStressThreshold: number; // MPa
  windAerodynamicsProfile: 'soft' | 'rigid' | 'fluid';
}

async function extractSpatialSeedWithGeminiNano(userPrompt: string): Promise<SpatialIntentSpec> {
  // @ts-expect-error Chrome window.ai is an experimental web platform API
  const session = await window.ai.languageModel.create({
    systemPrompt: "You are the Jindamani Engine in PyGrassReal. Convert user prompts into compact JSON 3D parametric parameters."
  });
  
  const response = await session.prompt(userPrompt);
  return JSON.parse(response);
}
```

### Why Gemini Nano On-Device Matters:
1. **Zero Latency & Zero Cloud Token Cost:** Simple intent parsing and parameter extraction are handled entirely within the browser.
2. **Offline-Ready:** Works even on airplane mode or weak connections.
3. **Privacy First:** User's initial prompt stays on the device.

---

## 3. The `.py3s` Dehydrated Seed Container

The file format stores both the minimal representation (Seed) and hydrated payloads:

| Byte Offset | Field Name | Size | Purpose |
| :--- | :--- | :--- | :--- |
| `0x00 - 0x07` | Magic Number | 8 Bytes | ASCII `PY3S\x02\x00\x00\x00` |
| `0x08 - 0x0F` | Bit Flags | 8 Bytes | `FLAG_STATE_DEHYDRATED_SEED` (0x01) |
| `0x10 - 0x2F` | Section Offsets | 32 Bytes | Pointers to 3DGS, Mesh, Physics, Seed DNA |
| `0x30 - 0x7F` | Reserved / Hash | 80 Bytes | Integrity SHA-256 + Content ID |
| `0x80 ...` | Compressed DNA | < 10 MB | Serialized Parametric JSON / Payload (Brotli) |

---

## 4. Cloud Component: Firebase AI Logic, App Check & Slot E Pipeline

* **Firebase Hosting:** Hosts the Single Page Web App (`index.html` + Three.js + modular `js/`) with immutable asset caching.
* **Firebase AI Logic SDK + App Check (`js/firebase-hybrid-ai.js`):** Initializes `getAI(app, { backend: new GoogleAIBackend() })` with `InferenceMode.PREFER_ON_DEVICE` and App Check token verification, automatically falling back between Chrome On-Device Gemini Nano and Cloud Gemini 2.5 Flash.
* **Slot E Image-to-3D Bridge (`js/matchanu-slot-e-api.js`):** Uploads 2D concept art via Cloudflare Workers / R2 to `fal.ai` (`speridlabs/idol`), with instant local **Pixel-3DGS Relief** synthesis when offline or without an API key.

---

## 5. Web Hydration Engine (Client-Side Rendering)

Once the client receives the payload or triggers local synthesis:
1. **Memory Decompression:** Brotli/Zstandard streams directly into typed Float32Array arrays.
2. **Dual-Layer Render:**
   - Layer A: Photorealistic 3D Gaussian Splats with custom **Golden Sang Thong Spherical Harmonics** (SH Shader).
   - Layer B: 1:1 Watertight Collision Mesh for physics and 3D printing export.

---

## 6. Client Modular Application Architecture (Production Implementation)

The frontend has been structured into clean, decoupled modules under `pygrassreal-sangthong/js/` (see `js/README.md` for full load order & `window.*` contracts):

```
pygrassreal-sangthong/
├── index.html            # Main HTML Shell & 3-Stage Navigation
├── firebase.json         # Self-contained Hosting Config (Cache-Control 1-year immutable)
├── css/style.css         # Responsive styling, Canvas layers, HUD and Chat Box
└── js/
    ├── scene3d.js        # Three.js Core: Scene, Camera, WebGLRenderer, Lighting, Shadows, Collision Registry
    ├── environment.js    # Island Terrain (Gaussian elevation), Animated Water, Shoreline Foam, Clouds
    ├── nature-props.js   # Procedural Coconut Palms, Distant Mountains, Coastal Boulders, Beach Foliage
    ├── folklore-props.js # Ngaw Pa Bamboo Hut, Stone Cave Cavern, Animated Campfire
    ├── props-raft.js     # Traditional Thai Bamboo House-Raft, Boarding Pier & Bobbing Animation
    ├── wildlife.js       # Jindamani Forest Wildlife (Deers & Cows with Skeletal Animations & Obstacle Avoidance)
    ├── sky-critters.js   # Sky & Flora Critters (Butterflies & Flying Storks)
    ├── sacred-conch.js   # Sacred Golden Conch Pedestal & 3DGS Gold Particles Simulation
    ├── matchanu-*.js     # Matchanu 2.0 Spatial Conjurer (presets, vfx, conjurer, transform-bag-ui, slot-e-api)
    ├── character.js      # WASD Character Physics, Ground Clamping, Platform Climbing, Follow Camera
    ├── firebase-hybrid-ai.js # Firebase AI Logic (PREFER_ON_DEVICE) + App Check + Chrome Gemini Nano
    ├── concept-art-2d.js # Local 512x512 Canvas 2D concept art fallback
    ├── ai-companion.js   # 3D Golden Myna Companion, Flight State Machine & Floating Speech Bubbles
    ├── myna-chat-engine.js # Hybrid AI Chat HUD, Intent Router & Nano Banana 2D image generator
    ├── image-bag-db.js   # Local IndexedDB 2D Image Vault & 3D Snapshot Gallery Modal
    ├── timeline.js       # Continuous Scroll Engine (25 FPS WebP ANMF with 60 FPS Sub-frame Lerp)
    └── app.js            # Master orchestrator, Animation Loop & Window Resize handler
```

---

## 7. 3D Spatial Physics & AI Companion System

1. **Multi-Level Steppable Platform & Obstacle Collision:**
   - `registerWorldCollider(x, z, radius, id, options)` supports both non-traversable boundaries (cave walls, deep rocks) and steppable platforms (`isPlatform: true`, `stepHeight: 0.45m`).
   - Allows the player to walk, jump, and stand on the **Ngaw Pa Bamboo Hut Deck** and the **Boarding Pier / Floating House-Raft**.
2. **Autonomous AI Companion (Google Data Arts Team Parrot):**
   - Flying AI tracks player position smoothly with speed matching and smooth orientation (faces towards character).
   - Does not warp; follows behind player with natural wing flapping and conversational prompts.
3. **Firebase Cloud Hosting & Performance Headers:**
   - Configured in `pygrassreal-sangthong/firebase.json` with `"Cache-Control": "public, max-age=31536000, immutable"` for all `.glb`, `.webp`, and `.py3s` binary assets.
