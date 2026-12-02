#!/usr/bin/env python3
"""
Commits and pushes the workspace cleanly to GitHub using GITHUB_TOKEN from .env
without storing the token inside .git/config.
"""

import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ENV_PATH = ROOT / ".env"


def load_env() -> dict:
    data = {}
    if ENV_PATH.exists():
        for line in ENV_PATH.read_text(encoding="utf-8").splitlines():
            if "=" in line and not line.strip().startswith("#"):
                k, v = line.split("=", 1)
                data[k.strip()] = v.strip()
    return data


def run(cmd: list[str], check: bool = True):
    env = os.environ.copy()
    env["GIT_TERMINAL_PROMPT"] = "0"
    return subprocess.run(cmd, cwd=str(ROOT), text=True, capture_output=True, check=check, env=env)


def main():
    env = load_env()
    token = env.get("GITHUB_TOKEN", "")
    if not token:
        raise SystemExit("GITHUB_TOKEN missing in .env")

    if not (ROOT / ".git").exists():
        run(["git", "init"])
        run(["git", "branch", "-M", "main"])

    # Ensure git user config exists locally
    if not run(["git", "config", "user.name"], check=False).stdout.strip():
        run(["git", "config", "user.name", "AgenticYunus"])
    if not run(["git", "config", "user.email"], check=False).stdout.strip():
        run(["git", "config", "user.email", "agenticyunus@gmail.com"])

    run(["git", "add", "-A"])
    status = run(["git", "status", "--porcelain"]).stdout.strip()
    if status:
        msg = sys.argv[1] if len(sys.argv) > 1 else "feat: StickMotion Studio (Firebase + Remotion Stickman + Kaggle T4 + HF)"
        commit = run(["git", "commit", "-m", msg], check=False)
        print(commit.stdout or commit.stderr)
    else:
        print("Working tree clean; nothing new to commit.")

    clean_remote = "https://github.com/agenticyunus/stickman-animation-studio.git"
    existing = run(["git", "remote", "get-url", "origin"], check=False).stdout.strip()
    if not existing:
        run(["git", "remote", "add", "origin", clean_remote])
    elif existing != clean_remote:
        run(["git", "remote", "set-url", "origin", clean_remote])

    auth_remote = f"https://x-access-token:{token}@github.com/agenticyunus/stickman-animation-studio.git"
    push = run(["git", "-c", "credential.helper=", "push", "-u", auth_remote, "main"], check=False)
    if push.returncode != 0:
        # Never leak token in output
        err_safe = (push.stderr or "").replace(token, "***")
        print(f"GitHub push failed: {err_safe}", file=sys.stderr)
        sys.exit(1)
    print(f"Pushed cleanly to {clean_remote}")


if __name__ == "__main__":
    main()
