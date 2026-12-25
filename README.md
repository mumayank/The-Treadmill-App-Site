# Walk site

Showcase site for Walk, an Android app for Bluetooth treadmills.

- Live site: https://mumayank.github.io/The-Treadmill-App-Site/
- Stack: Vue 3, Vite, Bootstrap, local Fontsource fonts
- APK (coming out in a few hours): `apk/tread-control.apk`
- Deploys to GitHub Pages on every push to `main`
- Icon: `src/assets/walk-mark.svg` and `public/favicon.svg`, with generated PNGs at `public/icon-192.png`, `public/icon-512.png` and `public/apple-touch-icon.png`
- Social preview: `public/og.png` with CTA "Android APK, coming out in a few hours."

## Local development

```bash
npm install
npm run dev
npm test
npm run build
npm run verify
```

## Hooks

```bash
git config core.hooksPath .githooks
```

## Demo data

Screenshots and demos use fake sessions. No personal data is used.
