# Media assets

Real Tread Control screens rendered on an Android emulator with synthetic data.

All files sit under `public/media/`. The manifest is `public/media/manifest.json`. Paths there are relative to `public/`.

## Assets

| Key | File | Size |
| --- | --- | --- |
| `dashboard.clip` | `media/dashboard-clip.mp4` | 403 KB, 720x1600, H.264, yuv420p, 30 fps, 14.0 s, silent, Dashboard dark |
| `dashboard.poster` | `media/dashboard-poster.webp` | 720x1600, Dashboard dark, 00:17:55 |
| `dashboard.light` / `.dark` | `media/dashboard-{light,dark}.webp` | 1080x2400, Base theme, 70% |
| `theme.*.light` / `.dark` | `media/themes/theme-01..10-*.webp` | 10 themes x 2 modes, 1080x2400 |
| `dashboard.paused.*` | `media/dashboard-paused-{light,dark}.webp` | 1080x2400, paused state |
| `history.*` | `media/history-{light,dark}.webp` | 1080x2400, 30 day view |
| `summary.*` | `media/summary-{light,dark}.webp` | 1080x2400 |

Base light and dark are the `dashboard-*` files. The manifest `themes` array maps all 11 palettes.

## What is real

- Real Tread Control screens and real app theme palettes.
- Real app fonts, icons, and artwork.
- Real Android emulator rendering at 1080x2400.
- Real session timer behavior from the latest app: continuous seconds wheel and tap-to-toggle between Descending and Ascending orders.

## What is fake

- Treadmill status: synthetic session data (connected, running, 5.4 km/h, 2.5% incline, 1234.5 m, 812 steps, 47 kcal).
- Dashboard stills use a start of 2520 s (42:00, 70%).
- Clip starts at session elapsed 2521 s in Descending order, showing the one hour goal countdown near 00:17:59. Seconds roll continuously on every frame.
- Clip timeline: 0 to about 4.2 s Descending countdown near 00:17:59 to 00:17:55; tap at about 4.25 s switches to Ascending, elapsed 00:42:06 to 00:42:10; tap at about 8.85 s switches back to Descending, 00:17:49 to 00:17:45; clip ends at session elapsed 2535 s.
- Poster is a clip capture frame at 3.55 s showing Descending timer 00:17:55, speed 7.0, incline 4, 824 steps.
- Manifest elapsed and display fields match those visible timers.
- The clip scripts speed and incline changes every 2 s (5.4 to 7.0 km/h, 2.5 to 4.0%). Steps and distance tick too.
- History has 23 synthetic entries. Summary uses 42:00, 4.52 km, 5120 steps, 268 kcal, 6.4 km/h.
- Stills show the emulator demo mode status bar (12:00, full bars, 100% battery). It is not app UI. The clip hides system bars and fills the frame edge to edge.

## Capture notes

- Stills were captured from a local debug build on an Android emulator, then exported with `adb exec-out screencap -p` and converted to WebP with `cwebp`.
- The clip was recorded on the same emulator class at 1080x2400 using the debug-only capture harness. The harness mirrors `SessionRoute` and feeds `continuousLocalSeconds` into `SessionScreen`, starts timer order at Descending, and toggles order in memory with `SessionTimerPolicy.next` without persisting a preference.
- Harness launch: `am start -n app.treadcontrol/.CaptureActivity --es screen session --ei theme 9 --ez night true --ei elapsed 2520 --ez scripted true --ed speed 5.4 --ed incline 2.5 --ei steps 812`.
- System bars were hidden through the debug harness immersive mode. Timer taps were real touch input on the top timer display; the emulator show touches overlay was not captured by screenrecord, so the visible pressed scale and the timer order crossfade carry the tap.
- The clip was trimmed from the raw 1080x2400 screen recording, then scaled to 720x1600 at 30 fps, H.264 High, yuv420p, silent, with fast start enabled.
- Encode step for the clip:

```sh
ffmpeg -i raw.mp4 -map 0:v:0 -an -dn \
  -vf "trim=start=0.30:end=14.30,setpts=PTS-STARTPTS,fps=30,scale=720:1600:flags=lanczos,format=yuv420p" \
  -r 30 -c:v libx264 -preset slow -crf 21 -profile:v high -level 4.0 -movflags +faststart dashboard-clip.mp4
```

- Poster was extracted from the same raw capture at 3.55 s, scaled to 720x1600 with lanczos, and converted with `cwebp -q 86 -m 6`.

## Checks

- Every file listed in the manifest exists and its byte size is recorded.
- Clip check: 720x1600, H.264 High, yuv420p, 30 fps, 14.0 s, one video stream, no audio, fast start enabled.
- All 11 light and 11 dark theme renders use their own palette.
- Palette check: each theme render matches its app palette values.
- All 22 theme files have unique SHA-256 hashes.

## Notes and gaps

- Clip resolution is 720x1600 to stay under 1.5 MB.
- Poster is a 720x1600 frame from the clip capture at 3.55 s.
- The paused capture is the in-app paused dashboard. The system overlay window was not captured.
- History dates and times follow the emulator clock on capture day (2026-12-25).
- No Bluetooth, treadmill, location, or personal data was used.
