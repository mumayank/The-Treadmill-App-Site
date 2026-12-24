# Motion and media components

Shared building blocks for app captures. All three read the site theme tokens
with fallbacks, so light and dark mode work without component-level overrides.

- `src/components/ShowcaseVideo.vue`
- `src/components/DeviceFrame.vue`
- `src/components/ZoomCrop.vue`
- `src/composables/usePrefersReducedMotion.js`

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

## ZoomCrop

Focused closeup of one region of a screenshot. The same image is scaled and
translated, never replaced by a pre-cropped asset.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `src` | `String` | required | Local screenshot |
| `alt` | `String` | `''` | Short description |
| `focusX` | `Number` | `0.5` | Source point across width, `0` left to `1` right |
| `focusY` | `Number` | `0.5` | Source point down height, `0` top to `1` bottom |
| `zoom` | `Number` | `1.5` | `1` to `3`, relative to a cover crop |
| `ratio` | `String \| Number` | `'4 / 3'` | Container aspect ratio; `'auto'` needs a sized parent |
| `reveal` | `Boolean` | `false` | Scroll-linked entrance zoom |

Details:

- `focusX` and `focusY` are fractions of the source image. The layout keeps
  that point centered when the zoom allows and clamps at the frame edges, so
  the container is always fully covered by the image. At `zoom` 1 the focus
  values pan the cover crop toward the selected edge.
- Zoom is capped two ways: the prop tops out at 3, and the rendered scale never
  passes 3x the source pixels, measured against the container size and
  `naturalWidth` / `naturalHeight`. On resize the cap is recomputed.
- Before load, the image shows a centered cover fallback; once loaded, the
  focus and zoom layout takes over with no layout shift.
- `reveal` runs one GSAP ScrollTrigger tween on an inner stage: scale `1.05` to
  `1`, scrub `0.5`, trigger start `top 88%`, end `top 48%`. The image transform
  stays owned by the component, the stage transform stays owned by GSAP.
- Under `prefers-reduced-motion: reduce` the reveal tween is never created, or
  is killed and cleared if the setting flips. The static crop is unchanged.
- Decorative alt text is allowed with `alt=""`; pass a short phrase when the
  closeup carries meaning.

CSS variables: `--zc-radius` (default `22px`), `--zc-bg` (default `var(--paper-2)`).

## Example usage

```vue
<script setup>
import DeviceFrame from './components/DeviceFrame.vue'
import ShowcaseVideo from './components/ShowcaseVideo.vue'
import ZoomCrop from './components/ZoomCrop.vue'
</script>

<template>
  <DeviceFrame class="demo-phone" label="Live run demo">
    <ShowcaseVideo
      src="/media/run-live.mp4"
      poster="/media/run-live-poster.webp"
      label="Live run demo"
    />
  </DeviceFrame>

  <ZoomCrop
    src="/media/speed-controls.webp"
    alt="Speed controls closeup"
    :focus-x="0.72"
    :focus-y="0.34"
    :zoom="1.8"
    ratio="1 / 1"
    reveal
  />

  <ZoomCrop
    class="detail-card"
    src="/media/pause-control.webp"
    alt="Floating pause closeup"
    :focus-x="0.5"
    :focus-y="0.82"
    :zoom="2"
    ratio="4 / 3"
  />
</template>

<style scoped>
.demo-phone {
  max-width: 320px;
}

.detail-card {
  --zc-radius: 28px;
}
</style>
```

## Theme and motion notes

- Token reads: `--deep` (video and dark screen surfaces), `--paper-2` (crop
  placeholder and light screen surface), `--line` (device hairline). Each has a
  literal fallback matching the light palette, and the shell theme redefines
  the tokens per mode, so components follow the header toggle with no extra
  wiring.
- No component renders visible chrome text or controls. Accessible names come
  from `label` or `alt`.
- Motion only animates transform. Reduced motion resolves to the final static
  frame in every component.
