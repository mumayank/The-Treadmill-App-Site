<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { usePrefersReducedMotion } from '../composables/usePrefersReducedMotion'

const MAX_ZOOM = 3
const DEFAULT_ZOOM = 1.5
const REVEAL_START_SCALE = 1.05

const props = defineProps({
  src: { type: String, required: true },
  alt: { type: String, default: '' },
  focusX: { type: Number, default: 0.5 },
  focusY: { type: Number, default: 0.5 },
  zoom: { type: Number, default: DEFAULT_ZOOM },
  ratio: { type: [String, Number], default: '4 / 3' },
  reveal: { type: Boolean, default: false },
})

const rootEl = ref(null)
const stageEl = ref(null)
const imgEl = ref(null)
const box = ref({ w: 0, h: 0 })
const natural = ref({ w: 0, h: 0 })
const prefersReducedMotion = usePrefersReducedMotion()

let resizeObserver = null
let revealTween = null

function clamp01(value, fallback) {
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.min(1, Math.max(0, number))
}

const focus = computed(() => ({
  x: clamp01(props.focusX, 0.5),
  y: clamp01(props.focusY, 0.5),
}))

const rawZoom = computed(() => {
  const value = Number(props.zoom)
  if (!Number.isFinite(value)) return DEFAULT_ZOOM
  return Math.min(MAX_ZOOM, Math.max(1, value))
})

const ratioStyle = computed(() => {
  if (!props.ratio || props.ratio === 'auto') return undefined
  return { aspectRatio: String(props.ratio) }
})

/*
 * The image renders whole (object-fit: contain) inside the box and is then
 * scaled and translated in layout space. The requested zoom is relative to a
 * cover crop, the focus point is kept as centered as the frame allows, and the
 * scale never passes 3x the source pixels.
 */
const layout = computed(() => {
  const W = box.value.w
  const H = box.value.h
  const Iw = natural.value.w
  const Ih = natural.value.h
  if (!W || !H || !Iw || !Ih) return null

  const contain = Math.min(W / Iw, H / Ih)
  const cw = Iw * contain
  const ch = Ih * contain
  const cox = (W - cw) / 2
  const coy = (H - ch) / 2
  const cover = Math.max(W / Iw, H / Ih)
  const maxZoomForSource = Math.max(1, MAX_ZOOM / cover)
  const zoom = Math.min(rawZoom.value, maxZoomForSource)
  const z = (cover / contain) * zoom
  const px = cox + focus.value.x * cw
  const py = coy + focus.value.y * ch

  const minX = W - z * (cox + cw)
  const maxX = -z * cox
  const minY = H - z * (coy + ch)
  const maxY = -z * coy
  const dx = Math.min(maxX, Math.max(minX, W / 2 - z * px))
  const dy = Math.min(maxY, Math.max(minY, H / 2 - z * py))

  return { z, dx, dy }
})

const imageStyle = computed(() => {
  const current = layout.value
  if (!current) {
    const { x, y } = focus.value
    return {
      objectFit: 'cover',
      transformOrigin: `${(x * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`,
      transform: `scale(${rawZoom.value})`,
    }
  }
  return {
    objectFit: 'contain',
    transformOrigin: '0 0',
    transform: `translate(${current.dx.toFixed(2)}px, ${current.dy.toFixed(2)}px) scale(${current.z.toFixed(4)})`,
  }
})

const revealActive = computed(() => props.reveal && !prefersReducedMotion.value)

function measureBox() {
  const el = rootEl.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const w = Math.round(rect.width * 100) / 100
  const h = Math.round(rect.height * 100) / 100
  if (w !== box.value.w || h !== box.value.h) box.value = { w, h }
}

function onLoad(event) {
  const img = event.currentTarget
  natural.value = { w: img.naturalWidth || 0, h: img.naturalHeight || 0 }
  measureBox()
}

function onError() {
  natural.value = { w: 0, h: 0 }
}

watch(
  () => props.src,
  () => {
    natural.value = { w: 0, h: 0 }
  }
)

function teardownReveal() {
  if (!revealTween) return
  const trigger = revealTween.scrollTrigger
  revealTween.kill()
  if (trigger) trigger.kill()
  revealTween = null
  if (stageEl.value) gsap.set(stageEl.value, { clearProps: 'transform' })
}

function setupReveal() {
  teardownReveal()
  if (!revealActive.value) return
  const stage = stageEl.value
  const root = rootEl.value
  if (!stage || !root) return
  gsap.registerPlugin(ScrollTrigger)
  revealTween = gsap.fromTo(
    stage,
    { scale: REVEAL_START_SCALE, transformOrigin: '50% 50%' },
    {
      scale: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: root,
        start: 'top 88%',
        end: 'top 48%',
        scrub: 0.5,
        invalidateOnRefresh: true,
      },
    }
  )
}

watch(revealActive, setupReveal, { flush: 'post' })

onMounted(() => {
  measureBox()
  const img = imgEl.value
  if (img && img.complete && img.naturalWidth) {
    natural.value = { w: img.naturalWidth, h: img.naturalHeight }
  }
  if (typeof ResizeObserver !== 'undefined' && rootEl.value) {
    resizeObserver = new ResizeObserver(measureBox)
    resizeObserver.observe(rootEl.value)
  } else {
    window.addEventListener('resize', measureBox, { passive: true })
  }
  setupReveal()
})

onBeforeUnmount(() => {
  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }
  window.removeEventListener('resize', measureBox)
  teardownReveal()
})
</script>

<template>
  <div ref="rootEl" class="zoom-crop" :style="ratioStyle">
    <div ref="stageEl" class="zoom-crop__stage">
      <img
        ref="imgEl"
        class="zoom-crop__img"
        :src="src"
        :alt="alt"
        :style="imageStyle"
        draggable="false"
        decoding="async"
        loading="lazy"
        @load="onLoad"
        @error="onError"
      />
    </div>
  </div>
</template>

<style scoped>
.zoom-crop {
  position: relative;
  width: 100%;
  overflow: hidden;
  border-radius: var(--zc-radius, 22px);
  background: var(--zc-bg, var(--paper-2, #eee8dc));
  isolation: isolate;
  contain: paint;
}

.zoom-crop__stage {
  position: absolute;
  inset: 0;
}

.zoom-crop__img {
  display: block;
  width: 100%;
  height: 100%;
  max-width: none;
  object-fit: cover;
  object-position: center;
  user-select: none;
  -webkit-user-drag: none;
}
</style>
