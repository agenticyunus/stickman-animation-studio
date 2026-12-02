# Epic Automate Project Handoff — Stickman Animation Studio

> **Note for Subsequent Agents**: This document tracks the real-time operational status, architectural bindings, credential status (names only, never secret values), and incremental modifications for StickMotion Studio in `CLIP EDITOR`. Update this document after every major change.

---

## 1. Project Identity & Architecture
- **Project Name**: StickMotion Studio (`stickman-animation-studio`)
- **Date Created**: 2026-12-02
- **Last Modified**: 2026-12-02 14:17
- **Modus Operandi**: `epic-automate` + Remotion Stickman Engines
  - **Frontend & Auth**: Isolated Firebase Project `stickmotion-13c1e` (Firebase Hosting + Email/Password Auth, Admin-only user creation)
  - **Real-Time State & RBAC**: Cloud Firestore (`/users`, `/automations`, `/settings`, `/adminVault`)
  - **Compute Server**: Kaggle T4 GPU (`NvidiaTeslaT4`) + local companion worker (`worker/local_dispatcher.py`)
  - **Asset Storage**: Hugging Face Datasets (`AgenticYunus/stickman-studio-assets`) with embedded HTML5 web player
  - **Version Control**: GitHub Repository (`https://github.com/agenticyunus/stickman-animation-studio`)
  - **Animation Engines**: Dusk-Lit What-If (`what-if`), Dark Parable Chalk (`dark-parable`), Whiteboard Sketch (`whiteboard-sketch`), Cartoon 3D Bean-Head (`cartoon-3d`)

---

## 2. Infrastructure Endpoints & Identifiers
| Service | Resource | Identifier / URL | Status |
|---|---|---|---|
| **Firebase Hosting** | Web Frontend | `https://stickmotion-13c1e.web.app` | Live |
| **Cloud Firestore** | State Database | Project: `stickmotion-13c1e` (Rules & Indexes deployed) | Active |
| **Firebase Auth** | Email/Password | Console: `https://console.firebase.google.com/project/stickmotion-13c1e/authentication` | Pending Spark "Get Started" |
| **Kaggle Kernel** | Compute Worker | `agenticyunus/stickman-studio-worker` (`machine_shape: NvidiaTeslaT4`) | Ready |
| **Hugging Face** | Storage Dataset | `https://huggingface.co/datasets/AgenticYunus/stickman-studio-assets` | Active |
| **GitHub** | Source Code | `https://github.com/agenticyunus/stickman-animation-studio` | Synced (`main`) |

---

## 3. Credentials & Secrets Checklist (Never Store Raw Values Here)
- [x] **GitHub PAT**: Configured in `.env` (`GITHUB_TOKEN`) — verified `@agenticyunus` (`repo`, `workflow`).
- [x] **Hugging Face Token**: Configured in `.env` (`HF_TOKEN`) & `~/.cache/huggingface/token` — verified `@AgenticYunus`.
- [x] **Kaggle API**: Configured in `.env`, `~/.kaggle/kaggle.json`, and `~/.kaggle/access_token` — verified `@agenticyunus`.
- [x] **Firebase CLI**: Logged in as `agenticyunus@gmail.com`; `stickmotion-13c1e` provisioned & deployed.
- [x] **Optional AI / Voice Keys**: `ELEVENLABS_API_KEY`, `ELEVENLABS_DARK_STORY_KEY`, `NVIDIA_API_KEY`, `KIE_API_KEY` configured in `.env`.

---

## 4. Work Completed & Modifications Log
- **2026-12-02**: Provisioned brand-new Firebase project `stickmotion-13c1e`, created Firestore `(default)` database, deployed `firestore.rules` & `firestore.indexes.json`, registered Web App (`StickMotion Web`), built production bundle (`web/dist`), and deployed live to `https://stickmotion-13c1e.web.app`.
- **2026-12-02**: Verified TypeScript checks (`WORKER_TSC:0`, `WEB_TSC:0`), compiler/fallback suite (`scripts/test_compiler.ts`), and local MP4 render (`EXPORT/what-if-rewind-smoke-smoke_whatif.mp4`).

---

## 5. Next Immediate Step
1. Enable free Spark-plan **Authentication -> Get Started -> Email/Password** in Firebase Console (`https://console.firebase.google.com/project/stickmotion-13c1e/authentication`).
2. Run `python scripts/seed_admin.py` to seed Admin & Standard User accounts, `/settings/public`, and `/adminVault/keys`.
3. Test live Admin & User login at `https://stickmotion-13c1e.web.app` and run an end-to-end render + Hugging Face upload.
