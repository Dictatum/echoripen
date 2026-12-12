"""Generate per-scene neural voice-over clips using edge-tts with bounded concurrency and caching."""
import asyncio
import json
import re
from pathlib import Path
import edge_tts

VOICE = "en-US-AndrewMultilingualNeural"
RATE = "+6%"

SCENES = [
    ("01_intro", 0.0, 7.0, "Determining durian ripeness is not always easy. But sound offers another way to assess it."),
    ("02_reveal", 7.0, 15.0, "ECHORIPEN combines acoustic technology, connected hardware, and a simple mobile experience for durian ripeness assessment."),
    ("03_classes", 15.0, 23.0, "Identify three ripeness stages: unripe, ripe, and overripe."),
    ("04_dashboard", 23.0, 33.0, "Access assessments, ripeness statistics, batch progress, and recent activity from one organized dashboard."),
    ("05_hardware", 33.0, 44.0, "The Raspberry Pi connects the acoustic assessment hardware to the mobile application through a local wireless network."),
    ("06_add", 44.0, 54.0, "Add a durian, assign it to a batch if needed, and begin an automatic assessment."),
    ("07_intelligence", 54.0, 70.0, "The system is designed to capture acoustic signals from controlled tapping. These signals are transformed into acoustic features and analyzed by a TensorFlow Lite neural network to estimate ripeness."),
    ("08_processing", 70.0, 80.0, "ECHORIPEN guides the assessment through audio capture, signal validation, feature extraction, and classification."),
    ("09_result", 80.0, 92.0, "View the predicted ripeness stage, classification confidence, score breakdown, and suggested handling action."),
    ("10_history", 92.0, 102.0, "Save assessment results locally, search previous records, and review individual assessment details."),
    ("11_batches", 102.0, 113.0, "Organize individual assessments into batches and monitor progress and ripeness distribution across each collection."),
    ("12_reports", 113.0, 124.0, "Use date filters to compare assessment counts and see the ripeness breakdown for each period."),
    ("13_diagnostics", 124.0, 135.0, "Built-in diagnostics, operating modes, and system settings provide access to connectivity checks, hardware status, and model information."),
    ("14_offline", 135.0, 144.0, "Keep records locally, manage stored data, and personalize the application without relying on public internet access."),
    ("15_finale", 144.0, 150.0, "ECHORIPEN. Hear the difference. Know the ripeness."),
]

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "audio" / "vo"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def apply_pronunciation(text: str) -> str:
    # Ensure natural Echo Ripen pronunciation
    text = re.sub(r"\bECHORIPEN\b", "Echo Ripen", text, flags=re.IGNORECASE)
    return text


async def synth_one(sem: asyncio.Semaphore, sid: str, start: float, end: float, text: str):
    out_mp3 = OUT_DIR / f"{sid}.mp3"
    spoken = apply_pronunciation(text)
    if out_mp3.exists() and out_mp3.stat().st_size > 1000:
        return {"id": sid, "start": start, "end": end, "text": text, "file": str(out_mp3), "cached": True}
    async with sem:
        for attempt in range(3):
            try:
                comm = edge_tts.Communicate(spoken, VOICE, rate=RATE)
                await comm.save(str(out_mp3))
                return {"id": sid, "start": start, "end": end, "text": text, "file": str(out_mp3), "cached": False}
            except Exception as exc:
                if attempt == 2:
                    raise RuntimeError(f"Failed TTS for {sid}: {exc}") from exc
                await asyncio.sleep(1.0 * (attempt + 1))


async def main():
    sem = asyncio.Semaphore(4)
    tasks = [synth_one(sem, sid, st, en, tx) for sid, st, en, tx in SCENES]
    results = await asyncio.gather(*tasks)
    manifest = OUT_DIR / "manifest.json"
    manifest.write_text(json.dumps(results, indent=2), encoding="utf-8")
    print(f"Generated/cached {len(results)} voice clips in {OUT_DIR}")


if __name__ == "__main__":
    asyncio.run(main())
