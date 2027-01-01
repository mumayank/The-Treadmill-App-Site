# Media assets

Real Walk screens. Stills come from current Compose Preview renders. The hero film is a 30 second 3D product demo with synthetic app screens, word-timed captions, and original audio. The legacy dashboard clip comes from the current 0.24 debug build on a disposable Android emulator with synthetic data.

All files sit under `public/media/`. The manifest is `public/media/manifest.json`. Paths there are relative to `public/`.

## Assets

| Key | File | Source | Size |
| --- | --- | --- | --- |
| walk-demo-30s.mp4 | `media/walk-demo-30s.mp4` | 30 second hero film, synthetic 3D and app screens | 1080x1920 H.264 High yuv420p 30fps, AAC stereo 48kHz, about 24 MB |
| walk-demo-30s-poster.webp | `media/walk-demo-30s-poster.webp` | Hero film frame, summary scene | 1080x1920 WebP, 150 KB |
| `dashboard.clip` | `media/dashboard-clip.mp4` | Emulator capture | 102 KB, 720x1600, H.264 High, yuv420p, 30 fps, 4.5 s, silent, Dashboard dark |
| `dashboard.poster` | `media/dashboard-poster.webp` | Clip frame at 4.20 s | 720x1600, Dashboard dark, 00:17:54 |
| `dashboard.light` / `.dark` | `media/dashboard-{light,dark}.webp` | Compose Preview | 1080x2400, Base theme, running session |
| `theme.*.light` / `.dark` | `media/themes/theme-01..10-*.webp` | Compose Preview | 10 themes x 2 modes, 1080x2400, running session |
| `dashboard.paused.*` | `media/dashboard-paused-{light,dark}.webp` | Compose Preview | 1080x2400, paused state |
| `history.*` | `media/history-{light,dark}.webp` | Compose Preview | 1080x2400, nine range filters and a filled consistency calendar |
| `summary.*` | `media/summary-{light,dark}.webp` | Compose Preview | 1080x2400, summary with Share bar |

Base light and dark are the `dashboard-*` files. The manifest `themes` array maps all 11 palettes to their files.

## What is real

- Stills are renders of the current app UI at regular font scale. Theme stills use the app's preview palettes.
- The clip and poster are captured from the current `SessionScreen` through the real `SessionRoute` countdown clock in a debug `CaptureActivity`.
- Timer order taps are real touches on the timer header.

## What is fake

- Treadmill data is synthetic: connected and running, 5.4 km/h, 2.5% incline, 1234.5 m, 812 steps, 47 calories, `Treadmill-UM-0417AA`.
- The clip starts with the timer at elapsed 2521 s, showing 17:59 remaining. A tap near 1.09 s switches to elapsed time at 42:02, counting up to 42:05. A second tap near 3.57 s returns to the countdown near 17:55, ending at 17:54 after elapsed 2526 s. The poster frame at 4.20 s also shows 17:54.
- The clip hides system bars. Stills are edge to edge without a status bar.
- The paused overlay is not captured. Paused stills show the in-app paused dashboard.
- History dates and walk totals are synthetic entries spread across the last 12 weeks to fill the consistency calendar. No personal data appears.

## Capture notes

Stills come from Compose Preview references at 1082x2402, around the 412x915 dp preview layout. They are resized to 1080x2400 WebP q92. Base uses `T01BaseLight` and `T01BaseDark`; themes use `T02Editorial` through `T11Hud`; paused uses `S8SessionPaused` and `S22SessionPausedDark`; history uses `TH6HistoryLight` and `TH6HistoryDark`; summary uses `SM1SummaryPopulated` and `SM6SummaryDark`.

The clip was recorded on a disposable emulator at 720x1600 and 280 dpi, the same layout as 1080x2400 at 420 dpi. A temporary debug-only `CaptureActivity` rendered `SessionScreen` inside `SessionRoute` with synthetic running status and the Dashboard palette in dark mode. Launch:

```bash
am start -n app.treadcontrol/.CaptureActivity --ei elapsed 2518 --ei theme 9 --ez night true
```

The emulator was captured with `screenrecord --size 720x1600 --bit-rate 12000000 --time-limit 6`. Two taps were sent at the timer header (360, 290). The raw recording started around the countdown roll boundary; frames were trimmed from raw 0.80 s for 4.47 s, resampled to 30 fps, and encoded:

```bash
ffmpeg -ss 0.80 -t 4.47 -i raw.mp4 -map 0:v:0 -an -dn \
  -vf "setpts=PTS-STARTPTS,fps=30" -r 30 \
  -c:v libx264 -preset slow -crf 18 -profile:v high -level 4.0 \
  -pix_fmt yuv420p -movflags +faststart dashboard-clip.mp4
```

The poster is the raw frame at 5.00 s, which is 4.20 s after the trim, encoded with `cwebp -q 86 -m 6` at 720x1600. The temporary capture harness was removed after capture and never entered main.

## Checks

- Clip is 720x1600 H.264 High, yuv420p, 30 fps, 4.5 s, 135 frames, one video stream, no audio, faststart.
- Poster is 720x1600 WebP and matches the clip frame at 4.20 s.
- Manifest bytes match the files on disk.
- 11 light and 11 dark theme stills are present with unique images.
- History stills show all nine range filters and a filled consistency calendar.
- Summary stills show the full width Share bar at the bottom edge.

## Notes and gaps

- The clip is 720x1600 portrait to keep the file small while matching the phone layout.
- The paused overlay is not captured in video or stills.
- History dates reflect the capture day.
- No personal treadmill data, account, or device identifiers appear.
