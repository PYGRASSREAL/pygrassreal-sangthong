# PyGrassReal SangThong (ไพกราสเรียล สังข์ทอง)

[อ่านภาษาไทย](README.th.md)

SangThong is an interactive retelling of the Thai folktale *The Golden Conch*. Explore the story, enter a real-time 3D island, and ask the Golden Myna for help. The companion uses Firebase AI Logic to try Gemini Nano on the device first and fall back to cloud Gemini when the local model is unavailable. Built for **#BuildHybridAI 2026**.

## Run the demo

From the root of a clean checkout, serve the static site with Python 3.

```sh
python -m http.server 8088 --bind 127.0.0.1
```

Open [localhost:8088](http://127.0.0.1:8088/) in Chrome. An internet connection is needed for the initial load of external libraries and for cloud features.

1. Scroll through the two story chapters or select a chapter from the top navigation.
2. Choose **Preview 3D** and open the Golden Myna chat.
3. Type a new question, such as **How do I summon and place the Golden Conch?** Check the source badge attached to the reply.

## Verify Firebase hybrid inference

The chat calls the [Firebase hybrid module](js/firebase-hybrid-ai.js), which initializes Firebase AI Logic with App Check and makes a `generateContent()` request in `PREFER_ON_DEVICE` mode. The badge on a Firebase reply uses the SDK's `response.inferenceSource`.

- **On-device.** Use a supported desktop Chrome installation with Gemini Nano ready. Send the question and look for **On-Device (Gemini Nano via Firebase AI Logic)**.
- **Cloud fallback.** In a browser where Gemini Nano is unavailable, send the same question with Firebase configured and an internet connection. Look for the **Cloud** badge that names Firebase AI Logic.

If you are running your own copy, enable Firebase AI Logic and configure App Check for your Firebase web app. In the Studio's **API** panel, enter your web app configuration under **Firebase Config JSON** and choose **Save & Apply**. The current local setup uses App Check debug mode on localhost. Register your browser's debug token in your own Firebase project and keep it private. For a hosted demo, configure reCAPTCHA Enterprise App Check for the demo domain. See the [Firebase hybrid web setup guide](https://firebase.google.com/docs/ai-logic/hybrid/web/get-started).

When the Firebase path is unavailable, the app can try Chrome's Prompt API directly. A badge that says **On-Device (Chrome Gemini Nano)** indicates that direct path. The scene and preset interactions can be explored without configuring the chat.

## Explore the 3D studio

- **Explore the island.** Use **WASD** or the arrow keys to move, **Shift** to sprint, **Space** to jump, **C** to change camera mode, and **H** to return to the conch shrine.
- **Place a preset.** Choose **Conch**, **Matchanu**, **Lotus**, or **Crystal**. Press **E** or choose **Summon on Sand**, then click the ground. Select a placed object to move, rotate, scale, or delete it. Press **B** to open the 3D Bag.
- **Inspect and export.** Use **T** to switch between splat and solid views where available. The studio also offers a collision view and `.py3s` export for supported objects.
- **Try Slot E.** Drag a concept image from chat or the Images Vault onto the scene. Slot E can use the configured fal.ai Idol service or create a browser-based 3D relief as a fallback. This feature has its own pipeline alongside the Firebase-powered chat.

The studio draws on *Ngo Thot Rup* (เงาะถอดรูป), the moment when Prince Sang sheds his disguise. The story informs the reveal from compact 3D assets to an interactive scene.

## Repository

- [index.html](index.html) starts the story and studio.
- [js/firebase-hybrid-ai.js](js/firebase-hybrid-ai.js) and [js/myna-chat-engine.js](js/myna-chat-engine.js) implement the hybrid chat.
- [js/README.md](js/README.md) documents script load order and module contracts.
- [assets/](assets/) contains the scene models and story frames.
- [firebase.json](firebase.json) configures Firebase Hosting.

Developed by **Prachaya Buapad** for the PyGrassReal ecosystem. Licensed under the [Apache License 2.0](LICENSE).
