<script setup>
import { computed, reactive, useId, watch } from 'vue'
import { ClipboardList, History } from 'lucide-vue-next'

const props = defineProps({
  lightImage: { type: String, default: '' },
  darkImage: { type: String, default: '' },
  lightAlt: { type: String, default: 'Tread Control history screen in light mode' },
  darkAlt: { type: String, default: 'Tread Control walk summary in dark mode' },
  lightLabel: { type: String, default: 'History' },
  darkLabel: { type: String, default: 'Summary' },
  mediaPaths: { type: Object, default: null },
  heading: { type: String, default: 'Walks worth keeping.' },
  line: { type: String, default: 'History and summary, both on your phone.' },
})

const uid = useId()
const titleId = `history-title-${uid}`

const lightSrc = computed(() => {
  const value =
    props.lightImage || props.mediaPaths?.light || props.mediaPaths?.history || ''
  return typeof value === 'string' ? value.trim() : ''
})

const darkSrc = computed(() => {
  const value =
    props.darkImage || props.mediaPaths?.dark || props.mediaPaths?.summary || ''
  return typeof value === 'string' ? value.trim() : ''
})

const failed = reactive({ light: false, dark: false })

watch(lightSrc, () => {
  failed.light = false
})

watch(darkSrc, () => {
  failed.dark = false
})

const screens = computed(() => [
  {
    key: 'light',
    label: props.lightLabel,
    alt: props.lightAlt,
    icon: History,
    src: failed.light ? '' : lightSrc.value,
  },
  {
    key: 'dark',
    label: props.darkLabel,
    alt: props.darkAlt,
    icon: ClipboardList,
    src: failed.dark ? '' : darkSrc.value,
  },
])

function fail(key) {
  failed[key] = true
}
</script>

<template>
  <section class="history" :aria-labelledby="titleId">
    <header class="history-head">
      <p class="kicker">History and summary</p>
      <h3 :id="titleId" class="title">{{ heading }}</h3>
      <p class="line">{{ line }}</p>
    </header>

    <div class="screens">
      <figure v-for="(screen, index) in screens" :key="screen.key" class="screen">
        <div class="frame">
          <img
            v-if="screen.src"
            :src="screen.src"
            :alt="screen.alt"
            loading="lazy"
            decoding="async"
            @error="fail(screen.key)"
          />
          <div
            v-else
            class="placeholder"
            role="img"
            :aria-label="`${screen.label} screenshot coming soon.`"
          >
            <component :is="screen.icon" :size="26" :stroke-width="1.6" aria-hidden="true" />
            <span class="ph-note">Screenshot coming soon.</span>
          </div>
        </div>
        <figcaption>
          <span class="cap-index" aria-hidden="true">0{{ index + 1 }}</span>
          {{ screen.label }}
        </figcaption>
      </figure>
    </div>
  </section>
</template>

<style scoped>
.history {
  --hs-ink: var(--ink, #15201c);
  --hs-ink-soft: var(--ink-soft, #3d4b45);
  --hs-muted: var(--muted, #69756e);
  --hs-card: var(--card, #fffdf8);
  --hs-line: var(--line, rgba(21, 32, 28, 0.12));
  --hs-accent: var(--accent, #0b7a6c);
  --hs-display: var(--display, 'Bricolage Grotesque Variable', system-ui, sans-serif);
  --hs-body: var(--body, 'Instrument Sans Variable', system-ui, sans-serif);
  --hs-mono: var(--mono, 'DM Mono', ui-monospace, monospace);

  color: var(--hs-ink);
  font-family: var(--hs-body);
}

.history-head {
  max-width: 560px;
  margin-bottom: 18px;
}

.kicker {
  margin: 0 0 8px;
  color: var(--hs-accent);
  font-family: var(--hs-mono);
  font-size: 0.68rem;
  font-weight: 500;
  letter-spacing: 0.09em;
  text-transform: uppercase;
}

.title {
  margin: 0 0 6px;
  color: var(--hs-ink);
  font-family: var(--hs-display);
  font-size: clamp(1.5rem, 2.6vw, 2.1rem);
  font-weight: 700;
  letter-spacing: -0.035em;
  line-height: 1.05;
}

.line {
  margin: 0;
  color: var(--hs-muted);
  font-size: 0.94rem;
  line-height: 1.45;
}

.screens {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(12px, 2vw, 22px);
  max-width: 720px;
}

.screen {
  min-width: 0;
  margin: 0;
}

.frame {
  position: relative;
  aspect-ratio: 9 / 16.5;
  overflow: hidden;
  border: 1px solid var(--hs-line);
  border-radius: 20px;
  background: color-mix(in srgb, var(--hs-ink) 5%, var(--hs-card));
  box-shadow: 0 22px 40px -34px rgba(0, 0, 0, 0.35);
}

.frame img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
}

.placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 100%;
  padding: 16px;
  color: var(--hs-muted);
  text-align: center;
}

.placeholder svg {
  color: var(--hs-accent);
}

.ph-note {
  font-size: 0.8rem;
  line-height: 1.35;
}

figcaption {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  color: var(--hs-ink-soft);
  font-family: var(--hs-mono);
  font-size: 0.66rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.cap-index {
  color: var(--hs-muted);
}

@media (max-width: 359.98px) {
  .screens {
    grid-template-columns: 1fr;
  }
}
</style>
