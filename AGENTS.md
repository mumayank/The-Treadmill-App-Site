# Project rules

## Copy

- Headings: 5 words max. Supporting lines: one short sentence. Labels: 1 to 3 words. No paragraphs.
- Friendly tone. Keep copy free of legal boilerplate and brand-relationship wording.
- Product name is Walk. The future APK artifact stays `apk/tread-control.apk`.
- Compatibility line stays exact: "Works with treadmills that speak FTMS, WiLink, or KingSmith."
- Privacy stays tiny: local walks, no account, ads or tracking, Bluetooth only for the treadmill, internet for updates and license checks.
- Website and terms present one complete app: never mention free or paid versions, tiers, feature locks, trials, subscriptions, paywalls, or pricing. Present every feature as part of Walk; the paywall appears only in the app when the user reaches a non-core feature.
- CTA stays "Android APK, coming out in a few hours." until `apk/tread-control.apk` exists, then link that repo-root file.
- No em dashes or en dashes in files, commands, commits or reports. Use a hyphen or rewrite.

## Copy source

- Canonical rules and target lines live in `docs/copy.md`. There is no separate copy data module.
- Rendered page copy lives in `src/App.vue`, owned by worker/build-ui, and implements the short headline, label and supporting line limits. The same limits apply to every section component under `src/components/`.

## Build and assets

- Run `npm run verify` before every commit and push. It scans copy, public assets and config, then builds.
- CI runs `npm run verify` before `npm run build` in `.github/workflows/deploy.yml`.
- Enable the hook once per clone: `git config core.hooksPath .githooks`.
- Keep assets local. No external scripts, fonts, images, analytics or trackers. Remote URLs belong only in metadata and docs.
- Brand icon is the real app figure: white tile with the pine ink `#123B2E` walking stick figure from `src/assets/walk-mark.svg` and `public/favicon.svg`. Generated icons live at `public/icon-192.png`, `public/icon-512.png` and `public/apple-touch-icon.png`. No generic Activity icon.
- Social preview is `public/og.png` (1200x630), generated locally; its CTA reads "Android APK, coming out in a few hours.".
- No new packages for checks. Keep the verify script dependency free.

## Workflow

- One worker per worktree for one unit of work. Edit only your own files. Never edit another worktree.
- Merge only after review. Never push directly from a worker worktree.
- Timebox each task to 10 minutes. Split or hand off if it runs longer.
- Screenshots use real app views with selective device frames, only where they help. Demo numbers are fake.
- Do not edit `src/App.vue`, `src/styles.css` or another worker's files unless your task owns them.
