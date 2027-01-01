# Site copy rules

Walk talks like a friend who made a treadmill app. Short, warm, plain words.

## Limits

- Headings: 5 words max.
- Supporting lines: one short sentence each.
- Labels and links: 1 to 3 words.
- No paragraphs. One idea per line.
- Product name is Walk.
- Compatibility line stays exact: "Works with treadmills that speak FTMS, WiLink, or KingSmith."
- Privacy stays tiny: local walks, no account or ads, Bluetooth only for the treadmill, and Firebase Analytics and Crashlytics disclosed in the privacy page.
- Website and terms present one complete app. Never mention free or paid versions, tiers, feature locks, trials, subscriptions, paywalls, or pricing. Show all features as part of Walk; the paywall appears only inside the app when the user reaches a non-core feature.
- CTA reads "Get Walk on Google Play." and links to https://play.google.com/store/apps/details?id=app.treadcontrol.
- Downloads, APK links, and coming-soon wording are not used.
- No legal boilerplate or brand-relationship wording.
- No em dashes or en dashes. Use a hyphen or rewrite.
- No external runtime assets, ad trackers or outside scripts. App analytics are disclosed in the privacy page.

## Where copy lives

- Rendered page copy is in `src/App.vue` and implements these limits: short headlines, one supporting line per section, and short labels. Section components under `src/components/` follow the same limits.
- Head metadata copy lives in `index.html`: title "Walk | Your treadmill, on your phone" and description "Your treadmill, on your phone. Speed, incline, steps, and tap-to-adjust control on Android."
- The social card `public/og.png` carries the Walk name and icon, the headline, tagline, exact compatibility line and CTA "Get Walk on Google Play."
- There is no separate copy data module. Rules here are canonical. `scripts/verify.mjs` enforces what static checks can cover: heading limits on static markup and heading strings in `.vue` files, the exact compatibility line, banned wording, free, paid, tier and paywall wording, dashes and remote assets.

## What is in place

- `index.html` uses the short title, description and metadata.
- Canonical link, Open Graph and Twitter tags, light and dark theme colors, manifest and `robots.txt` are set.
- The app icon uses the real white tile and pine ink `#123B2E` walking stick figure from the private Android app. Local files are `src/assets/walk-mark.svg` and `public/favicon.svg`, with generated icons at `public/icon-192.png`, `public/icon-512.png` and `public/apple-touch-icon.png`.
- The social card is a local 1200x630 PNG at `public/og.png`.
- DM Mono and Caveat imports are narrowed to latin subsets. Bricolage Grotesque and Instrument Sans variable packages ship no latin-only stylesheet, so their full imports stay.
- `scripts/verify.mjs`, `npm run verify`, the pre-commit hook and the CI verify step gate every commit.
- The rendered page in `src/App.vue` uses the lean copy limits above, including the exact compatibility line and the "Get Walk on Google Play." call to action linking to the Play Store listing.
