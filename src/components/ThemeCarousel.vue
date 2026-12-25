<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import DeviceFrame from './DeviceFrame.vue'
import { usePrefersReducedMotion } from '../composables/usePrefersReducedMotion'
import {
  CAROUSEL_PHYSICS,
  computeContentFlingVelocity,
  createCruiseState,
  createTrainStartState,
  flingStateFromVelocity,
  stepCarouselPhysics,
  wrapPosition,
} from './themeCarouselPhysics'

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
  label: { type: String, default: 'Walk themes' },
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
      altLight: `Walk app screenshot, ${name} theme in Light mode`,
      altDark: `Walk app screenshot, ${name} theme in Dark mode`,
    }
  })
})

const prefersReducedMotion = usePrefersReducedMotion()
const rootEl = ref(null)
const trackEl = ref(null)
const isDragging = ref(false)
const copies = computed(() => (prefersReducedMotion.value ? 1 : 2))

let period = 0
let position = 0
let physicsState = createCruiseState()
let drag = null
let activePointerId = null
let rafId = 0
let lastFrame = null
let pageVisible = true
let inView = true
let resizeObserver = null
let intersectionObserver = null

function nowMs() {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now()
}

function shouldRun() {
  return Boolean(
    !prefersReducedMotion.value &&
      pageVisible &&
      inView &&
      !isDragging.value &&
      activePointerId === null &&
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
  if (elapsed > 0 && period > 0) {
    const step = stepCarouselPhysics(physicsState, elapsed)
    physicsState = step.state
    position = wrapPosition(position + step.distance, period)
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

function clearDragState() {
  const pointerId = activePointerId
  activePointerId = null
  drag = null
  isDragging.value = false
  if (pointerId !== null && rootEl.value?.hasPointerCapture?.(pointerId)) {
    try {
      rootEl.value.releasePointerCapture(pointerId)
    } catch {
      // Capture may already be gone after pointerup or pointercancel.
    }
  }
}

function cancelDragToRestart() {
  if (activePointerId === null && !drag) return
  clearDragState()
  physicsState = createTrainStartState()
}

function addDragSample(x) {
  if (!drag) return
  const t = nowMs()
  drag.samples.push({ x, t })
  const cutoff = t - CAROUSEL_PHYSICS.velocityWindowMs * 2
  while (drag.samples.length > 2 && drag.samples[0].t < cutoff) {
    drag.samples.shift()
  }
}

function onVisibilityChange() {
  pageVisible = document.visibilityState !== 'hidden'
  if (!pageVisible) cancelDragToRestart()
  syncMotion()
}

function onWindowBlur() {
  if (activePointerId === null) return
  cancelDragToRestart()
  syncMotion()
}

function onPointerDown(event) {
  if (prefersReducedMotion.value || period <= 0) return
  if (event.pointerType === 'mouse' && event.button !== 0) return
  if (activePointerId !== null) return
  activePointerId = event.pointerId
  drag = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startPosition: position,
    samples: [{ x: event.clientX, t: nowMs() }],
  }
  isDragging.value = true
  stopLoop()
  try {
    rootEl.value?.setPointerCapture?.(event.pointerId)
  } catch {
    // Pointer capture is an enhancement; root pointer handlers still work.
  }
}

function onPointerMove(event) {
  if (!drag || event.pointerId !== activePointerId) return
  const deltaX = event.clientX - drag.startX
  position = wrapPosition(drag.startPosition - deltaX, period)
  addDragSample(event.clientX)
  applyTransform()
}

function finishPointer(event, allowFling) {
  if (!drag || event.pointerId !== activePointerId) return
  let releaseVelocity = 0
  if (allowFling) {
    addDragSample(event.clientX)
    releaseVelocity = computeContentFlingVelocity(drag.samples)
  }
  clearDragState()
  physicsState = allowFling
    ? flingStateFromVelocity(releaseVelocity)
    : createTrainStartState()
  syncMotion()
}

function onPointerUp(event) {
  finishPointer(event, true)
}

function onPointerCancel(event) {
  finishPointer(event, false)
}

function onLostPointerCapture(event) {
  if (event.pointerId !== activePointerId) return
  finishPointer(event, false)
}

watch(
  prefersReducedMotion,
  (reduced) => {
    teardownObservers()
    stopLoop()
    clearDragState()
    if (reduced) {
      period = 0
      position = 0
      physicsState = createCruiseState()
      if (trackEl.value) trackEl.value.style.transform = ''
      return
    }
    physicsState = createCruiseState()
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
  physicsState = createCruiseState()
  setupObservers()
  measurePeriod()
  syncMotion()
})

onBeforeUnmount(() => {
  stopLoop()
  teardownObservers()
  clearDragState()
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
    :class="{
      'theme-carousel--static': prefersReducedMotion,
      'theme-carousel--dragging': isDragging,
    }"
    :aria-label="label"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerCancel"
    @lostpointercapture="onLostPointerCapture"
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
  cursor: grab;
}

.theme-carousel--dragging .tc-viewport {
  cursor: grabbing;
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

.tc-viewport--static {
  box-sizing: border-box;
  max-width: 1220px;
  margin-inline: auto;
  padding-block: 0;
  padding-inline: clamp(20px, 4vw, 40px);
  overflow: visible;
  touch-action: auto;
  user-select: auto;
  -webkit-user-select: auto;
  -webkit-touch-callout: auto;
  cursor: auto;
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
