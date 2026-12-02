#!/usr/bin/env python3
"""
Seeds the initial Admin account (and optional demo Standard User),
enables Email/Password sign-in on Firebase Auth, writes /users/{uid},
/settings/public, and /adminVault/keys using the local Firebase CLI OAuth token.
"""

import json
import os
import secrets
import sys
from pathlib import Path
import requests

ROOT = Path(__file__).resolve().parent.parent
ENV_PATH = ROOT / ".env"
FIREBASE_CFG = Path.home() / ".config" / "configstore" / "firebase-tools.json"

ALL_STYLES = ["what-if", "dark-parable", "whiteboard-sketch", "cartoon-3d"]
ALL_MODELS = ["code-only", "nvidia-llama", "nvidia-qwen-coder", "gemini-flash", "openai-mini", "anthropic-sonnet"]


def load_env() -> dict:
    data = {}
    if ENV_PATH.exists():
        for line in ENV_PATH.read_text(encoding="utf-8").splitlines():
            if "=" in line and not line.strip().startswith("#"):
                k, v = line.split("=", 1)
                data[k.strip()] = v.strip()
    return data


def save_env(updates: dict) -> None:
    lines = ENV_PATH.read_text(encoding="utf-8").splitlines() if ENV_PATH.exists() else []
    existing = {}
    order = []
    for l in lines:
        if "=" in l and not l.strip().startswith("#"):
            k, v = l.split("=", 1)
            existing[k.strip()] = v.strip()
            order.append(k.strip())
    for k, v in updates.items():
        if k not in existing:
            order.append(k)
        existing[k] = v
    ENV_PATH.write_text("\n".join(f"{k}={existing[k]}" for k in order) + "\n", encoding="utf-8")


def encode_fs(val):
    if val is None:
        return {"nullValue": None}
    if isinstance(val, bool):
        return {"booleanValue": val}
    if isinstance(val, int):
        return {"integerValue": str(val)}
    if isinstance(val, float):
        return {"doubleValue": val}
    if isinstance(val, list):
        return {"arrayValue": {"values": [encode_fs(v) for v in val]}}
    if isinstance(val, dict):
        return {"mapValue": {"fields": {k: encode_fs(v) for k, v in val.items()}}}
    return {"stringValue": str(val)}


def fs_set(project_id: str, access_token: str, doc_path: str, payload: dict) -> None:
    url = f"https://firestore.googleapis.com/v1/projects/{project_id}/databases/(default)/documents/{doc_path}"
    fields = {k: encode_fs(v) for k, v in payload.items()}
    resp = requests.patch(
        url,
        headers={"Authorization": f"Bearer {access_token}", "Content-Type": "application/json"},
        json={"fields": fields},
        timeout=15,
    )
    if resp.status_code not in (200, 201):
        raise RuntimeError(f"Firestore write {doc_path} failed ({resp.status_code}): {resp.text}")


def ensure_auth_user(project_id: str, access_token: str, email: str, password: str, display_name: str) -> str:
    # Lookup by email first
    lookup = requests.post(
        f"https://identitytoolkit.googleapis.com/v1/projects/{project_id}/accounts:lookup",
        headers={"Authorization": f"Bearer {access_token}", "Content-Type": "application/json"},
        json={"email": [email]},
        timeout=15,
    )
    if lookup.status_code == 200 and lookup.json().get("users"):
        return lookup.json()["users"][0]["localId"]

    create = requests.post(
        f"https://identitytoolkit.googleapis.com/v1/projects/{project_id}/accounts",
        headers={"Authorization": f"Bearer {access_token}", "Content-Type": "application/json"},
        json={"email": email, "password": password, "displayName": display_name, "emailVerified": True},
        timeout=15,
    )
    if create.status_code != 200:
        raise RuntimeError(f"Auth user create failed ({create.status_code}): {create.text}")
    return create.json()["localId"]


def main():
    env = load_env()
    project_id = env.get("FIREBASE_PROJECT_ID", "")
    if not project_id:
        raise SystemExit("FIREBASE_PROJECT_ID missing in .env; run bootstrap_firebase.py first.")
    if not FIREBASE_CFG.exists():
        raise SystemExit("Firebase CLI configstore not found; run `firebase login` first.")

    cfg = json.loads(FIREBASE_CFG.read_text(encoding="utf-8"))
    access_token = cfg.get("tokens", {}).get("access_token", "")
    if not access_token:
        raise SystemExit("No OAuth access_token in firebase-tools.json; re-run `firebase login`.")

    # Ensure Identity Toolkit & Firestore services are enabled, then check Firebase Auth config
    for svc in ("identitytoolkit.googleapis.com", "firestore.googleapis.com"):
        requests.post(
            f"https://serviceusage.googleapis.com/v1/projects/{project_id}/services/{svc}:enable",
            headers={"Authorization": f"Bearer {access_token}", "Content-Type": "application/json"},
            timeout=15,
        )
    cfg_resp = requests.patch(
        f"https://identitytoolkit.googleapis.com/admin/v2/projects/{project_id}/config?updateMask=signIn.email",
        headers={"Authorization": f"Bearer {access_token}", "Content-Type": "application/json"},
        json={"signIn": {"email": {"enabled": True, "passwordRequired": True}}},
        timeout=15,
    )
    if cfg_resp.status_code == 404:
        raise SystemExit(
            f"Firebase Authentication is not initialized yet on {project_id}.\n"
            f"Open https://console.firebase.google.com/project/{project_id}/authentication/providers\n"
            f"Click 'Get Started', enable 'Email/Password', and re-run seed_admin.py."
        )

    admin_email = env.get("ADMIN_EMAIL") or "admin@stickmotion.studio"
    admin_pass = env.get("ADMIN_PASSWORD") or f"Adm!{secrets.token_hex(5)}"
    user_email = env.get("DEMO_USER_EMAIL") or "creator@stickmotion.studio"
    user_pass = env.get("DEMO_USER_PASSWORD") or f"Usr!{secrets.token_hex(5)}"

    admin_uid = ensure_auth_user(project_id, access_token, admin_email, admin_pass, "Workspace Admin")
    user_uid = ensure_auth_user(project_id, access_token, user_email, user_pass, "Standard Creator")

    import time
    now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())

    fs_set(project_id, access_token, f"users/{admin_uid}", {
        "uid": admin_uid,
        "email": admin_email,
        "displayName": "Workspace Admin",
        "role": "admin",
        "active": True,
        "allowedStyles": ALL_STYLES,
        "maxDurationSec": 600,
        "dailyQuota": 999,
        "allowAiModels": True,
        "createdAt": now,
    })

    fs_set(project_id, access_token, f"users/{user_uid}", {
        "uid": user_uid,
        "email": user_email,
        "displayName": "Standard Creator",
        "role": "user",
        "active": True,
        "allowedStyles": ["what-if", "dark-parable", "whiteboard-sketch"],
        "maxDurationSec": 90,
        "dailyQuota": 5,
        "allowAiModels": True,
        "createdAt": now,
        "createdBy": admin_uid,
    })

    fs_set(project_id, access_token, "settings/public", {
        "enabledStyles": ALL_STYLES,
        "enabledModels": ALL_MODELS,
        "requireAdminApprovalForUsers": False,
        "defaultComputeTarget": "local",
        "hfDatasetRepo": env.get("HF_DATASET_REPO", "AgenticYunus/stickman-studio-assets"),
        "updatedAt": now,
    })

    fs_set(project_id, access_token, "adminVault/keys", {
        "nvidiaApiKey": env.get("NVIDIA_API_KEY", ""),
        "elevenLabsApiKey": env.get("ELEVENLABS_API_KEY", ""),
        "geminiApiKey": env.get("GEMINI_API_KEY", ""),
        "openaiApiKey": env.get("OPENAI_API_KEY", ""),
        "anthropicApiKey": env.get("ANTHROPIC_API_KEY", ""),
        "updatedAt": now,
    })

    save_env({
        "WORKER_EMAIL": admin_email,
        "WORKER_PASSWORD": admin_pass,
        "ADMIN_EMAIL": admin_email,
        "ADMIN_PASSWORD": admin_pass,
        "DEMO_USER_EMAIL": user_email,
        "DEMO_USER_PASSWORD": user_pass,
    })

    print(f"Seeded Admin ({admin_email}) and Standard User ({user_email}) in Firestore project {project_id}.")
    print("Credentials saved locally to .env (gitignored).")


if __name__ == "__main__":
    main()
