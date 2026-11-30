# 🐚 PyGrassReal SangThong: Hybrid Spatial AI Studio

[![Google & Firebase](https://img.shields.io/badge/Google_%26_Firebase-%23BuildHybridAI_2026-0284c7?style=for-the-badge&logo=firebase&logoColor=FFCA28)](https://pygrassreal-sangthong.web.app)
[![Official Website](https://img.shields.io/badge/Official_Website-pygrassreal.ai-0284c7?style=for-the-badge&logo=googlechrome&logoColor=white)](https://pygrassreal.ai)  
[![NVIDIA Inception](https://img.shields.io/badge/NVIDIA_Inception-Program_Member-76B900?style=for-the-badge&logo=nvidia&logoColor=white)](https://www.nvidia.com/en-us/startups/)
[![IANA MIME](https://img.shields.io/badge/IANA_MIME-model%2Fvnd.pygrassreal.py3s-0284c7?style=for-the-badge)](https://www.iana.org/assignments/media-types/model/vnd.pygrassreal.py3s)  
[![.py3s Format](https://img.shields.io/badge/.py3s_Format-Specification_%26_SDK-7c3aed?style=for-the-badge&logo=github&logoColor=white)](https://github.com/PYGRASSREAL/pygrassreal-py3s-format)
[![License](https://img.shields.io/badge/License-Apache_2.0-22c55e?style=for-the-badge)](./LICENSE)

> **Built for Google & Firebase `#BuildHybridAI 2026`**  
> *On-Device Gemini Nano + Firebase AI Logic (App Check) + Real-Time 3DGS & `.py3s` Spatial Studio*  
> Team: PyGrassReal Ai (Bangkok, Thailand)  
> 🎮 **Play Live Studio:** https://pygrassreal-sangthong.web.app  
> 🌐 **Official Website:** https://pygrassreal.ai  
> 📦 **`.py3s` Format Spec & SDK:** https://github.com/PYGRASSREAL/pygrassreal-py3s-format

### Demo Video

https://github.com/user-attachments/assets/56aaf9e4-3fa2-48cd-86d8-8469558fcff7

---

## 🌟 Core Concept: From Prince Sang's Golden Transformation to a Modern Hybrid AI 3D Architecture

**PyGrassReal SangThong** takes the classic Thai literary epic **SangThong (The Golden Conch)** as the architectural metaphor for its technology.

```
       [ Outside: Chao Ngo's Disguise ]                      [ Inside: Prince Sang's Golden Form ]
  Dehydrated Seed (< 10 MB)            ═══════════════►       Photorealistic 3DGS (60 FPS)
 • On-Device Gemini Nano on Chrome                            • 1:1 Watertight Solid Mesh
 • Zero-Bandwidth Latent Extraction                           • Instant Web Hydration (< 15ms)
 • Works 100% Offline in Browser                              • Creality/Bambu 3D Print Ready
```

1. **Chao Ngo (Outer Disguise) $\to$ Dehydrated Seed (< 10 MB):**
   The compact seed uses DNA-level compression for instant transfer over low-bandwidth networks and is processed directly on the user's device.
2. **Golden Transformation $\to$ Instant Web Hydration:**
   Once loaded in the Web Viewer, the seed sheds its outer shell and expands into a **brilliant gold 3D Gaussian Splatting model** with a watertight solid mesh in just 15 milliseconds.
3. **Jindamani Mantra $\to$ Chrome Built-in Gemini Nano API:**
   The user's natural-language prompt acts like a spell that summons treasure, extracting 3D parameters on the local device without relying on a server.

---

## 🏗️ Hybrid Architecture (Client ⇄ Cloud)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         CLIENT / ON-DEVICE (Chrome)                         │
│  1. User Prompt ("Create a gold-plated parametric Thai pavilion")            │
│  2. Gemini Nano (Chrome Prompt API) extracts 3D geometry offline             │
│  3. Encode in the Dehydrated Seed Format (.py3s Seed < 10 MB)                │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ Upload Seed (< 10 MB)
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│               CLOUD (Firebase AI Logic + App Check + Slot E 3D)             │
│  4. Firebase AI Logic (PREFER_ON_DEVICE + App Check) routes to cloud Gemini  │
│  5. Cloudflare Worker + R2 + fal.ai Idol sculpt 3D models from 2D (Slot E)   │
│     (Without a key, the app immediately creates a local Pixel-3DGS relief)  │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ Fast Stream / GLB / .py3s Payload
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          CLIENT / INSTANT HYDRATION                         │
│  7. WebGL / WebGPU Viewport expands data in RAM (Zero GPU Server Cost)      │
│  8. Render golden 3DGS at 60–120 FPS and send jobs to a physical 3D printer  │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🎯 Highlights for Google & Firebase Judges

1. **Real Hybrid Architecture (`Firebase AI Logic SDK` + `App Check`):** The app uses **Firebase AI Logic** (`InferenceMode.PREFER_ON_DEVICE` + `GoogleAIBackend`) with **Firebase App Check** to switch automatically between the two paths below.
   - **Local Edge (On-Device Gemini Nano):** Chrome processes prompts and conversations directly on the device and displays the `⚡ On-Device` status badge.
   - **Cloud Fallback (Firebase AI Logic + Slot E):** The app falls back to cloud Gemini (`gemini-3.8-flash` / `gemini-3.5-flash-lite`) through the Firebase AI Logic SDK protected by App Check. It connects to Cloudflare Workers / R2 and `fal.ai` Idol to sculpt 3D models from 2D images and displays the `☁️ Cloud` badge.
2. **Addressing 3D Bandwidth Constraints:** High-quality 3D models that previously required a 30–80 MB download are reduced to a **Dehydrated Seed of 10 MB or less**.
3. **Cultural Heritage + High-Tech:** The project brings the charm of Thai literature to an international audience through Google's latest technology.

---

## 📊 Format Comparison: How `.py3s` Surpasses Existing Formats

| Capability | **`.py3s` (SangThong)** | `.ply` | `.splat` | `.spz` | `.glb` | `.3mf` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **3D Gaussian Splatting (60 FPS)** | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Watertight Solid Mesh (3D Print Ready)** | ✅ | ❌ | ❌ | ❌ | ⚠️ *(Sometimes)* | ✅ |
| **Built-in Physics & Collision Mesh** | ✅ | ❌ | ❌ | ❌ | ⚠️ *(Requires additional work)* | ❌ |
| **AI Parametric Seed (< 10 MB)** | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Web Compression & Streaming (Zero-Copy)** | ✅ *(Brotli/Zstd)* | ❌ *(30–100+ MB)* | ⚠️ *(10–30 MB)* | ✅ *(3–10 MB)* | ⚠️ | ❌ |
| **One-File Dual Pipeline (Render + Print)** | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Global Standard (IANA Media Type)** | ✅ **`model/vnd.pygrassreal.py3s`** | ❌ | ❌ | ⏳ *(In Progress)* | `model/gltf-binary` | `model/3mf` |

> **Summary:** `.ply`, `.splat`, and `.spz` can display splats but **do not support direct 3D printing**. `.glb` and `.3mf` contain meshes but **lack a radiance cloud and parametric AI seed**. **`.py3s`** brings the *Dehydrated AI Seed, 3DGS, and Watertight Collision/Print Mesh* together in one container.

---

## 🎮 How to Play & Use the 3D Studio

### 1. 3-Stage Experience
1. **Stage 1 & Stage 2 (Interactive Story Scroll):** Scroll down to follow Chao Ngo from the Jindamani Cavern to his golden transformation on Crystal Island. Use the buttons at the top to jump directly to each stage.
2. **Stage 3 (`Preview 3D` Studio):** Enter the real-time 3D world of Crystal Island. Explore Chao Ngo's woodland hut, the rocky cave, the campfire, the bamboo raft house, and the wildlife. Try summoning and sculpting 3D models with AI.

### 2. Character & Camera Controls
| Button / Shortcut | Action |
| :--- | :--- |
| **`W` `A` `S` `D` / Arrow keys** | Walk around the island, including while the 3D Bag or Images Vault is open |
| **`Shift` (hold)** | Sprint |
| **`Space`** | Jump. Press again in midair to double jump |
| **`Shift + Space`** | Perform a forward flip |
| **`V`** | Strike a victory pose. The character dances automatically after standing still for 8 seconds |
| **`C`** | Switch between Follow Camera and 360° Free Orbit. Drag to rotate and scroll to zoom |
| **`H` / `🐚 CONCH HOME` button** | Warp back to the Golden Conch shrine at the center of the island with a flower effect |

### 3. Summon 3D Models, Convert Images from 2D to 3D (Slot E), and Chat with the Golden Myna AI
- **Summon a preset (`E`):** Choose a model on the right (`Conch`, `Matchanu`, `Lotus`, or `Crystal`). Press **`E`** or click the gold `Summon on Sand` button, then left-click the sand to place it. Press `Esc` to cancel.
- **Edit a placed model:** Left-click the model on the sand to open the **Move (`✥`) / Rotate (`↻`) / Scale (`⤢`) / Delete (`🗑️` or the `Delete` key)** tools.
- **Select multiple models & use the 3D Bag (`B`):** Use **`Shift + Click`** on models or press **`B`** to open the **🎒 3D Bag** and manage or delete multiple items at once.
- **Switch modes & export (`T`):** Press **`T`** to toggle between **`.py3s (3DGS)`** and **`.py3s (Solid)`**. Select `View Collision` to inspect the structure and click **`.py3s`** to download the 3D-print-ready container.
- **Chat with the Golden Myna AI ➔ Generate a 2D Image ➔ Sculpt it in 3D (Slot E):**
  1. In the Golden Myna chat at the bottom left, type a prompt such as `generate image golden conch` or click the **`[8] 🎨 Generate 2D Art`** chip.
  2. Drag the resulting image card onto the gold **`Summon on Sand (Press E)`** button or directly onto the 3D beach. You can also open **`🖼️ Images Vault`** to view or capture a 3D snapshot and click `⚡ 3D (E)`.
  3. The app sculpts the image into an interactive `.py3s` 3D model via the unified Studio Worker (with instant local **Pixel-3DGS 3D Relief** synthesis when offline).

### 4. Built-in Hybrid AI & Unified Studio Key
- **Myna Bird AI Chat works automatically** via Chrome On-Device Gemini Nano + Firebase AI Logic (protected by App Check).
- **Local demo.** Leave the Studio Key blank to try local 2D concept generation and Pixel-3DGS relief. You can try both without a fal.ai account, API key, or credits.

#### Optional cloud setup with fal.ai

1. Sign in to fal.ai, open the [API Keys dashboard](https://fal.ai/dashboard/keys), and choose **Create Key**. Give it a name, select the **API** permission preset, and copy the key.
2. In SangThong, open **Preview 3D**, click **🔑 Key** in the top-right Studio panel, then paste your fal.ai API key and click **Save & Apply**. You can also import `sangthong-api.txt` by dragging it into the key dialog. The browser stores the key locally and uses it for cloud 2D art and Slot E `.py3s` sculpting.

**Cloud billing.** When you use your own key, fal.ai deducts usage from your account’s prepaid credits. Add credits to your fal.ai account if your balance is too low. [fal.ai billing details](https://fal.ai/docs/documentation/model-apis/pricing)

---

## 📂 Project Structure

```
pygrassreal-sangthong/
├── README.md                      # Project overview and summary
├── README.th.md                   # Original Thai README
├── firebase.json                  # Firebase Hosting configuration
├── index.html                     # Web app entry point for the judges' demo
├── css/                           # Presentation styles and SangThong gold UI theme
├── js/                            # Three.js, Gemini Nano, Matchanu 2.0, and Myna AI modules
├── scripts/                       # Asset processing and inspection scripts
└── assets/                        # Sample .py3s files, 3D models, and animation frames
```

---

## 👥 Development Team
* **Team:** PyGrassReal Ai
* **Affiliation:** PyGrassReal Ecosystem
* **Program Membership:** Official Member, **NVIDIA Inception Program**
* **Global Standard (IANA):** Registered IANA Media Type **`model/vnd.pygrassreal.py3s`** for `.py3s`
* **Experience:** Successfully submitted a challenge solution (**`GALACTIC PROBLEM SOLVER`**) at the NASA International Space Apps Challenge 2026
