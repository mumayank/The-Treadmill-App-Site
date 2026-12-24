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

- Rendered page copy is in `src/App.vue` and implements these limits: short headlines, one supporting line per section, and short labels. Section components under `src/components/` follow the same limits.
- Head metadata copy lives in `index.html`: title "Tread Control | Your treadmill, on your phone" and description "Your treadmill, on your phone. Speed, incline and steps on Android."
- The social card `public/og.png` carries the headline, tagline, exact compatibility line and CTA "Android APK, coming soon".
- There is no separate copy data module. Rules here are canonical. `scripts/verify.mjs` enforces what static checks can cover: heading limits on static markup and heading strings in `.vue` files, the exact compatibility line, banned wording, dashes and remote assets.

## What is in place

- `index.html` uses the short title, description and metadata.
- Canonical link, Open Graph and Twitter tags, light and dark theme colors, manifest and `robots.txt` are set.
- The social card is a local 1200x630 PNG at `public/og.png`.
- DM Mono and Caveat imports are narrowed to latin subsets. Bricolage Grotesque and Instrument Sans variable packages ship no latin-only stylesheet, so their full imports stay.
- `scripts/verify.mjs`, `npm run verify`, the pre-commit hook and the CI verify step gate every commit.
- The rendered page in `src/App.vue` uses the lean copy limits above, including the exact compatibility line and the disabled "Android APK, coming soon" call to action.
