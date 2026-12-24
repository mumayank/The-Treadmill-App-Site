# Media assets

Real Tread Control screens rendered on an Android emulator with synthetic data.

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

- Real Tread Control screens and real app theme palettes.
- Real app fonts, icons, and artwork.
- Real Android emulator rendering at 1080x2400.

## What is fake

- Treadmill status: synthetic session data (connected, running, 5.4 km/h, 2.5% incline, 1234.5 m, 812 steps, 47 kcal).
- Dashboard stills use a start of 2520 s (42:00, 70%).
- Clip first frame shows 42:01 (2521 s). Clip last frame shows 42:12 (2532 s).
- Poster shows 42:04 (2524 s), speed 7.0, incline 4, 827 steps.
- Manifest elapsed fields match those visible timers.
- The clip scripts speed and incline changes every 2 s (5.4 to 7.0 km/h, 2.5 to 4.0%). Steps and distance tick too.
- History has 23 synthetic entries. Summary uses 42:00, 4.52 km, 5120 steps, 268 kcal, 6.4 km/h.
- Status bar is emulator demo mode: 12:00, full bars, 100% battery. It is not app UI.

## Capture notes

- Stills were captured from a local debug build on an Android emulator, then exported with `adb exec-out screencap -p` and converted to WebP with `cwebp`.
- The clip was recorded on the same emulator, then scaled to 720x1600 at 30 fps, H.264, yuv420p, silent, with fast start enabled.
- Generic encode step for the clip:

```sh
ffmpeg -i raw.mp4 -vf "fps=30,scale=720:1600:flags=lanczos,format=yuv420p" \
  -c:v libx264 -preset slow -crf 21 -profile:v high -level 4.0 -movflags +faststart -an dashboard-clip.mp4
```

- Poster was taken as a separate settled still and converted with `cwebp -q 86`.

## Checks

- Every file listed in the manifest exists and its byte size is recorded.
- All 11 light and 11 dark theme renders use their own palette.
- Palette check: each theme render matches its app palette values.
- All 22 theme files have unique SHA-256 hashes.

## Notes and gaps

- Clip resolution is 720x1600 to stay under 1.5 MB.
- Poster is a settled 1080x2400 still at 42:04, not a clip frame.
- The paused capture is the in-app paused dashboard. The system overlay window was not captured.
- History dates and times follow the emulator clock on capture day (2026-12-25).
- No Bluetooth, treadmill, location, or personal data was used.
