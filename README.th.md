# 🐚 PyGrassReal SangThong (ไพกราสเรียล สังข์ทอง)
### On-Device Hybrid Spatial AI for 3D Generation & Instant Web Hydration
> **Built with Chrome On-Device Gemini Nano, Firebase AI Logic & Three.js (`#BuildHybridAI 2026`)**

🌐 **ลิงก์ใช้งานจริง (Firebase Hosting):** https://pygrassreal-sangthong.web.app

---

## 🌟 คอนเซปต์หลัก: "เงาะถอดรูป" สู่สถาปัตยกรรม Hybrid AI 3D ยุคใหม่

โครงการ **PyGrassReal SangThong** นำมหากาพย์วรรณคดีไทยคลาสสิกอันทรงคุณค่า **"สังข์ทอง" (The Golden Conch)** มาเป็นแก่นแนวคิดทางเทคโนโลยี (Architectural Metaphor):

```
       [ ภายนอก: รูปเงาะ ]                                   [ ภายใน: พระสังข์รูปทอง ]
  Dehydrated Seed (< 10 MB)            ═══════════════►       Photorealistic 3DGS (60 FPS)
 • On-Device Gemini Nano on Chrome                            • 1:1 Watertight Solid Mesh
 • Zero-Bandwidth Latent Extraction                           • Instant Web Hydration (< 15ms)
 • Works 100% Offline in Browser                              • Creality/Bambu 3D Print Ready
```

1. **รูปเงาะ (Chao Ngo / Outer Disguise) $\to$ Dehydrated Seed (< 10 MB):**  
   ขนาดกะทัดรัด บีบอัดระดับ DNA ส่งผ่านเครือข่ายความเร็วต่ำได้ทันที ประมวลผลโดยตรงในเครื่องผู้ใช้
2. **เงาะถอดรูป (Golden Transformation) $\to$ Instant Web Hydration:**  
   เมื่อโหลดเข้าสู่ Web Viewer สลัดเปลือกนอกออก แล้วสังเคราะห์ขยายร่างเป็นโมเดล **3D Gaussian Splatting สีทองอร่าม** พร้อม Solid Watertight Mesh ในเวลาเพียง 15 มิลลิวินาที
3. **มนต์จินดามณี (Jindamani Mantra) $\to$ Chrome Built-in Gemini Nano API:**  
   คำสั่ง Prompt ภาษาธรรมชาติของผู้ใช้ ทำหน้าที่ดั่งคาถาเรียกทรัพย์ สกัดพารามิเตอร์ 3 มิติจาก Local Device โดยไม่ต้องพึ่ง Server

---

## 🏗️ สถาปัตยกรรมระบบไฮบริด (Hybrid Architecture: Client ⇄ Cloud)

```
┌────────────────────────────────────────────────────────────────────────┐
│                        CLIENT / ON-DEVICE (Chrome)                     │
│  1. User Prompt ("สร้างศาลาไทยรูปทรงพาราเมตริกชุบทอง")                 │
│  2. Gemini Nano (Chrome Prompt API): สกัดโครงสร้างเรขาคณิต 3D ออฟไลน์  │
│  3. Encode เป็น Dehydrated Seed Format (.py3s Seed < 10 MB)            │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ Upload Seed (< 10 MB)
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│           CLOUD (Firebase AI Logic + App Check + Slot E 3D)            │
│  4. Firebase AI Logic (PREFER_ON_DEVICE + App Check) ส่ง Cloud Gemini  │
│  5. Cloudflare Worker + R2 + fal.ai Idol ปั้น 3D จากภาพ 2D (Slot E)    │
│     (หากไม่มี Key ระบบสลับเป็น Pixel-3DGS 3D Relief ในเครื่องทันที)    │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ Fast Stream / GLB / .py3s Payload
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        CLIENT / INSTANT HYDRATION                      │
│  7. WebGL / WebGPU Viewport ขยายข้อมูลใน RAM (Zero GPU Server Cost)    │
│  8. แสดงผล 3DGS สีทองอร่าม 60–120 FPS + สั่ง Print 3D เข้าเครื่องจริง  │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 🎯 จุดเด่นสำหรับคณะกรรมการ Google & Firebase

1. **Real Hybrid Architecture (`Firebase AI Logic SDK` + `App Check`):** ใช้ **Firebase AI Logic** (`InferenceMode.PREFER_ON_DEVICE` + `GoogleAIBackend`) ร่วมกับ **Firebase App Check** สลับการทำงานอัตโนมัติระหว่าง:
   - **Local Edge (On-Device Gemini Nano):** ประมวลผลคำสั่งและสนทนาบนเครื่อง Chrome โดยตรงพร้อมแสดง Badge สถานะ `⚡ On-Device` บนหน้าจอ
   - **Cloud Fallback (Firebase AI Logic + Slot E):** สลับขึ้น Cloud Gemini (`gemini-3.8-flash` / `gemini-3.5-flash-lite`) ผ่าน Firebase AI Logic SDK พร้อม App Check และเชื่อมต่อ Cloudflare Workers / R2 + `fal.ai` Idol สำหรับปั้นโมเดล 3D จากภาพ 2D พร้อมแสดง Badge `☁️ Cloud` ชัดเจน
2. **แก้ปัญหาแบนด์วิดท์โลก 3D:** จากเดิมโมเดล 3D คุณภาพสูงต้องโหลด 30–80 MB ย่อเหลือ **Dehydrated Seed ไม่เกิน 10 MB**
3. **อัตลักษณ์ทางวัฒนธรรมระดับสากล (Cultural Heritage + High-Tech):** การผสมผสานเสน่ห์ของวรรณคดีไทยเข้ากับเทคโนโลยีล้ำสมัยที่สุดของ Google

---

## 📊 ตารางเปรียบเทียบ: ทำไม `.py3s` จึงเหนือกว่าฟอร์แมตเดิม

| คุณสมบัติ (Capability) | **`.py3s` (SangThong)** | `.ply` | `.splat` | `.spz` | `.glb` | `.3mf` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **3D Gaussian Splatting (60 FPS)** | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Watertight Solid Mesh (พร้อมพิมพ์ 3D)** | ✅ | ❌ | ❌ | ❌ | ⚠️ *(ไม่เสมอไป)* | ✅ |
| **Physics & Collision Mesh ในตัว** | ✅ | ❌ | ❌ | ❌ | ⚠️ *(ต้องสร้างเพิ่ม)* | ❌ |
| **AI Parametric Seed (< 10 MB)** | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **บีบอัด & สตรีมบนเว็บ (Zero-Copy)** | ✅ *(Brotli/Zstd)* | ❌ *(30–100+ MB)* | ⚠️ *(10–30 MB)* | ✅ *(3–10 MB)* | ⚠️ | ❌ |
| **One-File Dual Pipeline (Render + Print)** | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **มาตรฐานสากล (IANA Media Type)** | ✅ **`model/vnd.pygrassreal.py3s`** | ❌ | ❌ | ⏳ *(อยู่ระหว่างดำเนินการ)* | `model/gltf-binary` | `model/3mf` |

> **สรุป:** `.ply`, `.splat`, `.spz` แสดงผล Splat ได้แต่ **สั่งพิมพ์ 3D ไม่ได้** ส่วน `.glb` และ `.3mf` เป็น Mesh แต่ **ไม่มี Radiance Cloud และ Parametric AI Seed** — ขณะที่ **`.py3s`** รวมทั้ง *Dehydrated AI Seed + 3DGS + Watertight Collision/Print Mesh* ไว้ในคอนเทนเนอร์เดียว

---

## 🎮 คู่มือการเล่น & การใช้งาน 3D Studio (How to Play & Help Guide)

### 1. ลำดับการเล่น 3 ช่วง (3-Stage Experience)
1. **Stage 1 & Stage 2 (Interactive Story Scroll):** เลื่อนเมาส์ (Scroll Down) เพื่อชมเรื่องราวเจ้าเงาะในถ้ำจินดามณี จนถึงฉากเงาะถอดรูปกลางเกาะแก้ว (หรือกดปุ่มด้านบนเพื่อข้ามไปยังแต่ละ Stage ได้ทันที)
2. **Stage 3 (`Preview 3D` Studio):** เข้าสู่โลกเกาะแก้ว 3 มิติแบบ Real-time เดินสำรวจกระท่อมเงาะป่า ถ้ำหินผา กองไฟ เรือนแพไม้ไผ่ ฝูงสัตว์ป่า และทดลองเสก/ปั้นโมเดล 3 มิติด้วย AI

### 2. การควบคุมตัวละคร & กล้อง (Controls)
| ปุ่ม / คีย์ลัด | หน้าที่การทำงาน |
| :--- | :--- |
| **`W` `A` `S` `D` / ลูกศร** | เดินสำรวจรอบเกาะ (เปิดกระเป๋า 3D หรือคลังภาพค้างไว้ก็เดินต่อได้) |
| **`Shift` (ค้าง)** | วิ่งเร็ว (Sprint) |
| **`Space`** | กระโดด / กดซ้ำกลางอากาศเพื่อ Double Jump |
| **`Shift + Space`** | ตีลังกากลับหน้า (Forward Flip) |
| **`V`** | ท่าดีใจ (Victory) / ยืนนิ่ง 8 วินาทีตัวละครจะเต้นอัตโนมัติ |
| **`C`** | สลับมุมกล้อง Follow Camera ⇄ 360° Free Orbit (ลากเมาส์หมุน / Scroll ซูม) |
| **`H` / ปุ่ม `🐚 CONCH HOME`** | วาร์ปกลับแท่นบูชาหอยสังข์ทองคำกลางเกาะพร้อมเอฟเฟกต์ดอกไม้ |

### 3. เสกโมเดล 3D, แปลงภาพ 2D→3D (Slot E) และคุยกับนกขุนทอง AI
- **เสกโมเดลพรีเซ็ต (`E`):** เลือกโมเดลด้านขวา (`Conch`, `Matchanu`, `Lotus`, `Crystal`) แล้วกด **`E`** (หรือคลิกปุ่มทอง `Summon on Sand`) จากนั้นคลิกซ้ายบนพื้นทรายเพื่อวาง (กด `Esc` เพื่อยกเลิก)
- **ปรับแต่งโมเดลที่วางแล้ว:** คลิกซ้ายที่โมเดลบนพื้นทรายเพื่อเปิดแถบเครื่องมือ **Move (`✥`) / Rotate (`↻`) / Scale (`⤢`) / Delete (`🗑️` หรือปุ่ม `Delete`)**
- **เลือกหลายชิ้น & กระเป๋า 3D (`B`):** กด **`Shift + Click`** บนโมเดล หรือกด **`B`** เพื่อเปิดหน้าต่าง **🎒 3D Bag** จัดการ/ลบหลายชิ้นพร้อมกัน
- **สลับโหมด & ส่งออก (`T`):** กด **`T`** เพื่อสลับ **`.py3s (3DGS)` ⇄ `.py3s (Solid)`**, กด `View Collision` ดูโครงสร้าง, และกด **`.py3s`** เพื่อดาวน์โหลดไฟล์คอนเทนเนอร์พร้อมพิมพ์ 3D
- **คุยกับนกขุนทอง AI ➔ เจนภาพ 2D ➔ ปั้น 3D (Slot E):**
  1. พิมพ์ในแชทนกขุนทองมุมซ้ายล่าง เช่น `generate image golden conch` หรือกดชิป **`[8] 🎨 Generate 2D Art`**
  2. ลากการ์ดภาพที่ได้ไปวางบนปุ่มสีทอง **`Summon on Sand (Press E)`** หรือวางลงบนหาดทราย 3D โดยตรง (หรือเปิด **`🖼️ Images Vault`** เพื่อดู/ถ่าย Snapshot 3D แล้วกด `⚡ 3D (E)`)
  3. ระบบจะปั้นภาพเป็นโมเดล `.py3s` 3D ผ่าน Unified Studio Worker (หากออฟไลน์จะสังเคราะห์ **Pixel-3DGS 3D Relief** ในเครื่องให้อัตโนมัติทันที)

### 4. ระบบ Hybrid AI และการตั้งค่า Studio Key
- **ระบบแชทนกขุนทอง AI พร้อมใช้งานทันที** ผ่าน Chrome On-Device Gemini Nano + Firebase AI Logic (ป้องกันด้วย App Check)
- **ทดลองโหมด Local** โดยเว้นช่อง Studio Key ว่างไว้ เพื่อสร้างภาพคอนเซปต์ 2D และปั้นภาพนูน Pixel-3DGS ในเครื่องได้โดยไม่ต้องมีบัญชี คีย์ หรือเครดิต fal.ai

#### การตั้งค่า fal.ai สำหรับโหมด Cloud (เลือกใช้ได้)

1. เข้าสู่ระบบ fal.ai แล้วไปที่ [หน้า API Keys](https://fal.ai/dashboard/keys) กด **Create Key** ตั้งชื่อ เลือกสิทธิ์ **API** แล้วคัดลอกคีย์
2. ใน SangThong เปิด **Preview 3D** กด **🔑 Key** มุมขวาบนของแผง Studio วางคีย์ fal.ai แล้วกด **Save & Apply** หรือลากไฟล์ `sangthong-api.txt` ลงในหน้าต่างตั้งค่าคีย์ เบราว์เซอร์จะเก็บคีย์ไว้ในเครื่องและใช้สำหรับสร้างภาพ 2D และปั้นโมเดล `.py3s` ผ่าน Slot E บน Cloud

**ค่าใช้จ่ายบน Cloud** เมื่อใช้คีย์ของตัวเอง fal.ai จะหักค่าใช้งานจากเครดิตแบบเติมเงินในบัญชีของคุณ หากเครดิตไม่พอ ให้เติมเครดิตในบัญชี fal.ai ของคุณเอง [รายละเอียดการคิดค่าบริการของ fal.ai](https://fal.ai/docs/documentation/model-apis/pricing)

---

## 📂 โครงสร้างโฟลเดอร์โปรเจกต์ (Project Structure)

```
pygrassreal-sangthong/
├── README.md                      # แผนภาพรวมและสรุปโครงการ
├── firebase.json                  # การตั้งค่า Firebase Hosting
├── index.html                     # หน้า Web App สำหรับเดโมกรรมการ
├── css/                           # สไตล์การจัดแสดงผลและ UI Theme สีทองสังข์ทอง
├── js/                            # โมดูล Three.js, Gemini Nano, Matchanu 2.0 และ Myna AI
├── scripts/                       # สคริปต์ประมวลผลและตรวจสอบ Asset
└── assets/                        # ไฟล์ตัวอย่าง .py3s, โมเดล 3D และเฟรมแอนิเมชัน
```

---

## 👥 ทีมผู้พัฒนา (Development Team)
* **ทีม:** PyGrassReal Ai
* **สังกัด:** PyGrassReal Ecosystem
* **สถานะสมาชิกโครงการ:** Official Member, **NVIDIA Inception Program**
* **มาตรฐานไฟล์สากล (IANA):** ขึ้นทะเบียน IANA Media Type **`model/vnd.pygrassreal.py3s`** สำหรับฟอร์แมต `.py3s`
* **ประสบการณ์:** ผู้ส่งผลงานแก้ไขโจทย์สำเร็จ (**`GALACTIC PROBLEM SOLVER`**) ในเวที NASA International Space Apps Challenge 2026
