#!/usr/bin/env python3
"""
Local smoke-test generator: verifies the Pure Code Stickman compiler + Remotion renderer
produces a valid playable MP4 in EXPORT/ without requiring any AI API key.
"""

import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "RAW"
RAW_DIR.mkdir(parents=True, exist_ok=True)

SMOKE_JOB = {
    "_id": "smoke_whatif",
    "blueprint": {
        "id": "WhatIfRewindSmoke",
        "slug": "what-if-rewind-smoke",
        "title": ["WHAT IF YOU COULD", "REWIND 10 SECONDS?"],
        "topic": "What if you could rewind 10 seconds?",
        "style": "what-if",
        "aspectRatio": "16:9",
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
                "text": "Imagine rewinding any mistake by ten seconds.",
                "startSec": 0,
                "endSec": 4,
                "set": "study",
                "cast": ["pipHood"],
                "heroExpr": "smug",
                "heroPose": "point",
                "camera": {"startZoom": 1.0, "endZoom": 1.12, "panX": 0, "panY": 0, "shake": False, "flash": False},
                "prop": "clock",
                "hudLabel": "REWIND",
                "sfxCue": "whoosh",
            },
            {
                "id": "S2",
                "beat": "Turn",
                "text": "Every shortcut still charges a hidden price.",
                "startSec": 4,
                "endSec": 8,
                "set": "rooftop",
                "cast": ["pipHood"],
                "heroExpr": "shock",
                "heroPose": "shock",
                "camera": {"startZoom": 1.08, "endZoom": 1.0, "panX": 0, "panY": -10, "shake": True, "flash": True},
                "prop": "none",
                "hudLabel": "COST",
                "sfxCue": "impact",
            },
        ],
        "words": [
            {"w": "Imagine", "s": 0.0, "e": 0.6},
            {"w": "rewinding", "s": 0.6, "e": 1.3},
            {"w": "any", "s": 1.3, "e": 1.8},
            {"w": "mistake", "s": 1.8, "e": 2.5},
            {"w": "ten", "s": 2.5, "e": 3.1},
            {"w": "seconds.", "s": 3.1, "e": 3.9},
            {"w": "Every", "s": 4.0, "e": 4.6},
            {"w": "shortcut", "s": 4.6, "e": 5.4},
            {"w": "charges", "s": 5.4, "e": 6.2},
            {"w": "a", "s": 6.2, "e": 6.5},
            {"w": "hidden", "s": 6.5, "e": 7.2},
            {"w": "price.", "s": 7.2, "e": 7.9},
        ],
    },
}

job_file = RAW_DIR / "smoke_job.json"
job_file.write_text(json.dumps(SMOKE_JOB, indent=2), encoding="utf-8")
subprocess.run([sys.executable, str(ROOT / "worker" / "local_dispatcher.py"), "--once-json", str(job_file)], check=True)
