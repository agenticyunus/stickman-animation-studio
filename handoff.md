# Epic Automate Project Handoff — Stickman Animation Studio

> **Note for Subsequent Agents**: This document tracks the real-time operational status, architectural bindings, credential status (names only, never secret values), and incremental modifications for StickMotion Studio in `CLIP EDITOR`. Update this document after every major change.

---

## 1. Project Identity & Architecture
- **Project Name**: StickMotion Studio (`stickman-animation-studio`)
- **Date Created**: 2026-12-02
- **Last Modified**: 2026-12-02 13:03
- **Modus Operandi**: `epic-automate` + Remotion Stickman Engines
  - **Frontend & Auth**: Brand-new Firebase Project (Firebase Hosting + Email/Password Auth, Admin-only user creation)
  - **Real-Time State & RBAC**: Cloud Firestore (`/users`, `/automations`, `/settings`, `/adminVault`)
  - **Compute Server**: Kaggle T4 GPU (`NvidiaTeslaT4`) + local companion worker (`worker/local_dispatcher.py`)
  - **Asset Storage**: Hugging Face Datasets (`AgenticYunus/stickman-studio-assets`) with embedded HTML5 web player
  - **Version Control**: GitHub Repository (`https://github.com/agenticyunus/stickman-animation-studio`)
  - **Animation Engines**: Dusk-Lit What-If (`what-if`), Dark Parable Chalk (`dark-parable`), Whiteboard Sketch (`whiteboard-sketch`), Cartoon 3D Bean-Head (`cartoon-3d`)

---

## 2. Infrastructure Endpoints & Identifiers
| Service | Resource | Identifier / URL | Status |
|---|---|---|---|
| **Firebase Hosting** | Web Frontend | *Pending `firebase login` to provision brand-new project* | Pending Auth |
| **Cloud Firestore** | State Database | Rules & Indexes authored in `firestore.rules` & `firestore.indexes.json` | Ready |
| **Kaggle Kernel** | Compute Worker | `agenticyunus/stickman-studio-worker` (`machine_shape: NvidiaTeslaT4`) | Auth Ready |
| **Hugging Face** | Storage Dataset | `https://huggingface.co/datasets/AgenticYunus/stickman-studio-assets` | Active |
| **GitHub** | Source Code | `https://github.com/agenticyunus/stickman-animation-studio` | Synced (`main`) |

---

## 3. Credentials & Secrets Checklist (Never Store Raw Values Here)
- [x] **GitHub PAT**: Configured in `.env` (`GITHUB_TOKEN`) — verified `@agenticyunus` (`repo`, `workflow`), push tested cleanly.
- [x] **Hugging Face Token**: Configured in `.env` (`HF_TOKEN`) & `~/.cache/huggingface/token` — verified `@AgenticYunus`, dataset created.
- [x] **Kaggle API**: Configured in `.env`, `~/.kaggle/kaggle.json`, and `~/.kaggle/access_token` — verified `@agenticyunus`.
- [x] **Optional AI / Voice Keys**: `ELEVENLABS_API_KEY`, `ELEVENLABS_DARK_STORY_KEY`, `NVIDIA_API_KEY`, `KIE_API_KEY` configured in `.env`.
- [ ] **Firebase CLI Authentication**: Waiting for user `firebase login` Google OAuth session to run `scripts/bootstrap_firebase.py` + `scripts/seed_admin.py` + `firebase deploy`.

---

## 4. Work Completed & Modifications Log
- **2026-12-02**: Built shared Stickman Remotion engine & deterministic compiler (`shared/stickman/`) covering `what-if`, `dark-parable`, `whiteboard-sketch`, and `cartoon-3d` across `9:16`, `16:9`, and `1:1` aspect ratios and custom durations.
- **2026-12-02**: Built AI Model choreographer + automatic **Revert to Pure Code Engine** fallback (`shared/stickman/llm.ts`).
- **2026-12-02**: Built React + Vite + Tailwind + `@remotion/player` role-based Studio UI (`web/`), with Admin-only user creation, Admin TSX Code Editor, Admin Vault & Policies, and User workspace. Verified `tsc -b` and `vite build` pass.
- **2026-12-02**: Built Kaggle T4 GPU worker (`worker/kaggle_executor.py`, `worker/kernel-metadata.json` with `NvidiaTeslaT4`), shared Edge-TTS/ElevenLabs/SFX pipeline (`worker/pipeline_core.py`), local companion dispatcher (`worker/local_dispatcher.py`), and `.github/workflows/dispatch-kaggle.yml`.
- **2026-12-02**: Pushed clean source code to GitHub (`https://github.com/agenticyunus/stickman-animation-studio`).

---

## 5. Next Immediate Step
1. Complete `firebase login` on this machine.
2. Run `python scripts/bootstrap_firebase.py` and `python scripts/seed_admin.py`.
3. Rebuild `web/` (`npm run build`) with generated `web/.env.local` and deploy `firebase deploy --only hosting,firestore`.
4. Commit `.firebaserc` & updated `handoff.md` to GitHub and configure GitHub Actions secrets if cloud Kaggle dispatch via GitHub is desired.
