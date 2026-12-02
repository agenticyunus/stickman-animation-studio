# Epic Automate Project Handoff — Stickman Animation Studio

> **Note for Subsequent Agents**: This document tracks the real-time operational status, architectural bindings, credential status (names only, never secret values), and incremental modifications for the Stickman Script/Topic-to-MP4 Studio in `CLIP EDITOR`. Update this document after every major change.

---

## 1. Project Identity & Architecture
- **Project Name**: Stickman Animation Studio (`stickman-animation-studio`)
- **Date Created**: 2026-12-02
- **Last Modified**: 2026-12-02 12:30
- **Modus Operandi**: `epic-automate` + Remotion Stickman Engines
  - **Frontend & Auth**: Dedicated New Firebase Project (Firebase Hosting + Email/Password Auth, Admin-only user creation)
  - **Real-Time State & RBAC**: Cloud Firestore (`/users`, `/automations`, `/settings`, `/adminVault`)
  - **Compute Server**: Kaggle T4 GPU (`NvidiaTeslaT4`) via Kernel Push + local companion bridge
  - **Asset Storage**: Hugging Face Datasets (`AgenticYunus/stickman-studio-assets`) with embedded HTML5 web player
  - **Version Control**: GitHub Repository (`agenticyunus/stickman-animation-studio`)
  - **Animation Engines**: Dusk-Lit What-If Stickman (`what-if-animation`), Dark Parable Chalk-Line (`dark-parable-animation`), Whiteboard Sketch (`one-shot-video-maker`), Cartoon 3D Bean-Head (`cartoon-3d-short`)

---

## 2. Infrastructure Endpoints & Identifiers
| Service | Resource | Identifier / URL | Status |
|---|---|---|---|
| **Firebase Hosting** | Web Frontend | *Pending `firebase login` + new project provisioning* | Pending |
| **Cloud Firestore** | State Database | Collections: `/users`, `/automations`, `/settings`, `/adminVault` | Pending |
| **Kaggle Kernel** | Compute Worker | `agenticyunus/stickman-studio-worker` (`NvidiaTeslaT4`) | Pending |
| **Hugging Face** | Storage Dataset | `https://huggingface.co/datasets/AgenticYunus/stickman-studio-assets` | Provisioning |
| **GitHub** | Source Code | `https://github.com/agenticyunus/stickman-animation-studio` | Provisioning |

---

## 3. Credentials & Secrets Checklist (Never Store Raw Values Here)
- [x] **GitHub PAT**: Configured in `.env` (`GITHUB_TOKEN`) — verified `@agenticyunus` (`repo`, `workflow` scopes).
- [x] **Hugging Face Token**: Configured in `.env` (`HF_TOKEN`) & `~/.cache/huggingface/token` — verified `@AgenticYunus`.
- [x] **Kaggle API**: Configured in `.env` & `~/.kaggle/kaggle.json` — verified `@agenticyunus`.
- [x] **Optional AI / Voice Keys**: `ELEVENLABS_API_KEY`, `ELEVENLABS_DARK_STORY_KEY`, `NVIDIA_API_KEY`, `KIE_API_KEY` configured in `.env`.
- [ ] **Firebase CLI Authentication**: Waiting for `firebase login` Google OAuth session to create brand-new Firebase project.

---

## 4. Work Completed & Modifications Log
- **2026-12-02**: Audited credentials & local toolchain (`Node v26.13.0`, `Python 3.12.10`, `FFmpeg 8.1.1`).
- **2026-12-02**: Researched Kaggle T4 API metadata spec (`"machine_shape": "NvidiaTeslaT4"` + `"enable_gpu": true`).
- **2026-12-02**: Created `.gitignore`, `.env.example`, `firebase.json`, `firestore.rules`, `firestore.indexes.json`, and workspace directory structure.

---

## 5. Instructions for Next Agent
1. **Never reuse an old Firebase project** — ensure a dedicated new project is active in `.firebaserc`.
2. **Never commit `.env`, `kaggle.json`, or raw API tokens**.
3. **Update `handoff.md`** whenever infrastructure URLs, deployments, or schemas change.
