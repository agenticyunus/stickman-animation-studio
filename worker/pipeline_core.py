#!/usr/bin/env python3
"""
Shared audio synthesis, Remotion rendering, Firestore sync, cancellation watchdog,
and Hugging Face upload helpers used by both Kaggle T4 and local companion workers.
"""

import asyncio
import json
import math
import os
import shutil
import struct
import subprocess
import sys
import threading
import time
import wave
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional

import requests
from huggingface_hub import HfApi


class FirestoreClient:
    """Lightweight REST client for Cloud Firestore supporting Firebase Auth ID tokens."""

    def __init__(self, project_id: str, web_api_key: str = "", worker_email: str = "", worker_password: str = ""):
        self.project_id = project_id
        self.web_api_key = web_api_key
        self.worker_email = worker_email
        self.worker_password = worker_password
        self._id_token: Optional[str] = None
        self._token_expires_at: float = 0.0
        self._lock = threading.Lock()

    def _ensure_token(self) -> Optional[str]:
        if not (self.web_api_key and self.worker_email and self.worker_password):
            return None
        with self._lock:
            if self._id_token and time.time() < self._token_expires_at - 60:
                return self._id_token
            url = f"https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key={self.web_api_key}"
            resp = requests.post(
                url,
                json={"email": self.worker_email, "password": self.worker_password, "returnSecureToken": True},
                timeout=12,
            )
            if resp.status_code == 200:
                data = resp.json()
                self._id_token = data["idToken"]
                self._token_expires_at = time.time() + int(data.get("expiresIn", 3600))
                return self._id_token
            print(f"[FirestoreAuth] Sign-in failed ({resp.status_code}): {resp.text[:200]}", flush=True)
            return None

    def _headers(self) -> Dict[str, str]:
        headers = {"Content-Type": "application/json"}
        tok = self._ensure_token()
        if tok:
            headers["Authorization"] = f"Bearer {tok}"
        return headers

    @staticmethod
    def encode_value(val: Any) -> Dict[str, Any]:
        if val is None:
            return {"nullValue": None}
        if isinstance(val, bool):
            return {"booleanValue": val}
        if isinstance(val, int):
            return {"integerValue": str(val)}
        if isinstance(val, float):
            return {"doubleValue": val}
        if isinstance(val, list):
            return {"arrayValue": {"values": [FirestoreClient.encode_value(v) for v in val]}}
        if isinstance(val, dict):
            return {"mapValue": {"fields": {k: FirestoreClient.encode_value(v) for k, v in val.items()}}}
        return {"stringValue": str(val)}

    @staticmethod
    def decode_value(fv: Dict[str, Any]) -> Any:
        if "stringValue" in fv:
            return fv["stringValue"]
        if "integerValue" in fv:
            return int(fv["integerValue"])
        if "doubleValue" in fv:
            return float(fv["doubleValue"])
        if "booleanValue" in fv:
            return bool(fv["booleanValue"])
        if "nullValue" in fv:
            return None
        if "arrayValue" in fv:
            return [FirestoreClient.decode_value(v) for v in fv["arrayValue"].get("values", [])]
        if "mapValue" in fv:
            return {k: FirestoreClient.decode_value(v) for k, v in fv["mapValue"].get("fields", {}).items()}
        return None

    @staticmethod
    def decode_doc(doc: Dict[str, Any]) -> Dict[str, Any]:
        fields = doc.get("fields", {})
        out = {k: FirestoreClient.decode_value(v) for k, v in fields.items()}
        out["_name"] = doc.get("name", "")
        out["_id"] = out["_name"].rsplit("/", 1)[-1] if out["_name"] else ""
        return out

    def get_job(self, job_id: str) -> Optional[Dict[str, Any]]:
        url = f"https://firestore.googleapis.com/v1/projects/{self.project_id}/databases/(default)/documents/automations/{job_id}"
        resp = requests.get(url, headers=self._headers(), timeout=10)
        if resp.status_code != 200:
            return None
        return self.decode_doc(resp.json())

    def list_queued_jobs(self) -> List[Dict[str, Any]]:
        url = f"https://firestore.googleapis.com/v1/projects/{self.project_id}/databases/(default)/documents:runQuery"
        query = {
            "structuredQuery": {
                "from": [{"collectionId": "automations"}],
                "where": {
                    "fieldFilter": {
                        "field": {"fieldPath": "status"},
                        "op": "EQUAL",
                        "value": {"stringValue": "queued"},
                    }
                },
                "limit": 10,
            }
        }
        resp = requests.post(url, headers=self._headers(), json=query, timeout=12)
        if resp.status_code != 200:
            return []
        jobs = []
        for item in resp.json():
            if "document" in item:
                jobs.append(self.decode_doc(item["document"]))
        jobs.sort(key=lambda j: j.get("created_at", ""))
        return jobs

    def update_job(self, job_id: str, updates: Dict[str, Any]) -> None:
        url = f"https://firestore.googleapis.com/v1/projects/{self.project_id}/databases/(default)/documents/automations/{job_id}"
        updates["updated_at"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
        fields = {k: self.encode_value(v) for k, v in updates.items()}
        mask = "&".join([f"updateMask.fieldPaths={k}" for k in updates.keys()])
        try:
            resp = requests.patch(f"{url}?{mask}", headers=self._headers(), json={"fields": fields}, timeout=10)
            if resp.status_code not in (200, 201):
                print(f"[FirestoreUpdate] {resp.status_code}: {resp.text[:180]}", flush=True)
        except Exception as exc:
            print(f"[FirestoreUpdate] Error: {exc}", flush=True)


def synthesize_sfx_wav(cue: str, out_path: Path, sample_rate: int = 44100) -> None:
    """Generates clean procedural WAV sound effects with zero external API requirement."""
    durations = {"whoosh": 0.45, "pop": 0.16, "impact": 0.55, "chime": 0.65, "tick": 0.10}
    dur = durations.get(cue, 0.25)
    n_samples = int(sample_rate * dur)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out_path), "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        frames = bytearray()
        for i in range(n_samples):
            t = i / sample_rate
            env = math.exp(-t * (8.0 if cue in ("pop", "tick") else 4.5))
            if cue == "pop":
                freq = 320 + 620 * (t / dur)
                val = math.sin(2 * math.pi * freq * t) * env * 0.65
            elif cue == "impact":
                freq = 110 * math.exp(-t * 3.5) + 42
                val = math.sin(2 * math.pi * freq * t) * env * 0.85
            elif cue == "chime":
                val = (0.5 * math.sin(2 * math.pi * 660 * t) + 0.35 * math.sin(2 * math.pi * 990 * t)) * env * 0.55
            elif cue == "tick":
                val = math.sin(2 * math.pi * 1250 * t) * math.exp(-t * 40.0) * 0.5
            else:
                # soft whoosh
                val = math.sin(2 * math.pi * (180 + 240 * math.sin(math.pi * t / dur)) * t) * math.sin(math.pi * t / dur) * 0.35
            sample = max(-32767, min(32767, int(val * 32767)))
            frames.extend(struct.pack("<h", sample))
        wf.writeframes(bytes(frames))


def generate_voiceover(
    blueprint: Dict[str, Any],
    work_dir: Path,
    elevenlabs_key: str = "",
) -> Optional[Path]:
    """
    Synthesizes narration audio (ElevenLabs when selected + key supplied, otherwise free edge-tts)
    and falls back to silent timed padding if offline.
    """
    work_dir.mkdir(parents=True, exist_ok=True)
    full_text = " ".join(s.get("text", "").strip() for s in blueprint.get("shots", []) if s.get("text"))
    if not full_text:
        return None

    voice_engine = blueprint.get("voiceEngine", "edge-tts")
    raw_audio = work_dir / "voice_raw.mp3"

    if voice_engine == "elevenlabs" and elevenlabs_key:
        voice_id = blueprint.get("voiceId") or "JBFqnCBsd6RMkjVDRZzb"
        try:
            resp = requests.post(
                f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}",
                headers={"xi-api-key": elevenlabs_key, "Content-Type": "application/json"},
                json={
                    "text": full_text,
                    "model_id": "eleven_multilingual_v2",
                    "voice_settings": {"stability": 0.45, "similarity_boost": 0.78},
                },
                timeout=45,
            )
            if resp.status_code == 200:
                raw_audio.write_bytes(resp.content)
            else:
                print(f"[TTS] ElevenLabs returned {resp.status_code}, reverting to Edge-TTS.", flush=True)
        except Exception as exc:
            print(f"[TTS] ElevenLabs error ({exc}), reverting to Edge-TTS.", flush=True)

    if not raw_audio.exists():
        try:
            import edge_tts

            voice_name = "en-US-AndrewNeural" if blueprint.get("style") != "dark-parable" else "en-US-ChristopherNeural"

            async def _run_edge():
                communicate = edge_tts.Communicate(full_text, voice_name)
                await communicate.save(str(raw_audio))

            asyncio.run(_run_edge())
        except Exception as exc:
            print(f"[TTS] Edge-TTS unavailable ({exc}), continuing with SFX bed.", flush=True)

    target_sec = max(5, int(blueprint.get("targetDurationSec", 20)))
    final_wav = work_dir / "audio_master.wav"

    # Build SFX mix inputs if cues exist
    sfx_inputs = []
    sfx_filters = []
    for idx, shot in enumerate(blueprint.get("shots", [])):
        cue = shot.get("sfxCue", "none")
        if cue and cue != "none":
            cue_wav = work_dir / f"sfx_{idx}_{cue}.wav"
            synthesize_sfx_wav(cue, cue_wav)
            delay_ms = max(0, int(float(shot.get("startSec", 0)) * 1000))
            sfx_inputs.extend(["-i", str(cue_wav)])
            sfx_filters.append((len(sfx_inputs) // 2, delay_ms))

    if raw_audio.exists():
        cmd = ["ffmpeg", "-y", "-i", str(raw_audio), *sfx_inputs]
        # Stretch or pad voice slightly to respect exact targetDurationSec and apply -14 LUFS loudnorm
        filter_parts = [f"[0:a]apad=whole_dur={target_sec},atrim=0:{target_sec}[v0]"]
        mix_labels = ["[v0]"]
        for stream_idx, delay_ms in sfx_filters:
            lbl = f"[s{stream_idx}]"
            filter_parts.append(f"[{stream_idx}:a]adelay={delay_ms}|{delay_ms},volume=0.42{lbl}")
            mix_labels.append(lbl)
        if len(mix_labels) > 1:
            filter_parts.append(f"{''.join(mix_labels)}amix=inputs={len(mix_labels)}:duration=first:normalize=0[mixed]")
            filter_parts.append("[mixed]loudnorm=I=-14:TP=-1:LRA=11[out]")
        else:
            filter_parts.append("[v0]loudnorm=I=-14:TP=-1:LRA=11[out]")

        cmd.extend(["-filter_complex", ";".join(filter_parts), "-map", "[out]", "-ar", "44100", "-ac", "2", str(final_wav)])
        subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        return final_wav

    # Fallback: silent + SFX track of exact duration
    subprocess.run(
        ["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-t", str(target_sec), str(final_wav)],
        check=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    return final_wav


def execute_render_job(
    job: Dict[str, Any],
    remotion_worker_dir: Path,
    work_dir: Path,
    export_dir: Path,
    fs: Optional[FirestoreClient],
    hf_token: str,
    hf_dataset_repo: str,
    elevenlabs_key: str = "",
) -> Dict[str, Any]:
    """Executes one render job end-to-end with cancellation polling, audio mix, Remotion render, and HF upload."""
    job_id = job["_id"]
    cancel_event = threading.Event()
    active_procs: List[subprocess.Popen] = []
    logs: List[str] = list(job.get("logs") or [])

    def push_log(pct: int, milestone: str, status: str = "running", extra: Optional[Dict[str, Any]] = None):
        ts = time.strftime("%H:%M:%S")
        logs.append(f"[{ts}] {milestone}")
        payload: Dict[str, Any] = {
            "status": status,
            "progress": pct,
            "current_milestone": milestone,
            "logs": logs[-60:],
        }
        if extra:
            payload.update(extra)
        if fs:
            fs.update_job(job_id, payload)
        print(f"[{job_id}] {pct}% - {milestone}", flush=True)

    def watchdog():
        while not cancel_event.is_set() and fs:
            try:
                latest = fs.get_job(job_id)
                if latest and (latest.get("cancel_requested") or latest.get("status") == "cancelled"):
                    cancel_event.set()
                    for proc in list(active_procs):
                        try:
                            proc.kill()
                        except Exception:
                            pass
                    push_log(0, "Execution cancelled by user.", status="cancelled")
                    return
            except Exception:
                pass
            time.sleep(3.0)

    if fs:
        threading.Thread(target=watchdog, daemon=True).start()

    try:
        push_log(10, "Preparing stickman scene blueprint & audio workspace...")
        if cancel_event.is_set():
            return {"status": "cancelled"}

        blueprint = job.get("blueprint")
        if isinstance(blueprint, str):
            blueprint = json.loads(blueprint)

        job_work = work_dir / job_id
        job_work.mkdir(parents=True, exist_ok=True)

        push_log(24, f"Generating narration ({blueprint.get('voiceEngine', 'edge-tts')}) & SFX mix...")
        audio_wav = generate_voiceover(blueprint, job_work, elevenlabs_key=elevenlabs_key)
        if cancel_event.is_set():
            return {"status": "cancelled"}

        slug = blueprint.get("slug", "stickman")
        out_mp4 = export_dir / f"{slug}-{job_id}.mp4"
        export_dir.mkdir(parents=True, exist_ok=True)

        job_json_path = job_work / "job.json"
        job_json_path.write_text(
            json.dumps(
                {
                    "blueprint": blueprint,
                    "audioPath": str(audio_wav) if audio_wav else None,
                    "outputPath": str(out_mp4),
                    "customTsx": job.get("customTsx"),
                },
                indent=2,
            ),
            encoding="utf-8",
        )

        push_log(38, f"Rendering {blueprint.get('style')} video via Remotion ({blueprint.get('aspectRatio')})...")
        proc = subprocess.Popen(
            ["node", "render-job.mjs", str(job_json_path)],
            cwd=str(remotion_worker_dir),
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            shell=(os.name == "nt"),
        )
        active_procs.append(proc)

        assert proc.stdout is not None
        for raw_line in proc.stdout:
            if cancel_event.is_set():
                proc.kill()
                return {"status": "cancelled"}
            line = raw_line.strip()
            if not line:
                continue
            if line.startswith("PROGRESS:"):
                try:
                    render_pct = int(line.split(":", 1)[1])
                    mapped = 45 + int(render_pct * 0.40)
                    push_log(mapped, f"Rendering stickman frames ({render_pct}%)...")
                except ValueError:
                    pass
            elif "[REMOTION]" in line or "[REMOTION_ERROR]" in line:
                push_log(42, line)

        rc = proc.wait()
        if proc in active_procs:
            active_procs.remove(proc)

        if cancel_event.is_set():
            return {"status": "cancelled"}
        if rc != 0 or not out_mp4.exists():
            raise RuntimeError(f"Remotion render exited with code {rc}")

        asset_url = f"/exports/{out_mp4.name}"
        if hf_token and hf_dataset_repo:
            push_log(90, f"Uploading MP4 to Hugging Face Datasets ({hf_dataset_repo})...")
            api = HfApi(token=hf_token)
            api.create_repo(repo_id=hf_dataset_repo, repo_type="dataset", exist_ok=True)
            remote_path = f"outputs/{job_id}/{out_mp4.name}"
            api.upload_file(
                path_or_fileobj=str(out_mp4),
                path_in_repo=remote_path,
                repo_id=hf_dataset_repo,
                repo_type="dataset",
            )
            asset_url = f"https://huggingface.co/datasets/{hf_dataset_repo}/resolve/main/{remote_path}"

        push_log(
            100,
            "MP4 render complete and ready for playback!",
            status="completed",
            extra={
                "asset_url": asset_url,
                "asset_type": "video",
                "local_export_path": str(out_mp4),
            },
        )
        return {"status": "completed", "asset_url": asset_url, "local_path": str(out_mp4)}

    except Exception as exc:
        if not cancel_event.is_set():
            push_log(0, f"Render failed: {exc}", status="failed", extra={"error": str(exc)})
        return {"status": "failed", "error": str(exc)}
    finally:
        cancel_event.set()
