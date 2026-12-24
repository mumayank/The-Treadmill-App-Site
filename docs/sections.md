# Showcase sections

Four Vue 3 components in `src/components/`. Each uses scoped styles and adapts to the toolbar theme through site tokens.

## Theme tokens

All components consume the existing tokens with local fallbacks:

- Surfaces: `--card`, `--paper`, `--line`
- Text: `--ink`, `--ink-soft`, `--muted`
- Accents: `--accent`, `--blue`
- Type: `--display`, `--body`, `--mono`

Tints use `color-mix()` and `currentColor` rules. No component assumes a white page. Dark mode works when the root theme flips these tokens.

## ThemeRail

Interactive strip of the 11 real app palettes with light and dark accent pairs.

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

## HistoryShowcase

Compact two-screen showcase for real History and Summary captures.

### Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `lightImage` | `String` | `''` | History screenshot URL. |
| `darkImage` | `String` | `''` | Summary screenshot URL. |
| `lightAlt` | `String` | `'Tread Control history screen in light mode'` | Alt text for the first screen. |
| `darkAlt` | `String` | `'Tread Control walk summary in dark mode'` | Alt text for the second screen. |
| `lightLabel` | `String` | `'History'` | Caption and placeholder label. |
| `darkLabel` | `String` | `'Summary'` | Caption and placeholder label. |
| `mediaPaths` | `Object \| null` | `null` | Optional fallback URLs under `light`/`history` and `dark`/`summary`. |
| `heading` | `String` | `'Walks worth keeping.'` | Keep at 5 words or fewer. |
| `line` | `String` | `'History and summary, both on your phone.'` | One short line. |

### Behavior

- Both images use `loading="lazy"` and `decoding="async"`.
- Missing or broken images show a labeled placeholder with a caption.
- Placeholders never draw fake app UI.
- Two columns stay side by side down to 360px, then stack.

### Example

```vue
<HistoryShowcase
  light-image="/shots/history-light.png"
  dark-image="/shots/summary-dark.png"
/>
```

## PrivacySection

Small privacy block with four icon facts and one compatibility line.

### Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `eyebrow` | `String` | `'Private by default'` | Tiny label. |
| `heading` | `String` | `'Your walks stay yours.'` | Keep at 5 words or fewer. |

### Behavior

- Renders the compatibility line once: `Works with treadmills that speak FTMS, WiLink, or KingSmith.`
- Facts stay as short single-sentence rows.
- No legal or disclaimer copy.
- Heading id is generated per instance.

## WhyStrip

Three compact reason cards.

### Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `String` | `'Why Tread Control'` | Accessible name for the card list. |

### Behavior

- Cards: one uncluttered dashboard, direct speed/incline/pause controls, pause from other apps.
- Each card has a 3 to 4 word heading and one short line.
- Three columns on desktop, stacked on mobile.

## Integration notes

- Import from `src/components/` and drop into the relevant page sections.
- Components carry no outer section padding or max width. Wrap them in existing `.section` and `.container` blocks.
- Root owns spacing, anchors, and ordering. These files do not touch `App.vue`, `styles.css`, `main.js`, or `index.html`.
- Headings inside components use `<h3>` to sit under page `<h2>` elements.
- Real media paths should point at exported captures in `public/`. Do not pass invented paths that render blank frames; absent paths trigger placeholders on purpose.
- Copy stays short. Keep any override headings at 5 words or fewer and body lines under 12 words.
- No dashes in copy or code.
