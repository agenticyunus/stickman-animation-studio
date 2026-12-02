#!/usr/bin/env python3
"""
End-to-end verification of:
1. Admin vs Standard User Firebase Auth login & RBAC Firestore Rules enforcement
2. Live Firestore job creation, Remotion MP4 render, Hugging Face upload, and URL sync
"""

import json
import os
import sys
import time
from pathlib import Path
import requests

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "worker"))
from pipeline_core import FirestoreClient, execute_render_job


def load_env() -> dict:
    data = {}
    for line in (ROOT / ".env").read_text(encoding="utf-8").splitlines():
        if "=" in line and not line.strip().startswith("#"):
            k, v = line.split("=", 1)
            data[k.strip()] = v.strip()
    return data


def sign_in(api_key: str, email: str, password: str) -> tuple[str, str]:
    r = requests.post(
        f"https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key={api_key}",
        json={"email": email, "password": password, "returnSecureToken": True},
        timeout=15,
    )
    if r.status_code != 200:
        raise RuntimeError(f"Sign-in failed for {email}: {r.status_code} {r.text}")
    d = r.json()
    return d["localId"], d["idToken"]


def fs_get(project_id: str, token: str, path: str) -> requests.Response:
    url = f"https://firestore.googleapis.com/v1/projects/{project_id}/databases/(default)/documents/{path}"
    return requests.get(url, headers={"Authorization": f"Bearer {token}"}, timeout=15)


def fs_patch(project_id: str, token: str, path: str, payload: dict) -> requests.Response:
    url = f"https://firestore.googleapis.com/v1/projects/{project_id}/databases/(default)/documents/{path}"
    fields = {k: FirestoreClient.encode_value(v) for k, v in payload.items()}
    return requests.patch(
        url,
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
        json={"fields": fields},
        timeout=15,
    )


def main():
    env = load_env()
    pid = env["FIREBASE_PROJECT_ID"]
    api_key = env["FIREBASE_WEB_API_KEY"]

    # 1. Admin sign-in & vault access
    admin_uid, admin_tok = sign_in(api_key, env["ADMIN_EMAIL"], env["ADMIN_PASSWORD"])
    assert fs_get(pid, admin_tok, "adminVault/keys").status_code == 200, "Admin should read vault"
    print(f"[PASS] Admin login & vault access verified ({env['ADMIN_EMAIL']})")

    # 2. Standard user sign-in & RBAC boundary checks
    user_uid, user_tok = sign_in(api_key, env["DEMO_USER_EMAIL"], env["DEMO_USER_PASSWORD"])
    assert fs_get(pid, user_tok, f"users/{user_uid}").status_code == 200, "User should read own profile"
    assert fs_get(pid, user_tok, "adminVault/keys").status_code == 403, "User MUST NOT read adminVault"
    assert fs_patch(pid, user_tok, "users/illegal_escalation", {"role": "admin", "active": True}).status_code == 403, "User MUST NOT create users"
    assert fs_patch(
        pid,
        user_tok,
        "automations/illegal_duration",
        {"ownerUid": user_uid, "status": "queued", "targetDurationSec": 300, "style": "what-if"},
    ).status_code == 403, "User MUST NOT exceed maxDurationSec"
    assert fs_patch(
        pid,
        user_tok,
        "automations/illegal_style",
        {"ownerUid": user_uid, "status": "queued", "targetDurationSec": 20, "style": "cartoon-3d"},
    ).status_code == 403, "User MUST NOT use disallowed style"
    print(f"[PASS] Standard User RBAC boundaries verified ({env['DEMO_USER_EMAIL']})")

    # 3. Create legitimate Standard User job in Firestore (Dark Parable 9:16 10s) and render + upload to HF
    job_id = f"verify_{int(time.time())}"
    blueprint = {
        "id": "VerifyDarkParable",
        "slug": "verify-dark-parable",
        "title": ["THE SILENT", "TEST PARABLE"],
        "topic": "Discipline builds quiet strength.",
        "style": "dark-parable",
        "aspectRatio": "9:16",
        "fps": 30,
        "targetDurationSec": 8,
        "totalFrames": 240,
        "captionsEnabled": True,
        "voiceEngine": "edge-tts",
        "generationMode": "code",
        "modelUsed": "code-only",
        "shots": [
            {
                "id": "S1",
                "beat": "Hook",
                "text": "Silent discipline builds what loud promises cannot.",
                "startSec": 0,
                "endSec": 4,
                "set": "living_room",
                "cast": ["smiley"],
                "heroExpr": "worried",
                "heroPose": "think",
                "camera": {"startZoom": 1.0, "endZoom": 1.08, "panX": 0, "panY": 0, "shake": False, "flash": False},
                "prop": "money",
                "sfxCue": "whoosh",
            },
            {
                "id": "S2",
                "beat": "Resolution",
                "text": "Protect your focus while the room sleeps.",
                "startSec": 4,
                "endSec": 8,
                "set": "night_street",
                "cast": ["smiley"],
                "heroExpr": "happy",
                "heroPose": "walk",
                "camera": {"startZoom": 1.04, "endZoom": 1.0, "panX": 0, "panY": 0, "shake": False, "flash": False},
                "prop": "none",
                "sfxCue": "chime",
            },
        ],
        "words": [
            {"w": "Silent", "s": 0.0, "e": 0.6},
            {"w": "discipline", "s": 0.6, "e": 1.3},
            {"w": "builds", "s": 1.3, "e": 1.9},
            {"w": "quiet", "s": 1.9, "e": 2.6},
            {"w": "strength.", "s": 2.6, "e": 3.8},
            {"w": "Protect", "s": 4.0, "e": 4.8},
            {"w": "your", "s": 4.8, "e": 5.3},
            {"w": "focus", "s": 5.3, "e": 6.2},
            {"w": "now.", "s": 6.2, "e": 7.8},
        ],
    }

    now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    job_doc = {
        "job_id": job_id,
        "ownerUid": user_uid,
        "ownerEmail": env["DEMO_USER_EMAIL"],
        "title": "Discipline builds quiet strength.",
        "topicOrScript": "Discipline builds quiet strength.",
        "style": "dark-parable",
        "aspectRatio": "9:16",
        "targetDurationSec": 8,
        "modelChoice": "code-only",
        "voiceEngine": "edge-tts",
        "generationMode": "code",
        "computeTarget": "local",
        "blueprint": blueprint,
        "generatedTsx": "// verified",
        "status": "queued",
        "progress": 0,
        "current_milestone": "Queued by verification suite...",
        "logs": ["[Verify] Job queued by Standard User"],
        "cancel_requested": False,
        "created_at": now,
        "updated_at": now,
    }
    create_resp = fs_patch(pid, user_tok, f"automations/{job_id}", job_doc)
    assert create_resp.status_code == 200, f"User job creation failed: {create_resp.status_code} {create_resp.text}"
    print(f"[PASS] Standard User created Firestore job {job_id}")

    fs_admin = FirestoreClient(pid, api_key, env["WORKER_EMAIL"], env["WORKER_PASSWORD"])
    job_loaded = fs_admin.get_job(job_id)
    assert job_loaded is not None
    res = execute_render_job(
        job=job_loaded,
        remotion_worker_dir=ROOT / "worker" / "remotion_worker",
        work_dir=ROOT / "RAW",
        export_dir=ROOT / "EXPORT",
        fs=fs_admin,
        hf_token=env["HF_TOKEN"],
        hf_dataset_repo=env["HF_DATASET_REPO"],
        elevenlabs_key="",
    )
    assert res.get("status") == "completed", f"Render failed: {res}"
    print(f"[PASS] Full render + Hugging Face upload verified: {res['asset_url']}")


if __name__ == "__main__":
    main()
