<div align="center">

<img src="assets/01-logo.svg" alt="ECHORIPEN Logo" width="120" />

# ECHORIPEN

**Development of an IoT Framework for Acoustic-based Durian (*Durio zibethinus*) Ripeness Assessment**

Offline-first mobile application prototype for acoustic durian ripeness classification — designed as a companion interface for a Raspberry Pi-powered calibrated tapping machine.

<br />

<img src="assets/04-dashboard-hero.svg" alt="ECHORIPEN Hero Composition" width="280" />

</div>

---

## Project Status

| Phase | Deliverable | Status |
| :--- | :--- | :--- |
| **Phase 1** | Complete self-contained HTML5 / CSS3 / Vanilla JS Prototype (`prototype/index.html`) | **Complete** |
| **Phase 2** | Production Expo SDK 58 React Native + TypeScript + RPi 4 Local Wi-Fi Bridge | **Complete** |

---

## Visual & Design System

ECHORIPEN uses a **monochrome black-and-white-first** interface paired with **high-contrast green accents**, locally bundled **Plus Jakarta Sans** typography, and a unified 19-asset flat geometric vector illustration system (`assets/`).

| Role | Light Theme | Dark Theme |
| :--- | :--- | :--- |
| **Canvas** | `#F4F4F2` | `#090A09` |
| **Surface** | `#FFFFFF` | `#141614` |
| **Primary Ink** | `#0A0A0A` | `#F5F5F3` |
| **Primary Accent** | `#B6F442` | `#B6F442` |
| **Signal Green** | `#16A34A` | `#4ADE80` |

---

## Ripeness Classifications

The acoustic classifier outputs three supported ripeness classes. Invalid or weak recordings are handled as signal errors rather than a fourth class.

<table>
  <tr>
    <td align="center" width="33%">
      <img src="assets/05-unripe.svg" alt="Unripe" width="110" /><br />
      <strong>Unripe</strong><br />
      <sub><em>Hilaw</em></sub><br /><br />
      <code>#3B82F6</code><br />
      <sub>Allow further ripening.</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/06-ripe.svg" alt="Ripe" width="110" /><br />
      <strong>Ripe</strong><br />
      <sub><em>Hinog</em></sub><br /><br />
      <code>#22C55E</code><br />
      <sub>Prioritize for sale or consumption.</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/07-overripe.svg" alt="Overripe" width="110" /><br />
      <strong>Overripe</strong><br />
      <sub><em>Overhinog</em></sub><br /><br />
      <code>#F97316</code><br />
      <sub>Inspect further and prioritize immediate handling.</sub>
    </td>
  </tr>
</table>

---

## Assessment Workflow

<table>
  <tr>
    <td align="center" width="25%">
      <img src="assets/08-acoustic-assessment.svg" alt="Setup" width="84" /><br />
      <strong>1. Setup</strong><br />
      <sub>Auto-generated ID &amp; optional batch</sub>
    </td>
    <td align="center" width="25%">
      <img src="assets/09-recording.svg" alt="Record" width="84" /><br />
      <strong>2. Record</strong><br />
      <sub>Live mic capture &amp; waveform</sub>
    </td>
    <td align="center" width="25%">
      <img src="assets/10-processing.svg" alt="Analyze" width="84" /><br />
      <strong>3. Analyze</strong><br />
      <sub>MFCC extraction &amp; inference</sub>
    </td>
    <td align="center" width="25%">
      <img src="assets/12-assessment-success.svg" alt="Save" width="84" /><br />
      <strong>4. Save</strong><br />
      <sub>Local storage &amp; batch updates</sub>
    </td>
  </tr>
</table>

```mermaid
flowchart TD
    A([Launch ECHORIPEN Mobile App]) --> B[Connect to RPi 4 Local Wi-Fi]
    B --> C{RPi 4 Connected?}
    C -->|No| D[Prompt RPi 4 Wi-Fi Setup]
    D --> B
    C -->|Yes| E[Add Durian & Optional Batch]
    E --> F[Place Durian in Controlled Chamber]
    F --> G[Start Recording Session]

    subgraph RPI ["Raspberry Pi 4 (Local Wi-Fi Server)"]
        H[Chamber Microphone Captures Tap]
        I[Stream Live Audio to Mobile App]
        J[Validate Audio Signal]
        K[Extract 40 MFCCs · 22,050 Hz · 128 Frames]
        L[Run echoripen_model.tflite]
    end

    G --> H
    H --> I
    I --> M[Mobile App Plays & Visualizes Live Audio]
    M --> N[Stop Recording]
    N --> J
    J -->|Invalid / Weak| O[Display Signal Error & Retry]
    O --> G
    J -->|Valid| K
    K --> L
    L --> P[Send Classification, Scores & Audio over Wi-Fi]
    P --> Q[Display Result: Unripe / Ripe / Overripe]
    Q --> R[Save Locally to History & Batches]
```

> **Note:** Phase 1 uses clearly labeled **demonstration simulation** in the browser. In Phase 2, the mobile app connects directly to the Raspberry Pi 4's local Wi-Fi hotspot (`192.168.4.1`) for real-time chamber audio streaming and on-Pi TensorFlow Lite inference.

---

## Complete Screen Inventory (S01 – S19)

| ID | Screen | Purpose |
| :--- | :--- | :--- |
| **S01** | Dashboard | Hero action, totals, donut distribution, Day/Week/Month trend chart, active batch, recent records |
| **S02** | Add Durian | Auto-generated Durian ID, optional active batch assignment, microphone readiness check |
| **S03** | Audio Recording | Fullscreen live capture, tabular timer, Web Audio waveform, input level meter, error/weak-signal states |
| **S04** | Audio Processing | 5-stage processing pipeline indicator with animated acoustic motif |
| **S05** | Assessment Result | Classification hero, local terminology, confidence bar, 3-class score breakdown, audio playback |
| **S06** | Assessment Saved | Storage confirmation with quick actions to add another durian or view details |
| **S07** | Assessment History | Searchable, filterable, sortable history with CSV export and empty/no-result states |
| **S08** | Assessment Details | Historical record viewer with audio playback, single-record CSV export, and delete confirmation |
| **S09** | Batch List | Searchable batch directory with Active, Completed, and Archived status filters |
| **S10** | Create Batch | Validated batch creation form with auto-generated Batch ID and optional target quantity |
| **S11** | Edit Batch | Update batch metadata while preserving ID, creation date, and linked assessments |
| **S12** | Batch Details | Batch hero, progress bar, ripeness breakdown, associated records, Complete/Reopen/Archive actions |
| **S13** | Reports | Date-range and batch-filtered analytics, distribution charts, CSV export, and print layout |
| **S14** | Settings | Light/Dark/System theme switcher, audio, model, data management, and onboarding replay |
| **S15** | Audio Configuration | Live microphone input level test, clipping detection, and recording specifications |
| **S16** | Model Information | Bundled model metadata, demonstration status, and preprocessing specifications |
| **S17** | Data Management | Local storage usage overview, JSON backup & restore, demo data cleanup, and clear history |
| **S18** | About | Project identity, research title, and offline-first operational summary |
| **S19** | More Menu | Quick navigation hub for Reports, Settings, and About |

---

## Acoustic Model Specifications (Production Target)

| Parameter | Value |
| :--- | :--- |
| **Model Format** | TensorFlow Lite (`echoripen_model.tflite`) |
| **Architecture** | MFCC-based Convolutional Neural Network (CNN) |
| **Audio Channels** | Mono |
| **Sample Rate** | `22,050 Hz` |
| **MFCC Coefficients** | `40` |
| **FFT Size** | `2,048` |
| **Hop Length** | `512` |
| **Feature Frames** | `128` (`1 x 40 x 128 x 1` input tensor) |
| **Output Classes** | `3` (`["overripe", "ripe", "unripe"]`) |

---

## Illustration Library (`assets/`)

All 19 original flat geometric SVG assets are stored locally in `assets/` for 100% offline rendering.

<table>
  <tr>
    <td align="center"><img src="assets/02-whole-durian.svg" width="56" /><br /><sub>02 Whole</sub></td>
    <td align="center"><img src="assets/03-open-durian.svg" width="56" /><br /><sub>03 Open</sub></td>
    <td align="center"><img src="assets/11-batch.svg" width="56" /><br /><sub>11 Batch</sub></td>
    <td align="center"><img src="assets/16-recording-error.svg" width="56" /><br /><sub>16 Error</sub></td>
    <td align="center"><img src="assets/17-microphone-permission.svg" width="56" /><br /><sub>17 Mic</sub></td>
    <td align="center"><img src="assets/18-data-backup.svg" width="56" /><br /><sub>18 Backup</sub></td>
  </tr>
</table>

---

## Running Locally

### Phase 1 — HTML Prototype
1. Keep `prototype/index.html` and the `assets/` folder in the repository.
2. Open `prototype/index.html` directly in a modern browser, or run `npx serve .`.

### Phase 2 — Expo React Native App (SDK 58)
```powershell
npm install --legacy-peer-deps
npx expo start -c
```
Scan the QR code with **Expo Go** on iOS or Android.

### Raspberry Pi 4 Local Wi-Fi Bridge
```bash
cd rpi-bridge
pip install fastapi uvicorn sounddevice librosa numpy tflite-runtime
uvicorn server:app --host 0.0.0.0 --port 8000
```
Connect your phone to the RPi 4 Wi-Fi hotspot (`192.168.4.1:8000`). When the app detects `/health`, **Demo Mode automatically turns OFF**.

---

## Project Members

- **Cagadas, Frank G.**
- **Cuizon, Neo Mars**
- **Jumalon, Robert Keith**
- **Oani, Louie Jay T.**

---

<div align="center">
  <img src="assets/19-about.svg" alt="ECHORIPEN" width="140" /><br />
  <sub>ECHORIPEN — Offline-First Acoustic Durian Ripeness Assessment</sub>
</div>


a
