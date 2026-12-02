#!/usr/bin/env python3
"""
Stickman Animation Studio — Companion Dispatcher & Local Renderer
Polls Cloud Firestore for queued /automations jobs and either:
  1. Dispatches them to Kaggle T4 GPU (`kaggle kernels push --accelerator NvidiaTeslaT4`), OR
  2. Renders them locally via Remotion + FFmpeg into CLIP EDITOR/EXPORT/ and uploads to Hugging Face.
"""

import argparse
import json
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
WORKER_DIR = ROOT_DIR / "worker"
REMOTION_DIR = WORKER_DIR / "remotion_worker"
RAW_DIR = ROOT_DIR / "RAW"
EXPORT_DIR = ROOT_DIR / "EXPORT"

sys.path.insert(0, str(WORKER_DIR))
from pipeline_core import FirestoreClient, execute_render_job


def load_env_file(env_path: Path) -> None:
    if not env_path.exists():
        return
    for raw in env_path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip())


def push_to_kaggle(job: dict, fs: FirestoreClient) -> None:
    job_id = job["_id"]
    bundle_dir = WORKER_DIR / "kaggle_bundle"
    bundle_dir.mkdir(parents=True, exist_ok=True)
    shutil.copy2(WORKER_DIR / "kaggle_executor.py", bundle_dir / "kaggle_executor.py")
    shutil.copy2(WORKER_DIR / "kernel-metadata.json", bundle_dir / "kernel-metadata.json")

    fs.update_job(job_id, {
        "status": "running",
        "progress": 5,
        "current_milestone": "Pushing job to Kaggle T4 GPU (NvidiaTeslaT4)...",
    })
    res = subprocess.run(
        ["kaggle", "kernels", "push", "-p", str(bundle_dir), "--accelerator", "NvidiaTeslaT4"],
        capture_output=True,
        text=True,
    )
    if res.returncode != 0:
        fs.update_job(job_id, {
            "status": "failed",
            "progress": 0,
            "current_milestone": f"Kaggle push failed: {res.stderr.strip() or res.stdout.strip()}",
        })
    else:
        fs.update_job(job_id, {
            "progress": 12,
            "current_milestone": "Kaggle T4 kernel pushed; awaiting GPU container boot...",
        })


def main():
    parser = argparse.ArgumentParser(description="Stickman Studio Dispatcher")
    parser.add_argument("--once-json", help="Render a single local job JSON file without Firestore")
    parser.add_argument("--mode", choices=["local", "kaggle"], default="local", help="Default compute target")
    parser.add_argument("--poll-seconds", type=float, default=4.0)
    args = parser.parse_args()

    load_env_file(ROOT_DIR / ".env")
    hf_token = os.environ.get("HF_TOKEN", "")
    hf_repo = os.environ.get("HF_DATASET_REPO", "AgenticYunus/stickman-studio-assets")
    el_key = os.environ.get("ELEVENLABS_API_KEY", "")

    if args.once_json:
        job_data = json.loads(Path(args.once_json).read_text(encoding="utf-8"))
        job_data.setdefault("_id", f"local_{int(time.time())}")
        result = execute_render_job(
            job=job_data,
            remotion_worker_dir=REMOTION_DIR,
            work_dir=RAW_DIR,
            export_dir=EXPORT_DIR,
            fs=None,
            hf_token="",
            hf_dataset_repo="",
            elevenlabs_key=el_key,
        )
        print(json.dumps(result, indent=2))
        return

    project_id = os.environ.get("FIREBASE_PROJECT_ID", "")
    web_api_key = os.environ.get("FIREBASE_WEB_API_KEY", "")
    worker_email = os.environ.get("WORKER_EMAIL", "")
    worker_password = os.environ.get("WORKER_PASSWORD", "")

    if not project_id:
        print("[DISPATCHER] FIREBASE_PROJECT_ID missing in .env. Waiting or configure Firebase first.")
        sys.exit(1)

    fs = FirestoreClient(project_id, web_api_key, worker_email, worker_password)
    print(f"[DISPATCHER] Watching Firestore ({project_id}) for queued stickman renders...", flush=True)

    while True:
        try:
            queued = fs.list_queued_jobs()
            for job in queued:
                target = job.get("computeTarget") or args.mode
                if target == "kaggle":
                    push_to_kaggle(job, fs)
                else:
                    execute_render_job(
                        job=job,
                        remotion_worker_dir=REMOTION_DIR,
                        work_dir=RAW_DIR,
                        export_dir=EXPORT_DIR,
                        fs=fs,
                        hf_token=hf_token,
                        hf_dataset_repo=hf_repo,
                        elevenlabs_key=el_key,
                    )
        except KeyboardInterrupt:
            print("\n[DISPATCHER] Stopped.")
            break
        except Exception as exc:
            print(f"[DISPATCHER] Poll error: {exc}", flush=True)
        time.sleep(args.poll_seconds)


if __name__ == "__main__":
    main()
