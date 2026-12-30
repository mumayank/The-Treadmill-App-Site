# ThemeCarousel

Continuous round-robin showcase of all 11 Walk themes. Each card pairs the real Light and Dark full phone captures in device frames. The list runs edge to edge, holds still under a finger or pointer, and responds to horizontal drags and flings with friction.

## Usage

Place the carousel outside the page container inside a full-bleed section. The section heading can stay inside `.container`; the carousel spans the viewport width.

```vue
<section id="themes" class="section section-themes" aria-labelledby="themes-title">
  <div class="container">
    <div class="section-head">
      <h2 id="themes-title">Eleven palettes. Light or dark.</h2>
    </div>
  </div>
  <ThemeCarousel :shots="themeShots" />
</section>
```

Default import works with no props. Asset paths are relative `media/...` URLs, the same convention as the existing App media helper, so the Vite base prefix resolves in dev and production.

If the page already passes a `themeShots` map shaped like `{ Base: { light, dark }, Editorial: { light, dark }, ... }`, pass it through:

```vue
<ThemeCarousel :shots="themeShots" />
```

Or set the base explicitly:

```vue
<ThemeCarousel :media-base="`${import.meta.env.BASE_URL}media/`" />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `mediaBase` | `String` | `'media/'` | Prefix for the default 22 image paths. A trailing slash is added when missing. An empty value falls back to `'media/'`. |
| `shots` | `Object \| Array \| null` | `null` | Optional URL overrides. Object keys match theme name or key, case-insensitive. Array entries line up with the theme order. Each entry takes `{ name?, light, dark }` or `{ lightImage, darkImage }`. Missing fields fall back to the default paths. |
| `label` | `String` | `'Walk themes'` | Accessible name on the root section. |

## Theme order and paths

Base uses `dashboard-light.webp` and `dashboard-dark.webp` directly under `media/`. Every other theme uses both mode files under `media/themes/`.

| Theme | Light | Dark |
| --- | --- | --- |
| Base | `dashboard-light.webp` | `dashboard-dark.webp` |
| Editorial | `themes/theme-01-editorial-light.webp` | `themes/theme-01-editorial-dark.webp` |
| Swiss | `themes/theme-02-swiss-light.webp` | `themes/theme-02-swiss-dark.webp` |
| Brutalist | `themes/theme-03-brutalist-light.webp` | `themes/theme-03-brutalist-dark.webp` |
| Calm | `themes/theme-04-calm-light.webp` | `themes/theme-04-calm-dark.webp` |
| Cluster | `themes/theme-05-cluster-light.webp` | `themes/theme-05-cluster-dark.webp` |
| Retro | `themes/theme-06-retro-light.webp` | `themes/theme-06-retro-dark.webp` |
| Luxury | `themes/theme-07-luxury-light.webp` | `themes/theme-07-luxury-dark.webp` |
| Playful | `themes/theme-08-playful-light.webp` | `themes/theme-08-playful-dark.webp` |
| Dashboard | `themes/theme-09-dashboard-light.webp` | `themes/theme-09-dashboard-dark.webp` |
| HUD | `themes/theme-10-hud-light.webp` | `themes/theme-10-hud-dark.webp` |

All 22 captures are 1080 x 2400. Images carry honest `width` and `height`, descriptive theme plus mode alt text, `decoding="async"`, `draggable="false"`, and eager loading so the transformed track never leaves blank frames.

## Behavior

- Cards are plain list items with theme name, Light frame, and Dark frame. No buttons, links, tabs, click actions, hover selection, or focus targets. The only visible interaction is grabbing, dragging, and flinging the list.
- The page has no hold hint text. The cursor changes from grab to grabbing while dragging, and the viewport uses `touch-action: pan-y` so vertical page scrolling still works on touch.
- The track renders the 11 cards twice. The second half is `aria-hidden="true"`. The loop translates the track with `translate3d` and wraps the offset modulo the measured width of one full set, so the loop is seamless in both directions at any viewport width.
- Default speed is 62 px per second, moving the list left. Card width is `clamp(272px, 86vw, 470px)` with `clamp(28px, 4.4vw, 56px)` between cards. The period is remeasured through `ResizeObserver` and window resize; the loop keeps its relative progress across resizes.
- Pressing anywhere on the carousel with mouse, pen, or touch stops the automatic motion at the current pixel. While held, moving left or right drags the list one to one and wraps seamlessly in either direction. Releasing without a fling waits at that pixel, then starts moving left again with a smooth train-like acceleration from rest back to default speed.
- Fling direction follows the content. A left fling (the default direction) is velocity above default; exponential friction reduces the excess speed down to 62 px per second, then the list keeps moving at default speed. A left release slower than default eases back up to default without overshooting.
- A right fling (opposite the default direction) decays under friction until it reaches rest, dwells for a short beat, then accelerates left from rest back to default speed with zero acceleration at both ends. Once it reaches 62 px per second it stops accelerating and holds that speed.
- The physics live in `src/components/themeCarouselPhysics.js`: `CAROUSEL_PHYSICS`, `stepCarouselPhysics`, `flingStateFromVelocity`, `computeContentFlingVelocity`, and `wrapPosition`. Frame time is capped at 0.1 seconds and all motion is frame-rate independent.
- Release velocity is sampled from pointer positions inside the recent 90 ms window, clamped to the maximum fling speed. A pointer held still before release has zero release velocity and uses the smooth restart.
- Animation stops while the tab is hidden, while the carousel is offscreen, and while held. It resumes without a time jump when all three conditions clear. Hiding the tab or blurring the window during a drag cancels the drag cleanly and restarts from rest.
- All listeners and observers are removed, and any pending animation frame is canceled on unmount.
- Under `prefers-reduced-motion: reduce` (at load or flipped live) the duplicate set is removed, all JavaScript animation stops, and the component renders one accessible static grid of all 11 cards aligned to the page container with native page scrolling. Card surfaces, borders, text, labels, and accent dots follow existing site tokens with literal fallbacks.

## Tests

`npm test` runs the dependency-free Node tests in `scripts/theme-carousel-physics.test.mjs` and `scripts/single-app-copy.test.mjs`. `npm run verify` runs those tests before the copy, asset, and build checks.

## Styling

Root sets local aliases with fallbacks: `--ink`, `--muted`, `--card`, `--line`, `--accent`, `--shadow`, `--display`, `--body`, `--mono`. Phone frames use the shared `DeviceFrame` component with `tone="light"` and `tone="dark"` and `aspect="9 / 20"`. Scoped styles only; no global stylesheet edits are needed. The viewport clips horizontally at the real page edges and fills the viewport width, so place the component outside `.container` in a full-bleed section.
