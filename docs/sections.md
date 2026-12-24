# Showcase sections

Section components in `src/components/` use scoped styles and follow the site theme tokens. Motion and media helpers (`ShowcaseVideo`, `DeviceFrame`, `ZoomCrop`) live in `docs/motion.md`; the continuous theme carousel is detailed in `docs/theme-carousel.md`.

## Theme tokens

All components consume the existing tokens with local fallbacks:

- Surfaces: `--card`, `--paper`, `--line`
- Text: `--ink`, `--ink-soft`, `--muted`
- Accents: `--accent`, `--blue`
- Type: `--display`, `--body`, `--mono`

Tints use `color-mix()` and `currentColor` rules. No component assumes a white page. Dark mode works when the root theme flips these tokens.

## ThemeRail

Interactive palette strip for the 11 Walk themes with light and dark accent pairs.

### Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `shots` | `Object \| Array \| null` | `null` | Maps palette name or index to `{ light, dark }` image URLs. |
| `initial` | `String \| Number` | `'Base'` | Palette name or index to select first. |
| `heading` | `String` | `'Pick a look.'` | Keep at 5 words or fewer. |
| `line` | `String` | `'Tap a palette to preview light and dark.'` | One short line. |

### Events

- `select`: emits the selected palette object `{ name, light, dark }`.

### Behavior

- Every palette is a real `<button>` with `aria-pressed`.
- Arrow keys, Home, and End move selection and focus.
- The selected pair always shows both hex values.
- Screenshots render only when `shots` supplies URLs for the selected palette.
- Broken screenshot URLs drop out and leave the color pair.
- With `shots` absent, no image markup or fake screens render.

### Example

```vue
<ThemeRail
  :shots="{
    Base: { light: '/shots/themes/base-light.png', dark: '/shots/themes/base-dark.png' },
    HUD: { light: '/shots/themes/hud-light.png', dark: '/shots/themes/hud-dark.png' },
  }"
  initial="Base"
/>
```

Array form works too: `shots[0]` is Base, `shots[1]` is Editorial, and so on.

## ThemeCarousel

Continuous round-robin strip of all 11 Walk themes, with each card pairing real Light and Dark phone captures.

### Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `mediaBase` | `String` | `'media/'` | Base path for the 22 theme captures. |
| `shots` | `Object \| Array \| null` | `null` | Optional per-theme image overrides. |
| `label` | `String` | `'Walk themes'` | Accessible name for the carousel. |

### Behavior

- Uses `DeviceFrame` and real captures under `public/media/`.
- Hold anywhere to pause; reduced motion shows one static grid.
- Full details live in `docs/theme-carousel.md`.

## HistoryShowcase

Compact two-screen showcase for real History and Summary captures.

### Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `lightImage` | `String` | `''` | History screenshot URL. |
| `darkImage` | `String` | `''` | Summary screenshot URL. |
| `lightAlt` | `String` | `'Walk history screen in light mode'` | Alt text for the first screen. |
| `darkAlt` | `String` | `'Walk summary screen in dark mode'` | Alt text for the second screen. |
| `lightLabel` | `String` | `'History'` | Caption and placeholder label. |
| `darkLabel` | `String` | `'Summary'` | Caption and placeholder label. |
| `mediaPaths` | `Object \| null` | `null` | Optional fallback URLs under `light`/`history` and `dark`/`summary`. |
| `heading` | `String` | `'Walks worth keeping.'` | Keep at 5 words or fewer. |
| `line` | `String` | `'History and summary, both on your phone.'` | One short line. |

### Behavior

- Both images use `loading="lazy"` and `decoding="async"`.
- Missing or broken images show a labeled placeholder and the caption.
- Unavailable placeholders read `Screenshot unavailable.` and announce the screen name.
- Placeholders never draw fake app UI.
- Two columns stay side by side down to 360px, then stack.

### Example

```vue
<HistoryShowcase
  light-image="/shots/history-light.png"
  dark-image="/shots/summary-dark.png"
/>
```

## WhyStrip

Single compact card with an icon, one heading, one supporting line, and a decorative footprints mark.

### Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `String` | `'Why Walk'` | Accessible name for the section. |

### Behavior

- Card heading is `One simple screen` with the line `See your walk and change speed or incline.`
- One card at every width; the decorative mark hides below 640px.
- Pointer hover tints the border; reduced motion disables the transition.

## PrivacySection

Single column privacy card with four icon facts and one compatibility row.

### Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `eyebrow` | `String` | `'Private by default'` | Declared default; the current card renders the facts list directly. |
| `heading` | `String` | `'Your walks stay yours.'` | Declared default; keep at 5 words or fewer. |

### Behavior

- Renders four short single-sentence facts in a single column list.
- Compatibility row stays exact: `Works with treadmills that speak FTMS, WiLink, or KingSmith.`
- Icon tiles use local accent and blue tokens.
- No legal or formal copy.

## Integration notes

- Import from `src/components/` and drop into the relevant page sections.
- Components carry no outer section padding or max width. Wrap them in existing `.section` and `.container` blocks.
- Root owns spacing, anchors, and ordering. These files do not touch `App.vue`, `styles.css`, `main.js`, or `index.html`.
- Headings inside components use `<h3>` to sit under page `<h2>` elements.
- Real media paths should point at exported captures in `public/`. Do not pass invented paths that render blank frames; absent paths trigger placeholders on purpose.
- Copy stays short. Keep any override headings at 5 words or fewer and body lines under 12 words.
- No dashes in copy or code.
