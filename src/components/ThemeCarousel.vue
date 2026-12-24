<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import DeviceFrame from './DeviceFrame.vue'
import { usePrefersReducedMotion } from '../composables/usePrefersReducedMotion'

const SPEED_PX_PER_SECOND = 62
const MAX_FRAME_SECONDS = 0.1

const THEMES = [
  { key: 'base', name: 'Base', light: 'dashboard-light.webp', dark: 'dashboard-dark.webp' },
  {
    key: 'editorial',
    name: 'Editorial',
    light: 'themes/theme-01-editorial-light.webp',
    dark: 'themes/theme-01-editorial-dark.webp',
  },
  {
    key: 'swiss',
    name: 'Swiss',
    light: 'themes/theme-02-swiss-light.webp',
    dark: 'themes/theme-02-swiss-dark.webp',
  },
  {
    key: 'brutalist',
    name: 'Brutalist',
    light: 'themes/theme-03-brutalist-light.webp',
    dark: 'themes/theme-03-brutalist-dark.webp',
  },
  {
    key: 'calm',
    name: 'Calm',
    light: 'themes/theme-04-calm-light.webp',
    dark: 'themes/theme-04-calm-dark.webp',
  },
  {
    key: 'cluster',
    name: 'Cluster',
    light: 'themes/theme-05-cluster-light.webp',
    dark: 'themes/theme-05-cluster-dark.webp',
  },
  {
    key: 'retro',
    name: 'Retro',
    light: 'themes/theme-06-retro-light.webp',
    dark: 'themes/theme-06-retro-dark.webp',
  },
  {
    key: 'luxury',
    name: 'Luxury',
    light: 'themes/theme-07-luxury-light.webp',
    dark: 'themes/theme-07-luxury-dark.webp',
  },
  {
    key: 'playful',
    name: 'Playful',
    light: 'themes/theme-08-playful-light.webp',
    dark: 'themes/theme-08-playful-dark.webp',
  },
  {
    key: 'dashboard',
    name: 'Dashboard',
    light: 'themes/theme-09-dashboard-light.webp',
    dark: 'themes/theme-09-dashboard-dark.webp',
  },
  {
    key: 'hud',
    name: 'HUD',
    light: 'themes/theme-10-hud-light.webp',
    dark: 'themes/theme-10-hud-dark.webp',
  },
]

const props = defineProps({
  mediaBase: { type: String, default: 'media/' },
  shots: { type: [Object, Array], default: null },
  label: { type: String, default: 'Tread Control themes' },
})

function normalizeBase(value) {
  const raw = typeof value === 'string' ? value.trim() : ''
  if (!raw) return 'media/'
  return raw.endsWith('/') ? raw : `${raw}/`
}

function cleanUrl(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function findOverride(theme, index) {
  if (Array.isArray(props.shots)) {
    const entry = props.shots[index]
    return entry && typeof entry === 'object' ? entry : null
  }
  if (props.shots && typeof props.shots === 'object') {
    const key = Object.keys(props.shots).find((candidate) => {
      const lower = candidate.toLowerCase()
      return lower === theme.name.toLowerCase() || lower === theme.key
    })
    const entry = key ? props.shots[key] : null
    return entry && typeof entry === 'object' ? entry : null
  }
  return null
}

const themes = computed(() => {
  const base = normalizeBase(props.mediaBase)
  return THEMES.map((theme, index) => {
    const override = findOverride(theme, index)
    const name = cleanUrl(override?.name) || theme.name
    const light =
      cleanUrl(override?.light) || cleanUrl(override?.lightImage) || `${base}${theme.light}`
    const dark =
      cleanUrl(override?.dark) || cleanUrl(override?.darkImage) || `${base}${theme.dark}`
    return {
      key: theme.key,
      name,
      light,
      dark,
      altLight: `${name} theme in Light mode, Tread Control app screenshot`,
      altDark: `${name} theme in Dark mode, Tread Control app screenshot`,
    }
  })
})

const prefersReducedMotion = usePrefersReducedMotion()
const rootEl = ref(null)
const trackEl = ref(null)
const copies = computed(() => (prefersReducedMotion.value ? 1 : 2))

const heldPointers = new Set()
let period = 0
let position = 0
let rafId = 0
let lastFrame = null
let pageVisible = true
let inView = true
let resizeObserver = null
let intersectionObserver = null

function shouldRun() {
  return Boolean(
    !prefersReducedMotion.value &&
      pageVisible &&
      inView &&
      heldPointers.size === 0 &&
      period > 0,
  )
}

function applyTransform() {
  const track = trackEl.value
  if (!track || prefersReducedMotion.value) return
  track.style.transform = `translate3d(${(-position).toFixed(2)}px, 0, 0)`
}

function stopLoop() {
  if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = 0
  }
  lastFrame = null
}

function frame(now) {
  rafId = 0
  if (!shouldRun()) {
    lastFrame = null
    return
  }
  if (lastFrame === null) {
    lastFrame = now
    rafId = requestAnimationFrame(frame)
    return
  }
  const elapsed = Math.min((now - lastFrame) / 1000, MAX_FRAME_SECONDS)
  lastFrame = now
  if (elapsed > 0) {
    position = (position + SPEED_PX_PER_SECOND * elapsed) % period
    applyTransform()
  }
  rafId = requestAnimationFrame(frame)
}

function syncMotion() {
  if (!shouldRun()) {
    stopLoop()
    return
  }
  if (!rafId) {
    lastFrame = null
    rafId = requestAnimationFrame(frame)
  }
}

function measurePeriod() {
  if (prefersReducedMotion.value) return
  const track = trackEl.value
  if (!track) return
  const count = themes.value.length
  const first = track.children[0]
  const cloneFirst = track.children[count]
  let next = 0
  if (first && cloneFirst) {
    next = cloneFirst.getBoundingClientRect().left - first.getBoundingClientRect().left
  }
  if (!(next > 0) || !Number.isFinite(next)) {
    const firstWidth = first ? first.getBoundingClientRect().width : 0
    const styles = getComputedStyle(track)
    const gap = parseFloat(styles.columnGap || styles.gap || '0') || 0
    next = (firstWidth + gap) * count
  }
  if (!(next > 0) || !Number.isFinite(next)) return
  const progress = period > 0 ? (position / period) % 1 : 0
  period = next
  position = progress * period
  applyTransform()
  syncMotion()
}

function teardownObservers() {
  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }
  if (intersectionObserver) {
    intersectionObserver.disconnect()
    intersectionObserver = null
  }
}

function setupObservers() {
  teardownObservers()
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(measurePeriod)
    if (trackEl.value) resizeObserver.observe(trackEl.value)
    if (rootEl.value) resizeObserver.observe(rootEl.value)
  }
  if (typeof IntersectionObserver !== 'undefined' && rootEl.value) {
    intersectionObserver = new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1]
      inView = entry ? entry.isIntersecting : true
      syncMotion()
    })
    intersectionObserver.observe(rootEl.value)
  } else {
    inView = true
  }
}

function onVisibilityChange() {
  pageVisible = document.visibilityState !== 'hidden'
  if (!pageVisible) heldPointers.clear()
  syncMotion()
}

function onWindowBlur() {
  if (!heldPointers.size) return
  heldPointers.clear()
  syncMotion()
}

function onPointerDown(event) {
  if (prefersReducedMotion.value) return
  if (event.pointerType === 'mouse' && event.button !== 0) return
  heldPointers.add(event.pointerId)
  syncMotion()
}

function onPointerEnd(event) {
  if (!heldPointers.delete(event.pointerId)) return
  syncMotion()
}

watch(
  prefersReducedMotion,
  (reduced) => {
    teardownObservers()
    stopLoop()
    heldPointers.clear()
    if (reduced) {
      period = 0
      position = 0
      if (trackEl.value) trackEl.value.style.transform = ''
      return
    }
    setupObservers()
    measurePeriod()
    syncMotion()
  },
  { flush: 'post' },
)

onMounted(() => {
  pageVisible = typeof document === 'undefined' || document.visibilityState !== 'hidden'
  document.addEventListener('visibilitychange', onVisibilityChange)
  window.addEventListener('blur', onWindowBlur)
  window.addEventListener('resize', measurePeriod, { passive: true })
  if (prefersReducedMotion.value) return
  setupObservers()
  measurePeriod()
  syncMotion()
})

onBeforeUnmount(() => {
  stopLoop()
  teardownObservers()
  heldPointers.clear()
  document.removeEventListener('visibilitychange', onVisibilityChange)
  window.removeEventListener('blur', onWindowBlur)
  window.removeEventListener('resize', measurePeriod)
  if (trackEl.value) trackEl.value.style.transform = ''
})
</script>

<template>
  <section
    ref="rootEl"
    class="theme-carousel"
    :class="{ 'theme-carousel--static': prefersReducedMotion }"
    :aria-label="label"
    @pointerdown="onPointerDown"
    @pointerup="onPointerEnd"
    @pointercancel="onPointerEnd"
    @pointerleave="onPointerEnd"
    @dragstart.prevent
  >
    <div class="tc-viewport" :class="{ 'tc-viewport--static': prefersReducedMotion }">
      <ul ref="trackEl" class="tc-track" :class="{ 'tc-track--static': prefersReducedMotion }">
        <template v-for="copy in copies" :key="copy">
          <li
            v-for="theme in themes"
            :key="`${copy}-${theme.key}`"
            class="tc-card"
            :aria-hidden="copy > 1 ? 'true' : undefined"
          >
            <h3 class="tc-name">{{ theme.name }}</h3>
            <div class="tc-phones">
              <figure class="tc-shot">
                <DeviceFrame tone="light" aspect="9 / 20">
                  <img
                    class="tc-img"
                    :src="theme.light"
                    :alt="theme.altLight"
                    width="1080"
                    height="2400"
                    loading="eager"
                    decoding="async"
                    draggable="false"
                  />
                </DeviceFrame>
                <figcaption>Light</figcaption>
              </figure>
              <figure class="tc-shot">
                <DeviceFrame tone="dark" aspect="9 / 20">
                  <img
                    class="tc-img"
                    :src="theme.dark"
                    :alt="theme.altDark"
                    width="1080"
                    height="2400"
                    loading="eager"
                    decoding="async"
                    draggable="false"
                  />
                </DeviceFrame>
                <figcaption>Dark</figcaption>
              </figure>
            </div>
          </li>
        </template>
      </ul>
    </div>

    <p v-if="!prefersReducedMotion" class="tc-hint">Hold to pause</p>
  </section>
</template>

<style scoped>
.theme-carousel {
  --tc-ink: var(--ink, #131a22);
  --tc-muted: var(--muted, #566270);
  --tc-card: var(--card, #fffdf8);
  --tc-line: var(--line, rgba(19, 26, 34, 0.12));
  --tc-accent: var(--accent, #0b7a6c);
  --tc-shadow: var(--shadow, rgba(19, 26, 34, 0.5));
  --tc-display: var(--display, 'Bricolage Grotesque Variable', system-ui, sans-serif);
  --tc-body: var(--body, 'Instrument Sans Variable', system-ui, sans-serif);
  --tc-mono: var(--mono, 'DM Mono', ui-monospace, monospace);
  --tc-card-width: clamp(272px, 86vw, 470px);
  --tc-card-gap: clamp(28px, 4.4vw, 56px);
  --tc-pad: clamp(12px, 2.2vw, 18px);
  --tc-phone-gap: clamp(8px, 1.6vw, 14px);

  position: relative;
  width: 100%;
  color: var(--tc-ink);
  font-family: var(--tc-body);
}

.tc-viewport {
  position: relative;
  width: 100%;
  overflow: hidden;
  padding-block: clamp(8px, 1.6vw, 14px) clamp(16px, 2.6vw, 24px);
  touch-action: pan-y;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  cursor: default;
}

.tc-track {
  display: flex;
  align-items: stretch;
  gap: var(--tc-card-gap);
  width: max-content;
  margin: 0;
  padding: 0;
  list-style: none;
  transform: translate3d(0, 0, 0);
  will-change: transform;
}

.tc-card {
  display: flex;
  flex: 0 0 auto;
  flex-direction: column;
  gap: clamp(10px, 1.8vw, 14px);
  box-sizing: border-box;
  width: var(--tc-card-width);
  margin: 0;
  padding: var(--tc-pad);
  border: 1px solid var(--tc-line);
  border-radius: clamp(20px, 2.6vw, 28px);
  background: var(--tc-card);
  box-shadow:
    0 24px 44px -34px var(--tc-shadow),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
  transition:
    background-color 0.25s ease,
    border-color 0.25s ease;
}

.tc-name {
  margin: 0;
  padding-inline: 2px;
  overflow: hidden;
  color: var(--tc-ink);
  font-family: var(--tc-display);
  font-size: clamp(1.04rem, 1.8vw, 1.32rem);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.1;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tc-phones {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--tc-phone-gap);
  align-items: start;
}

.tc-shot {
  display: flex;
  flex-direction: column;
  gap: clamp(7px, 1.2vw, 10px);
  min-width: 0;
  margin: 0;
}

.tc-shot :deep(.device-frame) {
  width: 100%;
}

.tc-shot figcaption {
  display: flex;
  align-items: center;
  gap: 6px;
  padding-inline: 2px;
  color: var(--tc-muted);
  font-family: var(--tc-mono);
  font-size: clamp(0.66rem, 1.3vw, 0.72rem);
  font-weight: 500;
  letter-spacing: 0.08em;
  line-height: 1.2;
  text-transform: uppercase;
}

.tc-shot figcaption::before {
  content: '';
  flex: 0 0 auto;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--tc-accent);
}

.tc-img {
  display: block;
  width: 100%;
  height: 100%;
  max-width: none;
  object-fit: cover;
  object-position: top center;
  pointer-events: none;
  user-select: none;
  -webkit-user-select: none;
  -webkit-user-drag: none;
}

.tc-hint {
  margin: 2px 4px 0 0;
  color: var(--tc-muted);
  font-family: var(--tc-mono);
  font-size: 0.62rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-align: right;
  text-transform: uppercase;
  user-select: none;
  -webkit-user-select: none;
}

.tc-viewport--static {
  overflow: visible;
  padding-block: 0;
  touch-action: auto;
  user-select: auto;
  -webkit-user-select: auto;
  -webkit-touch-callout: auto;
}

.tc-track--static {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 310px), 1fr));
  gap: clamp(16px, 2.2vw, 26px);
  width: 100%;
  transform: none;
  will-change: auto;
}

.tc-track--static .tc-card {
  width: 100%;
  min-width: 0;
}

@media (prefers-reduced-motion: reduce) {
  .tc-card {
    transition: none;
  }
}
</style>
