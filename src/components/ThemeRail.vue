<script setup>
import { computed, ref, useId, watch } from 'vue'

const palettes = [
  { name: 'Base', light: '#0B7A6C', dark: '#5CE0CE' },
  { name: 'Editorial', light: '#A3291B', dark: '#D94B31' },
  { name: 'Swiss', light: '#E30613', dark: '#E30613' },
  { name: 'Brutalist', light: '#FF2E93', dark: '#D9FF3F' },
  { name: 'Calm', light: '#5D9C83', dark: '#9AD8BC' },
  { name: 'Cluster', light: '#0B6B3A', dark: '#3DFF8F' },
  { name: 'Retro', light: '#BF4C16', dark: '#EA8A3E' },
  { name: 'Luxury', light: '#8A7350', dark: '#C2AD86' },
  { name: 'Playful', light: '#00A57C', dark: '#7CF5C9' },
  { name: 'Dashboard', light: '#1F63F0', dark: '#4D8DFF' },
  { name: 'HUD', light: '#067A99', dark: '#37E9FF' },
]

const props = defineProps({
  shots: { type: [Object, Array], default: null },
  initial: { type: [String, Number], default: 'Base' },
  heading: { type: String, default: 'Pick a look.' },
  line: { type: String, default: 'Tap a palette to preview light and dark.' },
})

const emit = defineEmits(['select'])

const uid = useId()
const headingId = `theme-rail-title-${uid}`

function resolveName(value) {
  if (typeof value === 'number' && palettes[value]) return palettes[value].name
  if (typeof value === 'string') {
    const match = palettes.find((item) => item.name.toLowerCase() === value.toLowerCase())
    if (match) return match.name
  }
  return palettes[0].name
}

const selectedName = ref(resolveName(props.initial))
const failed = ref({})
const buttons = []

const selectedIndex = computed(() =>
  palettes.findIndex((item) => item.name === selectedName.value),
)
const selected = computed(() => palettes[selectedIndex.value] ?? palettes[0])

function setButton(el, index) {
  if (el) buttons[index] = el
}

function select(palette) {
  selectedName.value = palette.name
  emit('select', palette)
}

function move(index, step) {
  const next = (index + step + palettes.length) % palettes.length
  select(palettes[next])
  buttons[next]?.focus()
}

function onKeydown(event, index) {
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
    event.preventDefault()
    move(index, 1)
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
    event.preventDefault()
    move(index, -1)
  } else if (event.key === 'Home') {
    event.preventDefault()
    select(palettes[0])
    buttons[0]?.focus()
  } else if (event.key === 'End') {
    event.preventDefault()
    const last = palettes.length - 1
    select(palettes[last])
    buttons[last]?.focus()
  }
}

function rawShot(name, index) {
  const source = props.shots
  if (!source) return null
  if (Array.isArray(source)) return source[index] ?? null
  if (typeof source === 'object') {
    if (source[name]) return source[name]
    const key = Object.keys(source).find(
      (item) => item.toLowerCase() === name.toLowerCase() || item === String(index),
    )
    return key ? source[key] : null
  }
  return null
}

function cleanShot(entry) {
  if (!entry || typeof entry !== 'object') return null
  const light = typeof entry.light === 'string' ? entry.light.trim() : ''
  const dark = typeof entry.dark === 'string' ? entry.dark.trim() : ''
  return light || dark ? { light, dark } : null
}

const selectedShot = computed(() =>
  cleanShot(rawShot(selectedName.value, selectedIndex.value)),
)

const shotImages = computed(() => {
  const shot = selectedShot.value
  if (!shot) return []
  return [
    { key: 'light', label: 'Light', url: shot.light },
    { key: 'dark', label: 'Dark', url: shot.dark },
  ].filter((item) => item.url && !failed.value[item.url])
})

function markFailed(url) {
  failed.value = { ...failed.value, [url]: true }
}

watch(
  () => props.initial,
  (value) => {
    selectedName.value = resolveName(value)
  },
)
</script>

<template>
  <section class="theme-rail" :aria-labelledby="headingId">
    <header class="rail-head">
      <p class="rail-kicker">Eleven palettes</p>
      <h3 :id="headingId" class="rail-title">{{ heading }}</h3>
      <p class="rail-line">{{ line }}</p>
    </header>

    <div class="rail-grid" role="group" aria-label="App palettes">
      <button
        v-for="(palette, index) in palettes"
        :key="palette.name"
        :ref="(el) => setButton(el, index)"
        type="button"
        class="palette"
        :class="{ 'is-active': selectedName === palette.name }"
        :aria-pressed="selectedName === palette.name"
        :title="`${palette.name}: ${palette.light} light, ${palette.dark} dark`"
        @click="select(palette)"
        @keydown="onKeydown($event, index)"
      >
        <span class="pair" aria-hidden="true">
          <span class="chip" :style="{ backgroundColor: palette.light }"></span>
          <span class="chip" :style="{ backgroundColor: palette.dark }"></span>
        </span>
        <span class="palette-name">{{ palette.name }}</span>
      </button>
    </div>

    <div class="rail-stage" :class="{ 'has-shots': shotImages.length > 0 }">
      <div class="pair-card">
        <div class="pair-big" aria-hidden="true">
          <span :style="{ backgroundColor: selected.light }"></span>
          <span :style="{ backgroundColor: selected.dark }"></span>
        </div>
        <div class="pair-meta">
          <h4 class="pair-name">{{ selected.name }}</h4>
          <dl class="pair-values">
            <div>
              <dt>Light</dt>
              <dd>{{ selected.light }}</dd>
            </div>
            <div>
              <dt>Dark</dt>
              <dd>{{ selected.dark }}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div v-if="shotImages.length" class="rail-shots">
        <figure v-for="shot in shotImages" :key="shot.key" class="rail-shot">
          <img
            :src="shot.url"
            :alt="`${selected.name} palette in ${shot.label.toLowerCase()} mode`"
            loading="lazy"
            decoding="async"
            @error="markFailed(shot.url)"
          />
          <figcaption>{{ shot.label }}</figcaption>
        </figure>
      </div>
    </div>
  </section>
</template>

<style scoped>
.theme-rail {
  --tr-ink: var(--ink, #15201c);
  --tr-ink-soft: var(--ink-soft, #3d4b45);
  --tr-muted: var(--muted, #69756e);
  --tr-card: var(--card, #fffdf8);
  --tr-line: var(--line, rgba(21, 32, 28, 0.12));
  --tr-accent: var(--accent, #0b7a6c);
  --tr-blue: var(--blue, #1f63f0);
  --tr-display: var(--display, 'Bricolage Grotesque Variable', system-ui, sans-serif);
  --tr-body: var(--body, 'Instrument Sans Variable', system-ui, sans-serif);
  --tr-mono: var(--mono, 'DM Mono', ui-monospace, monospace);

  color: var(--tr-ink);
  font-family: var(--tr-body);
}

.rail-head {
  margin-bottom: 18px;
}

.rail-kicker {
  margin: 0 0 8px;
  color: var(--tr-accent);
  font-family: var(--tr-mono);
  font-size: 0.68rem;
  font-weight: 500;
  letter-spacing: 0.09em;
  text-transform: uppercase;
}

.rail-title {
  margin: 0 0 6px;
  color: var(--tr-ink);
  font-family: var(--tr-display);
  font-size: clamp(1.5rem, 2.5vw, 2rem);
  font-weight: 700;
  letter-spacing: -0.035em;
  line-height: 1.05;
}

.rail-line {
  margin: 0;
  color: var(--tr-muted);
  font-size: 0.94rem;
  line-height: 1.45;
}

.rail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(92px, 1fr));
  gap: 10px;
}

.palette {
  display: flex;
  flex-direction: column;
  gap: 9px;
  min-width: 0;
  padding: 9px 9px 10px;
  appearance: none;
  border: 1px solid var(--tr-line);
  border-radius: 14px;
  background: color-mix(in srgb, var(--tr-card) 72%, transparent);
  color: var(--tr-ink-soft);
  font-family: var(--tr-body);
  font-size: 0.78rem;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition:
    transform 0.18s ease,
    border-color 0.18s ease,
    background 0.18s ease,
    box-shadow 0.18s ease;
}

.palette:hover {
  transform: translateY(-2px);
  border-color: color-mix(in srgb, var(--tr-ink) 32%, transparent);
  background: var(--tr-card);
}

.palette:focus-visible {
  outline: 2px solid var(--tr-blue);
  outline-offset: 2px;
}

.palette.is-active {
  border-color: var(--tr-ink);
  background: var(--tr-card);
  color: var(--tr-ink);
  box-shadow:
    0 0 0 1px var(--tr-ink),
    0 12px 22px -18px rgba(0, 0, 0, 0.3);
}

.pair {
  display: flex;
  gap: 2px;
  height: 40px;
  overflow: hidden;
  border-radius: 9px;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.08);
}

.chip {
  flex: 1;
}

.palette-name {
  overflow: hidden;
  letter-spacing: 0.01em;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rail-stage {
  display: grid;
  gap: 12px;
  margin-top: 16px;
}

.rail-stage.has-shots {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  align-items: stretch;
}

.pair-card {
  display: grid;
  gap: 12px;
  padding: 14px;
  border: 1px solid var(--tr-line);
  border-radius: 18px;
  background: var(--tr-card);
}

.pair-big {
  display: flex;
  gap: 3px;
  height: 118px;
  overflow: hidden;
  border-radius: 14px;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.08);
}

.pair-big span {
  flex: 1;
}

.pair-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 6px 16px;
}

.pair-name {
  margin: 0;
  color: var(--tr-ink);
  font-family: var(--tr-display);
  font-size: 1.15rem;
  font-weight: 700;
  letter-spacing: -0.025em;
  line-height: 1.1;
}

.pair-values {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  margin: 0;
}

.pair-values div {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.pair-values dt {
  color: var(--tr-muted);
  font-family: var(--tr-mono);
  font-size: 0.62rem;
  letter-spacing: 0.07em;
  text-transform: uppercase;
}

.pair-values dd {
  margin: 0;
  color: var(--tr-ink-soft);
  font-family: var(--tr-mono);
  font-size: 0.72rem;
  font-variant-numeric: tabular-nums;
}

.rail-shots {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(96px, 1fr));
  gap: 10px;
  align-content: start;
}

.rail-shot {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  margin: 0;
}

.rail-shot img {
  display: block;
  width: 100%;
  aspect-ratio: 9 / 20;
  object-fit: cover;
  object-position: top center;
  border: 1px solid var(--tr-line);
  border-radius: 14px;
  background: color-mix(in srgb, var(--tr-ink) 6%, transparent);
}

.rail-shot figcaption {
  color: var(--tr-muted);
  font-family: var(--tr-mono);
  font-size: 0.62rem;
  letter-spacing: 0.07em;
  text-transform: uppercase;
}

@media (max-width: 575.98px) {
  .rail-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .rail-stage.has-shots {
    grid-template-columns: 1fr;
  }

  .pair-big {
    height: 96px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .palette {
    transition: none;
  }

  .palette:hover {
    transform: none;
  }
}
</style>
