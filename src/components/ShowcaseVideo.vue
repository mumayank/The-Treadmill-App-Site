<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { usePrefersReducedMotion } from '../composables/usePrefersReducedMotion'

const props = defineProps({
  src: { type: String, required: true },
  poster: { type: String, default: '' },
  label: { type: String, required: true },
  loop: { type: Boolean, default: true },
  threshold: { type: Number, default: 0.55 },
})

const THRESHOLD_STEPS = Array.from({ length: 21 }, (_, index) => index * 0.05)

const videoEl = ref(null)
const prefersReducedMotion = usePrefersReducedMotion()

let observer = null
let shouldPlay = false
let inView = false
let pageVisible = true
let viewportHeight = 0
let elementHeight = 0

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function resetTime() {
  const video = videoEl.value
  if (!video || video.readyState < 1) return
  try {
    if (video.currentTime !== 0) video.currentTime = 0
  } catch {
    // Ignore: metadata is not seekable yet.
  }
}

function pauseVideo(reset) {
  const video = videoEl.value
  if (!video) return
  video.pause()
  if (reset) resetTime()
}

function playVideo() {
  const video = videoEl.value
  if (!video || !shouldPlay || !inView || !pageVisible || prefersReducedMotion.value) return
  video.muted = true
  const started = video.play()
  if (started && typeof started.catch === 'function') {
    started.catch(() => {
      // Autoplay can be refused; the poster stays visible without controls.
    })
  }
}

function readMetrics() {
  const video = videoEl.value
  viewportHeight = typeof window === 'undefined' ? 0 : window.innerHeight || 0
  elementHeight = video ? video.getBoundingClientRect().height : 0
}

function enterThreshold() {
  const requested = Number(props.threshold)
  const base = Number.isFinite(requested) ? clamp(requested, 0.1, 0.95) : 0.55
  if (elementHeight > viewportHeight && viewportHeight > 0) {
    // Tall crops cannot reach the base ratio on a small screen.
    return Math.min(base, Math.max(0.15, (viewportHeight * 0.6) / elementHeight))
  }
  return base
}

function onEnter() {
  if (prefersReducedMotion.value) return
  shouldPlay = true
  inView = true
  resetTime()
  playVideo()
}

function onLeave() {
  shouldPlay = false
  inView = false
  pauseVideo(true)
}

function onIntersect(entries) {
  const entry = entries[entries.length - 1]
  if (!entry) return
  const enterAt = enterThreshold()
  const exitAt = Math.min(enterAt, Math.max(0.05, enterAt * 0.5))
  const ratio = entry.intersectionRatio
  const isIn = entry.isIntersecting && ratio >= enterAt
  const isOut = !entry.isIntersecting || ratio <= exitAt
  if (isIn) {
    if (!inView) onEnter()
  } else if (isOut && (inView || shouldPlay)) {
    onLeave()
  }
}

function disconnectObserver() {
  if (!observer) return
  observer.disconnect()
  observer = null
}

function connectObserver() {
  disconnectObserver()
  const video = videoEl.value
  if (!video || prefersReducedMotion.value) return
  if (typeof IntersectionObserver === 'undefined') return
  readMetrics()
  observer = new IntersectionObserver(onIntersect, { threshold: THRESHOLD_STEPS })
  observer.observe(video)
}

function onCanPlay() {
  if (shouldPlay && inView && pageVisible) playVideo()
}

function onVisibilityChange() {
  pageVisible = document.visibilityState !== 'hidden'
  const video = videoEl.value
  if (!video) return
  if (!pageVisible) {
    video.pause()
  } else if (shouldPlay && inView) {
    playVideo()
  }
}

watch(prefersReducedMotion, (reduced) => {
  if (reduced) {
    disconnectObserver()
    onLeave()
  } else {
    connectObserver()
  }
})

onMounted(() => {
  pageVisible = typeof document === 'undefined' || document.visibilityState !== 'hidden'
  const video = videoEl.value
  if (video) video.muted = true
  document.addEventListener('visibilitychange', onVisibilityChange)
  window.addEventListener('resize', readMetrics, { passive: true })
  if (!prefersReducedMotion.value) connectObserver()
})

onBeforeUnmount(() => {
  disconnectObserver()
  document.removeEventListener('visibilitychange', onVisibilityChange)
  window.removeEventListener('resize', readMetrics)
  pauseVideo(false)
})
</script>

<template>
  <div class="showcase-video">
    <video
      ref="videoEl"
      class="showcase-video__media"
      :src="src"
      :poster="poster || undefined"
      :loop="loop"
      :aria-label="label"
      role="img"
      muted
      playsinline
      preload="metadata"
      disablepictureinpicture
      tabindex="-1"
      @canplay="onCanPlay"
    />
  </div>
</template>

<style scoped>
.showcase-video {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  aspect-ratio: var(--sv-aspect, 9 / 19.5);
  overflow: hidden;
  background: var(--sv-bg, var(--deep, #101a18));
  isolation: isolate;
}

.showcase-video__media {
  display: block;
  width: 100%;
  height: 100%;
  max-width: none;
  object-fit: cover;
  object-position: center;
  border: 0;
  pointer-events: none;
  background: transparent;
}

.showcase-video__media::-webkit-media-controls,
.showcase-video__media::-webkit-media-controls-enclosure,
.showcase-video__media::-webkit-media-controls-panel {
  display: none !important;
  -webkit-appearance: none;
  appearance: none;
}
</style>
