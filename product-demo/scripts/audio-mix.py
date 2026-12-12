"""Mixes VO clips, 108 BPM instrumental electronic score, cinematic swooshes, and tactile SFX -> 48kHz stereo WAV + SRT + captions.json."""
import json
import subprocess
import wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
VO_DIR = ROOT / "public" / "audio" / "vo"
OUT_WAV = ROOT / "public" / "audio" / "master-mix.wav"
OUT_SRT = ROOT / "out" / "ECHORIPEN-Subtitles.srt"
OUT_CAPTIONS = ROOT / "src" / "captions.json"

SR = 48000
TOTAL_SECS = 150.0
TOTAL_SAMPLES = int(TOTAL_SECS * SR)

SCENE_BOUNDARIES = [0.0, 7.0, 15.0, 23.0, 33.0, 44.0, 54.0, 70.0, 80.0, 92.0, 102.0, 113.0, 124.0, 135.0, 144.0]
TAP_TIMES = [1.8, 56.2, 56.8, 57.4, 148.2]
UI_CLICK_TIMES = [46.8, 53.6, 99.25, 116.8, 138.56, 141.0]
CHIME_TIMES = [80.4, 92.4]


def load_pcm(path: Path) -> np.ndarray:
    """Decode any audio file to float32 stereo 48kHz via ffmpeg."""
    cmd = ["ffmpeg", "-y", "-i", str(path), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"]
    res = subprocess.run(cmd, capture_output=True, check=True)
    arr = np.frombuffer(res.stdout, dtype=np.float32)
    return arr.reshape(-1, 2)


def trim_silence(arr: np.ndarray, thresh: float = 0.008) -> np.ndarray:
    mag = np.max(np.abs(arr), axis=1)
    idx = np.where(mag > thresh)[0]
    if len(idx) == 0:
        return arr
    s = max(0, int(idx[0]) - int(0.03 * SR))
    e = min(len(arr), int(idx[-1]) + int(0.05 * SR))
    return arr[s:e]


def time_stretch_ffmpeg(in_path: Path, ratio: float, out_path: Path):
    ratio = max(1.0, min(1.32, ratio))
    cmd = [
        "ffmpeg", "-y", "-i", str(in_path),
        "-af", f"silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB,atempo={ratio:.4f}",
        "-ar", str(SR), "-ac", "2", str(out_path)
    ]
    subprocess.run(cmd, capture_output=True, check=True)


def synth_score() -> np.ndarray:
    """108 BPM warm Keynote electronic score: stereo pads, soft bass pulse, subtle pluck, minimal percussion."""
    t = np.arange(TOTAL_SAMPLES, dtype=np.float32) / SR
    beat_hz = 108.0 / 60.0
    beat = t * beat_hz
    bar = beat / 4.0

    # Warm chord progression (F#m7 - Dmaj7 - A - E) in Hz
    chords = [
        (185.00, 220.00, 277.18, 329.63),
        (146.83, 220.00, 277.18, 369.99),
        (220.00, 277.18, 329.63, 440.00),
        (164.81, 207.65, 246.94, 329.63),
    ]
    basses = [92.50, 73.42, 110.00, 82.41]

    pad_l = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
    pad_r = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
    bass = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
    pluck = np.zeros(TOTAL_SAMPLES, dtype=np.float32)

    bar_idx = np.floor(bar).astype(np.int32) % 4
    for ci in range(4):
        mask = (bar_idx == ci)
        tm = t[mask]
        pl = np.zeros_like(tm)
        pr = np.zeros_like(tm)
        for ni, freq in enumerate(chords[ci]):
            det = 1.0 + (ni - 1.5) * 0.0018
            pl += np.sin(2 * np.pi * freq * det * tm) * (0.22 if ni < 2 else 0.14)
            pr += np.sin(2 * np.pi * freq / det * tm) * (0.22 if ni < 2 else 0.14)
        pad_l[mask] = pl
        pad_r[mask] = pr

        # Soft sub-bass pulse on 8th notes
        sub_phase = (beat[mask] * 2.0) % 1.0
        b_env = np.exp(-sub_phase * 4.5) * (0.65 + 0.35 * np.sin(2 * np.pi * 0.25 * tm))
        bass[mask] = (np.sin(2 * np.pi * basses[ci] * tm) + 0.25 * np.sin(4 * np.pi * basses[ci] * tm)) * b_env * 0.26

        # Subtle rhythmic pluck on 16th/8th grid
        step = np.floor(beat[mask] * 2.0).astype(np.int32) % 4
        p_phase = (beat[mask] * 2.0) % 1.0
        p_env = np.exp(-p_phase * 11.0)
        p_freq = np.array(chords[ci])[step] * 2.0
        pluck[mask] = np.sin(2 * np.pi * p_freq * tm) * p_env * 0.085

    # Minimal soft kick & shaker hat
    k_phase = beat % 1.0
    kick_freq = 44.0 + 95.0 * np.exp(-k_phase * 28.0)
    kick = np.sin(2 * np.pi * kick_freq * k_phase) * np.exp(-k_phase * 9.0) * 0.22

    rng = np.random.default_rng(42)
    noise = rng.normal(0, 1, TOTAL_SAMPLES).astype(np.float32)
    h_phase = (beat * 2.0 + 0.5) % 1.0
    hat = noise * np.exp(-h_phase * 35.0) * 0.025

    # Overall arc & resolution fade
    master_env = np.clip(t / 1.5, 0.0, 1.0) * np.clip((TOTAL_SECS - t) / 2.2, 0.0, 1.0)
    l = (pad_l * 0.22 + bass + pluck * 0.85 + kick + hat) * master_env
    r = (pad_r * 0.22 + bass + pluck * 1.10 + kick - hat * 0.8) * master_env
    return np.stack([l, r], axis=1).astype(np.float32)


def add_swoosh(buf: np.ndarray, t_sec: float, gain: float = 0.22):
    dur = 0.42
    n = int(dur * SR)
    s0 = max(0, int((t_sec - 0.14) * SR))
    if s0 + n >= len(buf):
        return
    tt = np.arange(n, dtype=np.float32) / SR
    env = np.sin(np.pi * tt / dur) ** 1.6
    rng = np.random.default_rng(int(t_sec * 100) + 7)
    w = rng.normal(0, 1, n).astype(np.float32)
    # Simple resonant sweep
    fc = 280.0 + 1600.0 * (tt / dur)
    air = w * np.sin(2 * np.pi * fc * tt * 0.15) * env * gain * 0.5
    sub = np.sin(2 * np.pi * (62.0 - 24.0 * (tt / dur)) * tt) * np.exp(-tt * 7.0) * gain * 0.8
    sig = air + sub
    buf[s0:s0 + n, 0] += sig
    buf[s0:s0 + n, 1] += sig * 0.95


def add_durian_tap(buf: np.ndarray, t_sec: float, gain: float = 0.42):
    dur = 0.28
    n = int(dur * SR)
    s0 = max(0, int(t_sec * SR))
    if s0 + n >= len(buf):
        return
    tt = np.arange(n, dtype=np.float32) / SR
    body = (
        np.sin(2 * np.pi * 195.0 * tt) * np.exp(-tt * 22.0) * 0.7
        + np.sin(2 * np.pi * 365.0 * tt) * np.exp(-tt * 34.0) * 0.35
        + np.sin(2 * np.pi * 112.0 * tt) * np.exp(-tt * 16.0) * 0.5
    ) * gain
    buf[s0:s0 + n, 0] += body
    buf[s0:s0 + n, 1] += body


def add_ui_click(buf: np.ndarray, t_sec: float, gain: float = 0.16):
    dur = 0.045
    n = int(dur * SR)
    s0 = max(0, int(t_sec * SR))
    if s0 + n >= len(buf):
        return
    tt = np.arange(n, dtype=np.float32) / SR
    sig = np.sin(2 * np.pi * 1450.0 * tt) * np.exp(-tt * 95.0) * gain
    buf[s0:s0 + n, 0] += sig
    buf[s0:s0 + n, 1] += sig


def add_chime(buf: np.ndarray, t_sec: float, gain: float = 0.18):
    dur = 0.65
    n = int(dur * SR)
    s0 = max(0, int(t_sec * SR))
    if s0 + n >= len(buf):
        return
    tt = np.arange(n, dtype=np.float32) / SR
    sig = (
        np.sin(2 * np.pi * 659.25 * tt) * np.exp(-tt * 5.5) * 0.5
        + np.sin(2 * np.pi * 880.00 * tt) * np.exp(-np.maximum(0, tt - 0.06) * 5.5) * (tt > 0.06) * 0.5
    ) * gain
    buf[s0:s0 + n, 0] += sig
    buf[s0:s0 + n, 1] += sig


def fmt_srt(sec: float) -> str:
    ms = int(round(sec * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main():
    manifest = json.loads((VO_DIR / "manifest.json").read_text(encoding="utf-8"))
    music = synth_score()
    vo_bus = np.zeros((TOTAL_SAMPLES, 2), dtype=np.float32)
    duck_mask = np.ones(TOTAL_SAMPLES, dtype=np.float32)
    sfx_bus = np.zeros((TOTAL_SAMPLES, 2), dtype=np.float32)

    captions = []
    srt_lines = []

    for idx, item in enumerate(manifest):
        st = float(item["start"])
        en = float(item["end"])
        win = en - st - 0.30
        mp3 = Path(item["file"])
        pcm = trim_silence(load_pcm(mp3))
        dur = len(pcm) / SR
        if dur > win and win > 1.0:
            stretched = VO_DIR / f"{item['id']}_fit.wav"
            time_stretch_ffmpeg(mp3, (dur / win) * 1.02, stretched)
            pcm = trim_silence(load_pcm(stretched))
            dur = len(pcm) / SR

        lead_in = 0.16
        t0 = st + lead_in
        s0 = int(t0 * SR)
        s1 = min(TOTAL_SAMPLES, s0 + len(pcm))
        n = s1 - s0
        vo_bus[s0:s1] += pcm[:n] * 0.92

        # Smooth duck envelope around VO
        d0 = max(0, s0 - int(0.18 * SR))
        d1 = min(TOTAL_SAMPLES, s1 + int(0.22 * SR))
        duck_mask[d0:d1] = np.minimum(duck_mask[d0:d1], 0.14)  # ~ -17dB music duck

        captions.append({
            "id": item["id"],
            "start": round(t0, 3),
            "end": round(t0 + n / SR, 3),
            "text": item["text"],
        })
        srt_lines.append(f"{idx + 1}\n{fmt_srt(t0)} --> {fmt_srt(t0 + n / SR)}\n{item['text']}\n")

    # Smooth ducking curve
    kernel = np.ones(int(0.12 * SR), dtype=np.float32) / int(0.12 * SR)
    duck_smooth = np.convolve(duck_mask, kernel, mode="same")
    music_ducked = music * duck_smooth[:, None]

    for bt in SCENE_BOUNDARIES[1:]:
        add_swoosh(sfx_bus, bt)
    for tt in TAP_TIMES:
        add_durian_tap(sfx_bus, tt)
    for ct in UI_CLICK_TIMES:
        add_ui_click(sfx_bus, ct)
    for cht in CHIME_TIMES:
        add_chime(sfx_bus, cht)

    raw_mix = np.clip(music_ducked + vo_bus + sfx_bus, -0.98, 0.98)
    raw_wav = VO_DIR / "raw-mix.wav"
    pcm16 = (raw_mix * 32767.0).astype(np.int16)
    with wave.open(str(raw_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm16.tobytes())

    # Master via FFmpeg loudnorm
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(raw_wav), "-af", "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), "-ac", "2", str(OUT_WAV)],
        capture_output=True,
        check=True,
    )

    OUT_SRT.write_text("\n".join(srt_lines), encoding="utf-8")
    OUT_CAPTIONS.write_text(json.dumps(captions, indent=2), encoding="utf-8")
    print(f"Master audio: {OUT_WAV} ({TOTAL_SECS}s)")
    print(f"Subtitles: {OUT_SRT} ({len(captions)} entries)")


if __name__ == "__main__":
    main()
