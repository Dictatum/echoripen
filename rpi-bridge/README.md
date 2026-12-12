# Update the Raspberry Pi 4 bridge

Copy the bridge update archive from Windows to the Pi over SSH. Replace the example SSH login with your Pi login and address.

```powershell
scp .\apk\ECHORIPEN-Pi-Bridge.zip pi@10.42.0.1:/tmp/
ssh pi@10.42.0.1
```

On the Pi, update the existing service directory. The commands also work when the service runs from the separate `pi-lcd` checkout.

```bash
set -e
bridge_dir="$(systemctl show echoripen-bridge.service -p WorkingDirectory --value)"
test -n "$bridge_dir"
cd "$bridge_dir"
test -f hardware_config.json
test -x .venv/bin/python
update_dir="$(mktemp -d)"
python3 -m zipfile -e /tmp/ECHORIPEN-Pi-Bridge.zip "$update_dir"
.venv/bin/python -m pip install RPi.GPIO
sudo systemctl stop echoripen-bridge.service
cp -p hardware_config.json "hardware_config.json.$(date +%Y%m%d-%H%M%S).bak"
cp "$update_dir/"{hardware.py,hardware_test.py,server.py,install_rpi.sh} .
cp "$update_dir/hardware_config.json" hardware_config.defaults.json
python3 - <<'PY'
import json
from pathlib import Path

path = Path("hardware_config.json")
config = json.loads(path.read_text())
defaults = json.loads(Path("hardware_config.defaults.json").read_text())
for key in ("microphone", "stepper"):
    config[key] = {**defaults[key], **config.get(key, {})}
config.setdefault("min_tap_ratio", defaults["min_tap_ratio"])
if config.get("min_signal_peak", 0.01) == 0.01:
    config["min_signal_peak"] = defaults["min_signal_peak"]
path.write_text(json.dumps(config, indent=2) + "\n")
PY
sudo systemctl start echoripen-bridge.service
curl -fsS --retry 8 --retry-connrefused http://127.0.0.1:8000/health | python3 -m json.tool
```

## Stepper test

This test supports a driver with STEP/PUL and DIR inputs. Verify the driver input wiring, its interface to the Pi, the mount, and arm clearance. Edit `hardware_config.json` and enter the verified BCM outputs under `stepper.step_pin` and `stepper.direction_pin`. Set `test_steps` to a small value for the initial test, then set `configured` and `mounted_and_safe` to `true`.

In **Diagnostics**, use **Retry Connection → Test Stepper Motor → Jog Motor**. The bridge sends the configured number of pulses each way. Confirm the motor and arm actually moved. **Stop All** cancels pulse generation. If you stop partway, check the arm position before retrying.

To run an isolated test directly on the Pi, stop the bridge first and restart it after the test.

```bash
(
  cd "$(systemctl show echoripen-bridge.service -p WorkingDirectory --value)"
  sudo systemctl stop echoripen-bridge.service
  trap 'sudo systemctl start echoripen-bridge.service' EXIT
  .venv/bin/python hardware_test.py --test stepper --allow-mechanical
)
```

## Check the Unripe result

Start an assessment and tap the durian during capture. The bridge rejects weak and steady recordings before boosting valid quiet taps to `microphone.target_peak` for inference. If the Pi selects the wrong input, run `arecord -l`, then set `microphone.device` to the verified PortAudio input index/name or an explicit ALSA input such as `alsa:plughw:CARD,DEV`. Use `microphone.channel` to select the known active channel when needed (zero-based). Run **Diagnostics → Chamber Microphone → Test** to check input levels.

Compare recordings of known ripe, unripe, and overripe fruit made in this chamber. The commands print all three model scores.

```bash
cd "$(systemctl show echoripen-bridge.service -p WorkingDirectory --value)"
.venv/bin/python hardware_test.py --test-wav /path/to/known-ripe.wav
.venv/bin/python hardware_test.py --test-wav /path/to/known-unripe.wav
.venv/bin/python hardware_test.py --test-wav /path/to/known-overripe.wav
journalctl -u echoripen-bridge.service -n 60 --no-pager
```

## Rebuild the Android APK

From the app checkout, with the Expo CLI signed in to the project account:

```powershell
eas build --platform android --profile preview
```
