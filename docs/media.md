# Media assets

Real Walk screens. Refreshed dashboard and theme stills come from Compose Preview renders; the remaining stills, clip, and poster were captured from an Android emulator with synthetic data.

All files sit under `public/media/`. The manifest is `public/media/manifest.json`. Paths there are relative to `public/`.

## Assets

| Key | File | Source | Size |
| --- | --- | --- | --- |
| `dashboard.clip` | `media/dashboard-clip.mp4` | Emulator capture | 207 KB, 720x1600, H.264, yuv420p, 30 fps, 4.47 s, silent, Dashboard dark |
| `dashboard.poster` | `media/dashboard-poster.webp` | Emulator capture | 720x1600, Dashboard dark, 00:17:54 |
| `dashboard.light` / `.dark` | `media/dashboard-{light,dark}.webp` | Compose Preview | 1080x2400, Base theme, running session |
| `theme.*.light` / `.dark` | `media/themes/theme-01..10-*.webp` | Compose Preview | 10 themes x 2 modes, 1080x2400, running session |
| `dashboard.paused.*` | `media/dashboard-paused-{light,dark}.webp` | Emulator capture | 1080x2400, paused state |
| `history.*` | `media/history-{light,dark}.webp` | Emulator capture | 1080x2400, 30 day view |
| `summary.*` | `media/summary-{light,dark}.webp` | Emulator capture | 1080x2400 |

Base light and dark are the `dashboard-*` files. The manifest `themes` array maps all 11 palettes. Refreshed stills were rendered from Compose Preview references at 1082x2402 and resized to 1080x2400.

## What is real

- Real Walk screens and real app theme palettes.
- Real app fonts, icons, and artwork.
- Real Compose Preview renders from the current app source for the Base dashboard and the 10 non-Base themes.
- Real Android emulator rendering for the paused, history, and summary captures, plus the clip and poster.
- Real session timer behavior in the clip: continuous seconds wheel and tap-to-toggle between Descending and Ascending orders.

## What is fake

- Treadmill status is synthetic in every asset.
- Compose Preview stills (Base dashboard and 10 theme pairs) show a running session with elapsed 372 s, countdown 53:48 of 60 minutes, 5.4 km/h, 2.5% incline, 1234.5 m, 812 steps, 47 kcal, and device Treadmill-UM-0417AA.
- Paused device captures show 42:00 and 812 steps.
- History device captures have 23 synthetic entries. Summary device captures use 42:00, 4.52 km, 5120 steps, 268 kcal, and 6.4 km/h.
- Clip starts at session elapsed 2521 in Descending order, showing the one hour goal countdown near 00:17:59. Seconds roll continuously on every frame and the status values stay constant.
- Clip timeline: 0.0 to about 0.95 s Descending 00:17:59 to 00:17:58; tap at about 0.95 s switches to Ascending, elapsed 00:42:02 to 00:42:04; tap at about 2.9 s switches back to Descending, 00:17:55 to 00:17:54; clip ends at visible 00:17:54 (elapsed field 2526 s).
- Poster is the clip frame at 4.2 s showing Descending timer 00:17:54, speed 5.4, incline 2.5, 812 steps.
- Manifest elapsed and display fields match the clip timers.
- Emulator device captures show the demo mode status bar (12:00, full bars, 100% battery). It is not app UI. Compose Preview renders show only the app UI. The clip hides system bars and fills the frame edge to edge.

## Capture notes

- The Base dashboard and 10 non-Base theme stills were rendered from Compose Preview references in `composeApp/src/debug/screenshotTest/reference/app/treadcontrol/ui` and resized to 1080x2400 WebP at quality 92.
- Paused, history, and summary stills were captured from a local debug build on an Android emulator, then exported with `adb exec-out screencap -p` and converted to WebP with `cwebp`.
- The clip was recorded on the same emulator class. The emulator display was set to 720x1600 at 280 dpi, the same layout as 1080x2400 at 420 dpi, so the screen recorder could capture near 60 fps without dropped frames. The final clip is native 720x1600.
- The debug-only capture harness mirrors `SessionRoute` and feeds `continuousLocalSeconds` into `SessionScreen`, starts timer order at Descending, and toggles order in memory with `SessionTimerPolicy.next` without persisting a preference.
- Harness launch: `am start -n app.treadcontrol/.CaptureActivity --es screen session --ei theme 9 --ez night true --ei elapsed 2520 --ez scripted false --ed speed 5.4 --ed incline 2.5 --ei steps 812`.
- System bars were hidden through the debug harness immersive mode. Timer taps were real touch input on the top timer display; the emulator show touches overlay was not captured by screenrecord, so the visible pressed scale and the timer order crossfade carry the tap.
- The continuous seconds tens wheel renders an unambiguous tens digit only in the early half of each ten second cycle in Ascending order and the late half in Descending order. The clip window stays inside the overlapping clear span so every visible digit matches the elapsed time in both orders. That is why the clip is 4.47 s.
- Raw capture was trimmed, then resampled to 30 fps from the near 60 fps emulator recording. Every consecutive frame changes in the timer area with no duplicate holds.
- Encode step for the clip:

```sh
ffmpeg -i raw.mp4 -map 0:v:0 -an -dn \
  -vf "trim=start=0.30:end=4.75,setpts=PTS-STARTPTS,fps=30" \
  -r 30 -c:v libx264 -preset slow -crf 18 -profile:v high -level 4.0 -movflags +faststart dashboard-clip.mp4
```

- Poster was extracted from the same raw capture at 4.50 s (4.20 s in the trimmed clip) and converted with `cwebp -q 86 -m 6`.

## Checks

- Every file listed in the manifest exists and its byte size is recorded.
- Clip check: 720x1600, H.264 High, yuv420p, 30 fps, 4.47 s (134 frames), one video stream, no audio, fast start enabled.
- Timer frame check: all 133 consecutive frame pairs differ in the timer area, minimum luma difference 0.31, zero duplicate holds.
- All 11 light and 11 dark theme renders use their own palette.
- Palette check: each Compose Preview theme render matches its app palette values.
- All 20 non-Base theme files have unique SHA-256 hashes.

## Notes and gaps

- Clip resolution is 720x1600 to stay under 1.5 MB. The clip and poster show the app before the 0.21 running header change.
- Paused, history, and summary stills are emulator device captures and are not part of the 0.21 Compose Preview refresh.
- The paused capture is the in-app paused dashboard. The system overlay window was not captured.
- History dates and times follow the emulator clock on capture day (2026-12-25). Compose Preview history entries are relative to render time.
- No Bluetooth, treadmill, location, or personal data was used.
