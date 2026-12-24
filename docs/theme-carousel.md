# ThemeCarousel

Non-interactive, continuous round-robin showcase of all 11 Tread Control themes. Each card pairs the real Light and Dark full phone captures in device frames.

## Usage

```vue
<script setup>
import ThemeCarousel from './components/ThemeCarousel.vue'
</script>

<template>
  <ThemeCarousel />
</template>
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
| `label` | `String` | `'Tread Control themes'` | Accessible name on the root section. |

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

- Cards are plain list items with theme name, Light frame, and Dark frame. No buttons, links, tabs, click actions, hover selection, or focus targets.
- The track renders the 11 cards twice. The second half is `aria-hidden="true"`. The loop translates the track with `translate3d` and wraps the offset modulo the measured width of one full set, so the reset is invisible at any viewport width.
- Speed is a constant 62 px per second. Card width is `clamp(272px, 86vw, 470px)` with `clamp(28px, 4.4vw, 56px)` between cards. The period is remeasured through `ResizeObserver` and window resize; the loop keeps its relative progress across resizes.
- Hold anywhere on the carousel with mouse, pen, or touch to pause while held. Release, `pointercancel`, or leaving the carousel resumes from the exact pixel. Pointer hold timestamps are discarded while paused.
- The viewport uses `touch-action: pan-y`, so vertical page scrolling still works on touch. Images and cards prevent native drag and text selection while in motion mode.
- Animation stops while the tab is hidden, while the carousel is offscreen, and while held. It resumes without a time jump when all three conditions clear.
- All listeners and observers are removed, and any pending animation frame is canceled on unmount.
- Under `prefers-reduced-motion: reduce` (at load or flipped live) the duplicate set is removed, all JavaScript animation stops, and the component renders one accessible grid of all 11 cards with native page scrolling. Card surfaces, borders, text, labels, and accent dots follow existing site tokens with literal fallbacks.

## Styling

Root sets local aliases with fallbacks: `--ink`, `--muted`, `--card`, `--line`, `--accent`, `--shadow`, `--display`, `--body`, `--mono`. Phone frames use the shared `DeviceFrame` component with `tone="light"` and `tone="dark"` and `aspect="9 / 20"`. Scoped styles only; no global stylesheet edits are needed. The component carries no outer section padding and expects placement inside the page container.
