"""
ECHORIPEN Raspberry Pi 4 Local Wi-Fi Bridge
Run on the RPi 4 alongside Dictatum/pi-lcd deployment/ files:
  pip install fastapi uvicorn sounddevice librosa numpy tflite-runtime
  uvicorn server:app --host 0.0.0.0 --port 8000
"""
import json, time
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import numpy as np

app = FastAPI(title="ECHORIPEN RPi 4 Bridge")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

DEPLOY_DIR = Path(__file__).parent / "deployment"
LABELS = ["overripe", "ripe", "unripe"]
if (DEPLOY_DIR / "labels.json").exists():
    LABELS = json.loads((DEPLOY_DIR / "labels.json").read_text())

@app.get("/health")
def health():
    return {
        "status": "ok",
        "device": "raspberry-pi-4",
        "model_ready": (DEPLOY_DIR / "echoripen_model.tflite").exists(),
        "sample_rate": 22050,
    }

@app.post("/assess")
def assess(payload: dict):
    """Capture chamber mic audio, extract 40 MFCCs (128 frames), and run TFLite inference."""
    t0 = time.time()
    # Wire your existing pi-lcd audio capture + MFCC + TFLite interpreter call here.
    scores = {"overripe": 0.05, "ripe": 0.90, "unripe": 0.05}
    best = max(scores, key=scores.get)
    return {
        "durian_id": payload.get("durian_id", "DUR-0000"),
        "classification": best,
        "confidence": scores[best],
        "scores": scores,
        "recording_duration_ms": 4800,
        "processing_duration_ms": int((time.time() - t0) * 1000),
    }
