# Epic Automate Project Handoff — Stickman Animation Studio

> **Note for Subsequent Agents**: This document tracks the real-time operational status, architectural bindings, credential status (names only, never secret values), and incremental modifications for StickMotion Studio in `CLIP EDITOR`. Update this document after every major change.

---

## 1. Project Identity & Architecture
- **Project Name**: StickMotion Studio (`stickman-animation-studio`)
- **Date Created**: 2026-12-02
- **Last Modified**: 2026-12-02 14:28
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
| **Firebase Auth** | Email/Password | Admin (`admin@stickmotion.studio`) + User (`creator@stickmotion.studio`) seeded | Active |
| **Kaggle Kernel** | Compute Worker | `https://www.kaggle.com/code/agenticyunus/stickman-studio-worker` (`NvidiaTeslaT4`) | Pushed (v1) |
| **Hugging Face** | Storage Dataset | `https://huggingface.co/datasets/AgenticYunus/stickman-studio-assets` | Active |
| **GitHub** | Source Code | `https://github.com/agenticyunus/stickman-animation-studio` | Synced (`main`) |

---

## 3. Credentials & Secrets Checklist (Never Store Raw Values Here)
- [x] **GitHub PAT**: Configured in `.env` (`GITHUB_TOKEN`) — verified `@agenticyunus` (`repo`, `workflow`).
- [x] **Hugging Face Token**: Configured in `.env` (`HF_TOKEN`) & `~/.cache/huggingface/token` — verified `@AgenticYunus`.
- [x] **Kaggle API**: Configured in `.env`, `~/.kaggle/kaggle.json`, and `~/.kaggle/access_token` — verified `@agenticyunus`; kernel pushed.
- [x] **Firebase CLI**: Logged in as `agenticyunus@gmail.com`; `stickmotion-13c1e` provisioned, Auth enabled, Admin & User seeded.
- [x] **Optional AI / Voice Keys**: `ELEVENLABS_API_KEY`, `ELEVENLABS_DARK_STORY_KEY`, `NVIDIA_API_KEY`, `KIE_API_KEY` configured in `.env` and seeded in `/adminVault/keys`.

---

## 4. Work Completed & Modifications Log
- **2026-12-02**: Provisioned brand-new Firebase project `stickmotion-13c1e`, created Firestore `(default)` database, deployed `firestore.rules` & `firestore.indexes.json`, registered Web App (`StickMotion Web`), built production bundle (`web/dist`), and deployed live to `https://stickmotion-13c1e.web.app`.
- **2026-12-02**: Enabled Firebase Email/Password Auth, seeded Admin & Standard User profiles, `/settings/public`, and `/adminVault/keys`.
- **2026-12-02**: Verified Admin & User logins, RBAC security boundaries (`403` enforcement for unauthorized vault/user/quota/style requests), Remotion MP4 rendering, and Hugging Face dataset upload.
- **2026-12-02**: Pushed Kaggle T4 GPU worker kernel (`agenticyunus/stickman-studio-worker`, `machine_shape: NvidiaTeslaT4`).

---

## 5. Standard Operating Procedures for Subsequent Agents & Users
1. **Live Web Studio**: Open `https://stickmotion-13c1e.web.app` and sign in as Admin or a Standard User (credentials saved in gitignored `.env`).
2. **Local Render / Companion Dispatcher**: Run `python worker/local_dispatcher.py --mode local` from `CLIP EDITOR` to watch Firestore `/automations` and render queued MP4s directly into `EXPORT/` + upload to Hugging Face.
3. **Cloud Kaggle T4 Mode**: Add Kaggle User Secrets (`WORKER_EMAIL`, `WORKER_PASSWORD`, `HF_TOKEN`, and optional `ELEVENLABS_API_KEY`) to `stickman-studio-worker` on Kaggle, and add matching GitHub Secrets (`FIREBASE_PROJECT_ID`, `FIREBASE_WEB_API_KEY`, `WORKER_EMAIL`, `WORKER_PASSWORD`, `KAGGLE_USERNAME`, `KAGGLE_KEY`) to trigger via `.github/workflows/dispatch-kaggle.yml` or `python worker/local_dispatcher.py --mode kaggle`.
4. **Never commit `.env`, `web/.env.local`, or `kaggle.json`**. Always update `handoff.md` after changes.
