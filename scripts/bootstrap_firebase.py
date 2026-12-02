#!/usr/bin/env python3
"""
Provision a brand-new isolated Firebase project for StickMotion Studio,
deploy Firestore rules/indexes, configure web/.env.local, seed the initial Admin user,
and deploy the React/Vite app to Firebase Hosting.
"""

import json
import os
import re
import secrets
import shutil
import subprocess
import sys
import time
from pathlib import Path
import requests

ROOT = Path(__file__).resolve().parent.parent
WEB_DIR = ROOT / "web"
ENV_PATH = ROOT / ".env"


def run(cmd: list[str], cwd: Path = ROOT, check: bool = True) -> subprocess.CompletedProcess:
    exe = shutil.which(f"{cmd[0]}.cmd") or shutil.which(cmd[0]) or cmd[0]
    full = [exe, *cmd[1:]]
    if cmd[0] == "firebase" and "--non-interactive" not in full:
        full.append("--non-interactive")
    print(f"$ {' '.join(full)}", flush=True)
    return subprocess.run(full, cwd=str(cwd), text=True, capture_output=True, check=check)


def load_env() -> dict:
    data = {}
    if ENV_PATH.exists():
        for line in ENV_PATH.read_text(encoding="utf-8").splitlines():
            if "=" in line and not line.strip().startswith("#"):
                k, v = line.split("=", 1)
                data[k.strip()] = v.strip()
    return data


def save_env_updates(updates: dict) -> None:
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


def main():
    # 1. Verify Firebase CLI authentication
    res = run(["firebase", "projects:list", "--json"], check=False)
    if res.returncode != 0:
        print("ERROR: Firebase CLI is not logged in. Run `firebase login` first.", file=sys.stderr)
        sys.exit(1)

    # 2. Provision brand-new Firebase project (or bind newly linked project)
    firebaserc = ROOT / ".firebaserc"
    project_id = sys.argv[1] if len(sys.argv) > 1 else ""
    if not project_id and firebaserc.exists():
        rc = json.loads(firebaserc.read_text(encoding="utf-8"))
        project_id = rc.get("projects", {}).get("default", "")

    existing_projects = json.loads(res.stdout).get("result", [])
    existing_ids = [p.get("projectId") for p in existing_projects if p.get("projectId")]

    if not project_id:
        # Check if stickmotion-b90df1 or any stickmotion-* project was just linked in Firebase Console
        matched = next((pid for pid in existing_ids if pid.startswith("stickmotion-")), "")
        if matched:
            project_id = matched
            print(f"Using newly created Firebase project: {project_id}", flush=True)
        else:
            suffix = secrets.token_hex(3)
            project_id = f"stickmotion-{suffix}"
            print(f"Creating brand-new isolated Firebase project: {project_id}", flush=True)
            create_res = run(["firebase", "projects:create", project_id, "--display-name", "StickMotion Studio"], check=False)
            if create_res.returncode != 0:
                print(create_res.stdout)
                print(create_res.stderr, file=sys.stderr)
                sys.exit(1)

    firebaserc.write_text(json.dumps({"projects": {"default": project_id}}, indent=2), encoding="utf-8")

    run(["firebase", "use", project_id])

    # 3. Create Firestore default database if missing, then deploy rules & indexes
    run(["firebase", "firestore:databases:create", "(default)", "--location=nam5"], check=False)
    run(["firebase", "deploy", "--only", "firestore:rules,firestore:indexes"])

    # 4. Ensure Web App exists and fetch SDK config
    apps_res = run(["firebase", "apps:list", "WEB", "--json"], check=False)
    apps = json.loads(apps_res.stdout).get("result", []) if apps_res.returncode == 0 else []
    if not apps:
        run(["firebase", "apps:create", "WEB", "StickMotion Web"])
        apps_res = run(["firebase", "apps:list", "WEB", "--json"])
        apps = json.loads(apps_res.stdout).get("result", [])

    app_id = apps[0]["appId"]
    sdk_res = run(["firebase", "apps:sdkconfig", "WEB", app_id, "--json"])
    sdk_cfg = json.loads(sdk_res.stdout).get("result", {}).get("sdkConfig", {})

    web_env = WEB_DIR / ".env.local"
    web_env.write_text(
        "\n".join([
            f"VITE_FIREBASE_API_KEY={sdk_cfg.get('apiKey', '')}",
            f"VITE_FIREBASE_AUTH_DOMAIN={sdk_cfg.get('authDomain', '')}",
            f"VITE_FIREBASE_PROJECT_ID={sdk_cfg.get('projectId', project_id)}",
            f"VITE_FIREBASE_STORAGE_BUCKET={sdk_cfg.get('storageBucket', '')}",
            f"VITE_FIREBASE_MESSAGING_SENDER_ID={sdk_cfg.get('messagingSenderId', '')}",
            f"VITE_FIREBASE_APP_ID={sdk_cfg.get('appId', '')}",
        ]) + "\n",
        encoding="utf-8",
    )
    save_env_updates({
        "FIREBASE_PROJECT_ID": project_id,
        "FIREBASE_WEB_API_KEY": sdk_cfg.get("apiKey", ""),
    })

    print(f"Firebase project {project_id} provisioned and web/.env.local written!", flush=True)


if __name__ == "__main__":
    main()
