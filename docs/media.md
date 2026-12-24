# Media assets

Real app screens captured on an Android emulator with synthetic data.

All files sit under `public/media/`. The manifest is `public/media/manifest.json`. Paths there are relative to `public/`.

## Assets

| Key | File | Size |
| --- | --- | --- |
| `dashboard.clip` | `media/dashboard-clip.mp4` | 175 KB, 720x1600, H.264, yuv420p, 10.7 s, silent |
| `dashboard.poster` | `media/dashboard-poster.webp` | 1080x2400 |
| `dashboard.light` / `.dark` | `media/dashboard-{light,dark}.webp` | 1080x2400, Base theme, 70% |
| `theme.*.light` / `.dark` | `media/themes/theme-01..10-*.webp` | 10 themes x 2 modes, 1080x2400 |
| `dashboard.paused.*` | `media/dashboard-paused-{light,dark}.webp` | 1080x2400, paused state |
| `history.*` | `media/history-{light,dark}.webp` | 1080x2400, 30 day view |
| `summary.*` | `media/summary-{light,dark}.webp` | 1080x2400 |

Base light and dark are the `dashboard-*` files. The manifest `themes` array maps all 11 palettes.

## What is real

- Screens are the app's own composables: `SessionScreen`, `HistoryScreen`, `SummaryScreen`.
- Real theme palettes from `ThemePalettes`, real fonts, icons, and artwork.
- Real Android rendering on a 1080x2400 emulator at 420 dpi.

## What is fake

- Treadmill status: FTMS, connected, running, 5.4 km/h, 2.5% incline, 1234.5 m, 812 steps, 47 kcal, device "Fake session review".
- Dashboard stills use the harness start of 2520 s (42:00, 70%).
- Clip first frame shows 42:01 (2521 s). Clip last frame shows 42:12 (2532 s).
- Poster shows 42:04 (2524 s), speed 7.0, incline 4, 827 steps.
- Manifest elapsed fields match those visible timers.
- The clip scripts speed and incline changes every 2 s (5.4 to 7.0 km/h, 2.5 to 4.0%). Steps and distance tick too.
- History has 23 synthetic entries. Summary uses 42:00, 4.52 km, 5120 steps, 268 kcal, 6.4 km/h.
- Status bar is emulator demo mode: 12:00, full bars, 100% battery. It is not app UI.

## Harness

Uncommitted debug files live in the app worktree `The-Treadmill-App-wt-showcase`:

- `composeApp/src/androidDebug/kotlin/app/treadcontrol/CaptureActivity.kt`
- `composeApp/src/debug/AndroidManifest.xml`

`CaptureActivity` renders one screen per intent. Extras: `screen` (session, summary, history), `theme` (0 to 10), `night` (boolean), `elapsed`, `paused`, `scripted`, `speed`, `incline`, `steps`. It saves the theme choice before composing so Summary and History pick it up.

Summary renders with `SummaryScreen` and the fake `RunSummary`. History renders `HistoryScreen` with an in-memory `HistoryStore`. Dashboard renders `SessionScreen` with `SessionTimerOrder.Ascending` and updates a fake status state on callbacks.

## Capture commands

```sh
cd "The-Treadmill-App-wt-showcase"
./gradlew :composeApp:assembleDebug
adb -s emulator-5554 install -r composeApp/build/outputs/apk/debug/composeApp-debug.apk

# Dashboard dark, 70%
adb -s emulator-5554 shell am start -n app.treadcontrol/.CaptureActivity \
  --es screen session --ei theme 0 --ez night true --ei elapsed 2520

# Theme light pair (index 5, Cluster)
adb -s emulator-5554 shell am start -n app.treadcontrol/.CaptureActivity \
  --es screen session --ei theme 5 --ez night false --ei elapsed 2520

# Summary and History (theme comes from saved choice: theme 0, night false shown)
adb -s emulator-5554 shell am start -n app.treadcontrol/.CaptureActivity \
  --es screen summary --ei theme 0 --ez night false
adb -s emulator-5554 shell am start -n app.treadcontrol/.CaptureActivity \
  --es screen history --ei theme 0 --ez night false

# Still
adb -s emulator-5554 exec-out screencap -p > shot.png
cwebp -q 84 -m 6 shot.png -o shot.webp

# Poster (settled Base dark frame)
adb -s emulator-5554 shell am start -n app.treadcontrol/.CaptureActivity \
  --es screen session --ei theme 0 --ez night true --ei elapsed 2524 \
  --ed speed 7.0 --ed incline 4.0 --ei steps 827
adb -s emulator-5554 exec-out screencap -p > poster.png
cwebp -q 86 poster.png -o dashboard-poster.webp

# Clip
adb -s emulator-5554 shell am start -n app.treadcontrol/.CaptureActivity \
  --es screen session --ei theme 0 --ez night true --ei elapsed 2520 --ez scripted true
adb -s emulator-5554 shell screenrecord --size 1080x2400 --bit-rate 8000000 --time-limit 11 /sdcard/tread.mp4
adb -s emulator-5554 pull /sdcard/tread.mp4 raw.mp4
ffmpeg -i raw.mp4 -vf "fps=30,scale=720:1600:flags=lanczos,format=yuv420p" \
  -c:v libx264 -preset slow -crf 21 -profile:v high -level 4.0 -movflags +faststart -an dashboard-clip.mp4
ffmpeg -ss 3.5 -i raw.mp4 -frames:v 1 poster.png
cwebp -q 86 poster.png -o dashboard-poster.webp
```

The emulator ran in demo mode for a clean status bar. Reboot or `com.android.systemui.demo -e command exit` restores it.

## Checks

- Every file listed in the manifest exists and its byte size is recorded.
- All 11 light and 11 dark theme renders use their own palette.
- Palette check: the accent button and background gradient match `ThemePalettes.kt` dark values.
- All 22 theme files have unique SHA-256 hashes.

## Notes and gaps

- Clip resolution is 720x1600 to stay under 1.5 MB.
- Poster is a settled 1080x2400 harness still at 42:04, not a clip frame.
- The paused capture is the in-app paused dashboard. The system overlay window was not captured.
- History dates and times follow the emulator clock on capture day (2026-12-25).
- No Bluetooth, treadmill, location, or personal data was used.
