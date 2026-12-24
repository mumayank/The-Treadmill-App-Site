# Site copy rules

Tread Control talks like a friend who made a treadmill app. Short, warm, plain words.

## Rules

- Headings: 5 words max.
- Supporting lines: one short sentence each.
- Labels and links: 1 to 3 words.
- No paragraphs. One idea per line.
- Compatibility line stays exact: "Works with treadmills that speak FTMS, WiLink, or KingSmith."
- Privacy stays tiny: local walks, no account, ads or tracking, Bluetooth only for the treadmill, internet only for updates.
- CTA stays "Android APK, coming soon" until `apk/tread-control.apk` ships.
- No legal boilerplate, warranty talk, trademark notes or brand-relationship wording.
- No em dashes or en dashes. Use a hyphen or rewrite.
- No external assets, analytics or trackers.

Machine-readable source: `src/data/site-content.js`.

## What was trimmed

- Hero paragraph replaced by one line plus the exact compatibility line.
- Feature copy cut to a short heading and one short sentence.
- Live session note and themes aside cut to single lines.
- Privacy panel cut to a short heading and three tiny points.
- Download section cut to one line and the coming-soon button.
- Footer kept to one line plus meta.
- Metadata title and description shortened for search and social cards.
- DM Mono and Caveat imports narrowed to latin subsets. Bricolage Grotesque and Instrument Sans variable packages ship no latin-only stylesheet, so their full imports stay.
- Added OG card (`public/og.svg`), manifest, robots.txt and light plus dark theme-color metadata.
