# Project rules

## Copy

- Headings: 5 words max. Supporting lines: one short sentence. Labels: 1 to 3 words. No paragraphs.
- Friendly tone. Keep copy free of legal boilerplate and brand-relationship wording.
- Compatibility line stays exact: "Works with treadmills that speak FTMS, WiLink, or KingSmith."
- Privacy stays tiny: local walks, no account, ads or tracking, Bluetooth only for the treadmill, internet only for updates.
- CTA stays "Android APK, coming soon" until `apk/tread-control.apk` exists, then link that repo-root file.
- No em dashes or en dashes in files, commands, commits or reports. Use a hyphen or rewrite.

## Build and assets

- Run `npm run verify` before every commit and push. It scans copy and assets, then builds.
- Enable the hook once per clone: `git config core.hooksPath .githooks`.
- Keep assets local. No external scripts, fonts, images, analytics or trackers. Remote URLs belong only in metadata and docs.
- No new packages for checks. Keep the verify script dependency free.
- Site copy lives in `src/data/site-content.js`. Rules and trim history live in `docs/copy.md`.

## Workflow

- One worker per worktree for one unit of work. Edit only your own files. Never edit another worktree.
- Merge only after review. Never push directly from a worker worktree.
- Timebox each task to 10 minutes. Split or hand off if it runs longer.
- Screenshots use real app views with selective device frames, only where they help.
- Demo numbers are fake. Never use personal data in screenshots or copy.
- Do not edit `src/App.vue`, `src/styles.css` or another worker's files unless your task owns them.
