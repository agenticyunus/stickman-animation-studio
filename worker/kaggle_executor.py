#!/usr/bin/env python3
"""
Stickman Animation Studio — Kaggle T4 GPU Worker
Runs on Kaggle T4 (machine_shape: NvidiaTeslaT4), clones the GitHub repository,
renders queued Remotion stickman MP4 jobs with live Firestore milestones & cancellation
watchdog, and uploads finished MP4s to Hugging Face Datasets.
"""

import os
import subprocess
import sys
from pathlib import Path

# Public project identifier + Kaggle User Secrets for credentials
FIREBASE_PROJECT_ID = os.environ.get("FIREBASE_PROJECT_ID", "stickmotion-13c1e")
FIREBASE_WEB_API_KEY = os.environ.get("FIREBASE_WEB_API_KEY", "")
WORKER_EMAIL = os.environ.get("WORKER_EMAIL", "")
WORKER_PASSWORD = os.environ.get("WORKER_PASSWORD", "")
HF_TOKEN = os.environ.get("HF_TOKEN", "")
HF_DATASET_REPO = os.environ.get("HF_DATASET_REPO", "AgenticYunus/stickman-studio-assets")
ELEVENLABS_API_KEY = os.environ.get("ELEVENLABS_API_KEY", "")
GITHUB_REPO_URL = os.environ.get("GITHUB_REPO_URL", "https://github.com/agenticyunus/stickman-animation-studio.git")
TARGET_JOB_ID = os.environ.get("TARGET_JOB_ID", "")


def load_kaggle_secrets():
    """Supports Kaggle UserSecretsClient when running inside Kaggle Notebooks/Scripts."""
    try:
        from kaggle_secrets import UserSecretsClient
        client = UserSecretsClient()
        for key in (
            "FIREBASE_PROJECT_ID",
            "FIREBASE_WEB_API_KEY",
            "WORKER_EMAIL",
            "WORKER_PASSWORD",
            "HF_TOKEN",
            "HF_DATASET_REPO",
            "ELEVENLABS_API_KEY",
        ):
            if not os.environ.get(key):
                try:
                    os.environ[key] = client.get_secret(key)
                except Exception:
                    pass
    except ImportError:
        pass


def bootstrap_kaggle_environment(repo_dir: Path):
    """Ensures Node 20+, FFmpeg, edge-tts, huggingface_hub, and Remotion worker deps are ready on Kaggle."""
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", "edge-tts", "huggingface_hub", "requests"], check=True)

    # Install ffmpeg & Node.js if missing in Kaggle image
    if subprocess.run(["which", "ffmpeg"], capture_output=True).returncode != 0:
        subprocess.run("apt-get update -qq && apt-get install -y -qq ffmpeg", shell=True, check=True)
    if subprocess.run(["which", "node"], capture_output=True).returncode != 0:
        subprocess.run(
            "curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y -qq nodejs",
            shell=True,
            check=True,
        )

    if not (repo_dir / ".git").exists():
        subprocess.run(["git", "clone", "--depth", "1", GITHUB_REPO_URL, str(repo_dir)], check=True)
    else:
        subprocess.run(["git", "-C", str(repo_dir), "pull", "--ff-only"], check=True)

    worker_dir = repo_dir / "worker" / "remotion_worker"
    if not (worker_dir / "node_modules").exists():
        subprocess.run(["npm", "install", "--no-fund", "--no-audit"], cwd=str(worker_dir), check=True)


def main():
    load_kaggle_secrets()
    project_id = os.environ.get("FIREBASE_PROJECT_ID", FIREBASE_PROJECT_ID)
    web_api_key = os.environ.get("FIREBASE_WEB_API_KEY", FIREBASE_WEB_API_KEY)
    worker_email = os.environ.get("WORKER_EMAIL", WORKER_EMAIL)
    worker_password = os.environ.get("WORKER_PASSWORD", WORKER_PASSWORD)
    hf_token = os.environ.get("HF_TOKEN", HF_TOKEN)
    hf_repo = os.environ.get("HF_DATASET_REPO", HF_DATASET_REPO)
    el_key = os.environ.get("ELEVENLABS_API_KEY", ELEVENLABS_API_KEY)

    repo_dir = Path("/kaggle/working/stickman-studio")
    bootstrap_kaggle_environment(repo_dir)

    sys.path.insert(0, str(repo_dir / "worker"))
    from pipeline_core import FirestoreClient, execute_render_job

    if not project_id:
        print("[KAGGLE_WORKER] Missing FIREBASE_PROJECT_ID. Exiting cleanly.")
        return

    fs = FirestoreClient(project_id, web_api_key, worker_email, worker_password)
    jobs = [fs.get_job(TARGET_JOB_ID)] if TARGET_JOB_ID else fs.list_queued_jobs()
    jobs = [j for j in jobs if j]

    if not jobs:
        print("[KAGGLE_WORKER] No queued jobs found in Firestore.")
        return

    for job in jobs:
        execute_render_job(
            job=job,
            remotion_worker_dir=repo_dir / "worker" / "remotion_worker",
            work_dir=repo_dir / "RAW",
            export_dir=repo_dir / "EXPORT",
            fs=fs,
            hf_token=hf_token,
            hf_dataset_repo=hf_repo,
            elevenlabs_key=el_key,
        )


if __name__ == "__main__":
    main()
