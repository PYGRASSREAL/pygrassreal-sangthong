# PyGrassReal SangThong (ไพกราสเรียล สังข์ทอง)

[English README](README.md)

SangThong นำวรรณคดีไทยเรื่อง *สังข์ทอง* มาเล่าในรูปแบบอินเทอร์แอ็กทีฟ ผู้ชมเลื่อนอ่านเรื่องราว เข้าไปสำรวจเกาะ 3 มิติแบบเรียลไทม์ และถามนกขุนทองให้ช่วยแนะนำได้ แชทใช้ Firebase AI Logic เพื่อเลือก Gemini Nano บนเครื่องก่อน แล้วสลับไปใช้ Gemini บน Cloud เมื่อโมเดลบนเครื่องไม่พร้อม โครงการนี้สร้างสำหรับ **#BuildHybridAI 2026**

## เปิดเดโม

เปิดเทอร์มินัลที่รากโปรเจกต์หลัง clone แล้วใช้ Python 3 เปิดเว็บในเครื่อง

```sh
python -m http.server 8088 --bind 127.0.0.1
```

เปิด [localhost:8088](http://127.0.0.1:8088/) ใน Chrome การโหลดไลบรารีภายนอกครั้งแรกและการใช้ฟีเจอร์ Cloud ต้องเชื่อมต่ออินเทอร์เน็ต

1. เลื่อนชมเรื่องราวสองตอนหรือเลือกตอนจากเมนูด้านบน
2. กด **Preview 3D** แล้วเปิดแชทนกขุนทอง
3. พิมพ์คำถามใหม่ เช่น **How do I summon and place the Golden Conch?** แล้วดูป้ายแหล่งคำตอบที่แสดงบนข้อความ

## ทดสอบ Firebase Hybrid Inference

แชทเรียก [โมดูล Firebase Hybrid](js/firebase-hybrid-ai.js) ซึ่งตั้งค่า Firebase AI Logic ร่วมกับ App Check และส่งคำขอ `generateContent()` ในโหมด `PREFER_ON_DEVICE` ป้ายบนคำตอบจาก Firebase อ่านค่าจาก `response.inferenceSource` ของ SDK

- **On-device** ใช้ Chrome บนเดสก์ท็อปที่รองรับและมี Gemini Nano พร้อมใช้งาน ส่งคำถามแล้วดูป้าย **On-Device (Gemini Nano via Firebase AI Logic)**
- **Cloud fallback** ใช้เบราว์เซอร์ที่ไม่มี Gemini Nano พร้อมตั้งค่า Firebase และเชื่อมต่ออินเทอร์เน็ต ส่งคำถามเดิมแล้วดูป้าย **Cloud** ที่ระบุ Firebase AI Logic

ถ้ารันโปรเจกต์เอง ให้เปิด Firebase AI Logic และตั้งค่า App Check สำหรับเว็บแอป Firebase ของคุณ เปิดแผง **API** ใน Studio กรอกค่าเว็บแอปใน **Firebase Config JSON** แล้วกด **Save & Apply** การรันบน localhost ใช้ App Check แบบ debug ให้ลงทะเบียน debug token จากเบราว์เซอร์กับโปรเจกต์ Firebase ของคุณและเก็บ token ไว้เป็นส่วนตัว สำหรับเดโมออนไลน์ให้ตั้งค่า reCAPTCHA Enterprise App Check ให้ตรงกับโดเมนเดโม [คู่มือตั้งค่า Firebase Hybrid สำหรับเว็บ](https://firebase.google.com/docs/ai-logic/hybrid/web/get-started)

เมื่อใช้เส้นทาง Firebase ไม่ได้ แอปสามารถลองเรียก Chrome Prompt API โดยตรง ป้าย **On-Device (Chrome Gemini Nano)** ระบุว่าใช้เส้นทางนี้ ส่วนฉากและพรีเซ็ตเปิดเล่นได้โดยไม่ต้องตั้งค่าแชท

## สำรวจ 3D Studio

- **เดินสำรวจเกาะ** ใช้ **WASD** หรือปุ่มลูกศรเพื่อเดิน กด **Shift** เพื่อวิ่ง **Space** เพื่อกระโดด **C** เพื่อสลับกล้อง และ **H** เพื่อกลับแท่นหอยสังข์
- **วางพรีเซ็ต** เลือก **Conch**, **Matchanu**, **Lotus** หรือ **Crystal** กด **E** หรือ **Summon on Sand** แล้วคลิกพื้น เลือกโมเดลที่วางแล้วเพื่อเลื่อน หมุน ปรับขนาด หรือลบ กด **B** เพื่อเปิดกระเป๋า 3D
- **ตรวจดูและส่งออกโมเดล** กด **T** เพื่อสลับมุมมอง splat และ solid สำหรับโมเดลที่รองรับ Studio มีมุมมอง collision และปุ่มส่งออก `.py3s` สำหรับวัตถุที่รองรับด้วย
- **ลอง Slot E** ลากภาพจากแชทหรือ **Images Vault** มาวางในฉาก Slot E ใช้บริการ fal.ai Idol เมื่อมีการตั้งค่า หรือสร้างภาพนูนสามมิติในเบราว์เซอร์เป็นทางเลือก ฟีเจอร์นี้ทำงานควบคู่กับแชท Firebase

ฉากและการเปิดเผยโมเดลได้แรงบันดาลใจจากตอน **เงาะถอดรูป** ที่พระสังข์เผยรูปทอง แนวคิดนี้สะท้อนผ่านการนำไฟล์โมเดลขนาดกะทัดรัดมาเปิดเป็นฉากที่สำรวจได้

## โครงสร้างโปรเจกต์

- [index.html](index.html) เป็นหน้าเริ่มต้นของเรื่องและ Studio
- [js/firebase-hybrid-ai.js](js/firebase-hybrid-ai.js) และ [js/myna-chat-engine.js](js/myna-chat-engine.js) ดูแลแชทแบบไฮบริด
- [js/README.md](js/README.md) อธิบายลำดับโหลดสคริปต์และการเชื่อมต่อระหว่างโมดูล
- [assets/](assets/) เก็บโมเดลและเฟรมภาพประกอบเรื่อง
- [firebase.json](firebase.json) เก็บค่าตั้ง Firebase Hosting

พัฒนาโดย **Prachaya Buapad (คุณแพท)** ใน PyGrassReal Ecosystem ภายใต้ [Apache License 2.0](LICENSE)
