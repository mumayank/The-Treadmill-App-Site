# Motion and media components

Shared building blocks for app captures. Both read the site theme tokens
with fallbacks, so light and dark mode work without component-level overrides.

- `src/components/ShowcaseVideo.vue`
- `src/components/DeviceFrame.vue`
- `src/composables/usePrefersReducedMotion.js`

## WalkFilm

The hero shows the 30 second Walk product film in a 9:16 frame with no side bars. `WalkFilm` lives in `src/components/WalkFilm.vue` and takes `src`, `poster`, and `label` props.

- It tries to autoplay with sound at full volume. If the browser blocks unmuted autoplay, it starts muted and shows a "Tap for sound" prompt over the film.
- A small mute toggle sits in the top right corner once playback starts.
- The film loops. It pauses when scrolled out of view or when the tab is hidden, and resumes when it returns.
- It attempts autoplay in all motion settings. A "Play film" button appears only if the browser blocks both unmuted and muted autoplay.

## ShowcaseVideo

Silent, chrome-free loop of an app recording. Plays natively in view and resets
when it leaves.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `src` | `String` | required | Local video file |
| `poster` | `String` | `''` | Local poster image |
| `label` | `String` | required | Short accessible name |
| `loop` | `Boolean` | `true` | Loop playback |
| `threshold` | `Number` | `0.55` | Viewport ratio that starts playback |

Behavior:

- Muted, `playsinline`, `preload="metadata"`, no controls, picture-in-picture disabled.
- Plays from `currentTime = 0` once at least the threshold ratio is visible.
  Tall crops that can never reach that ratio on small screens start once they
  cover 60 percent of the viewport height.
- Pauses and resets to 0 once the video drops to half the entry threshold or
  leaves the viewport. The hysteresis stops restart churn near the trigger line.
- Under `prefers-reduced-motion: reduce` the observer never starts, the poster
  stays visible, and the video pauses if the setting flips mid-session.
- An autoplay rejection is swallowed; the poster remains, with no overlay and
  no fallback button. `canplay` and tab visibility retry playback quietly.
- A plain `class` attribute lands on the root wrapper.
- Object-fit is `cover`, sized edge to edge inside its slot.

CSS variables: `--sv-aspect` (default `9 / 19.5`), `--sv-bg` (default `var(--deep)`).

## DeviceFrame

Slim generic phone shell around any slot. No brand marks, no browser chrome.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `tone` | `'dark' \| 'light'` | `'dark'` | Shell finish |
| `aspect` | `String \| Boolean` | `'9 / 19.5'` | Screen aspect ratio; `false` or `'auto'` lets content size it |
| `label` | `String` | `''` | Optional group label; omitted when empty |

- Fills the width of its parent; constrain with a wrapper or a class.
- Radius, bezel, and side buttons scale with the frame width through container
  query units.
- Side buttons are decorative and hidden from assistive tech.
- The dark shell stays dark in both modes; the outer hairline uses `var(--line)`
  so it separates from either page background.
- `ShowcaseVideo` fills the screen directly. A plain `<img>` slot needs
  `width: 100%; height: 100%; object-fit: cover; display: block` or an
  equivalent class.

## Example usage

```vue
<script setup>
import DeviceFrame from './components/DeviceFrame.vue'
import ShowcaseVideo from './components/ShowcaseVideo.vue'
</script>

<template>
  <DeviceFrame class="demo-phone" label="Live run demo">
    <ShowcaseVideo
      src="/media/run-live.mp4"
      poster="/media/run-live-poster.webp"
      label="Live run demo"
    />
  </DeviceFrame>
</template>

<style scoped>
.demo-phone {
  max-width: 320px;
}

</style>
```

## Theme and motion notes

- Token reads: `--deep` (video and dark screen surfaces), `--paper-2` (light
  screen surface), `--line` (device hairline). Each has a
  literal fallback matching the light palette, and the shell theme redefines
  the tokens per mode, so components follow the header toggle with no extra
  wiring.
- No component renders visible chrome text or controls. Accessible names come
  from `label` or `alt`.
- Motion only animates transform. Reduced motion resolves to the final static
  frame in every component.
