# StickMotion Studio — Role-Based Stickman Script-to-MP4 Studio

Built on the **Epic Automate** architecture (`Firebase Hosting` + `Cloud Firestore` + `Kaggle T4 GPU` + `Hugging Face Datasets` + `GitHub`) combined with programmatic **Remotion SVG Stickman Engines**.

## Features
- **Admin-Only User Creation**: Public sign-ups are disabled. Admins create/disable Standard User accounts, assign allowed stickman styles, max duration caps, AI model rights, and daily quotas.
- **Topic or Script Input**: Paste a 1-line topic (auto-expands into multi-beat story shots) or a full narration script.
- **Selectable Stickman Animation Styles**:
  1. Dusk-Lit "What If" Stickman (`what-if`)
  2. Dark Parable Chalk-Line (`dark-parable`)
  3. Whiteboard Sketch Stickman (`whiteboard-sketch`)
  4. Cartoon 3D Bean-Head Stickman (`cartoon-3d`)
- **Selectable Aspect Ratio**: `9:16` (`1080x1920`), `16:9` (`1920x1080`), `1:1` (`1080x1080`).
- **Duration Dropdown + Slider + Min/Sec Bar**: Pick a preset (`15s`–`3m`), slide, or type exact minutes & seconds.
- **Model Selection with Pure Code Fallback**: Choose NVIDIA NIM / Gemini / OpenAI / Claude + ElevenLabs, or revert cleanly to **Pure Code Mode** + free **Edge-TTS** + procedural WAV SFX with zero API keys.
- **Live Browser Preview + Admin TSX Code Studio**: Instant `@remotion/player` preview before rendering, plus Admin-only TSX code editor and override.
- **Real-Time Render Progress & Cancel**: Live Firestore progress streaming, instant cancellation watchdog, Hugging Face Datasets MP4 hosting, and embedded HTML5 video playback.

## Quick Local Render Test (No Cloud Needed)
```bash
python worker/local_dispatcher.py --once-json path/to/job.json
```

## Watch Firestore Queue Locally
```bash
python worker/local_dispatcher.py --mode local
```
