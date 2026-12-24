# Site copy rules

Tread Control talks like a friend who made a treadmill app. Short, warm, plain words.

## Limits

- Headings: 5 words max.
- Supporting lines: one short sentence each.
- Labels and links: 1 to 3 words.
- No paragraphs. One idea per line.
- Compatibility line stays exact: "Works with treadmills that speak FTMS, WiLink, or KingSmith."
- Privacy stays tiny: local walks, no account, ads or tracking, Bluetooth only for the treadmill, internet only for updates.
- CTA stays "Android APK, coming soon" until `apk/tread-control.apk` ships.
- No legal boilerplate or brand-relationship wording.
- No em dashes or en dashes. Use a hyphen or rewrite.
- No external assets, analytics or trackers.

## Where copy lives

- Rendered page copy is in `src/App.vue`, owned by worker/build-ui. This branch does not edit it, so the rendered page still shows the longer legacy lines until that work lands.
- Head metadata copy lives in `index.html`: title "Tread Control | Your treadmill, on your phone" and description "Your treadmill, on your phone. Speed, incline and steps on Android."
- The social card `public/og.png` carries the headline, tagline, exact compatibility line and CTA "Android APK, coming soon".
- There is no separate copy data module. Rules here are canonical. `scripts/verify.mjs` enforces what static checks can cover: heading limits on static markup and heading strings, the exact compatibility line, banned wording, dashes and remote assets. It skips heading checks only while the untouched legacy `src/App.vue` hash is present.

## What this branch changed

- Shortened `index.html` title, description and metadata.
- Added canonical link, Open Graph and Twitter tags with absolute URLs, light and dark theme colors, manifest and robots.txt.
- Replaced the SVG social card with a local 1200x630 PNG at `public/og.png`.
- Narrowed DM Mono and Caveat imports to latin subsets. Bricolage Grotesque and Instrument Sans variable packages ship no latin-only stylesheet, so their full imports stay.
- Added `scripts/verify.mjs`, `npm run verify`, the pre-commit hook and a CI verify step.
- Rendered `src/App.vue` copy and its layout were not edited here.
