<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  Bluetooth,
  Check,
  Download,
  Gauge,
  Pause,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-vue-next'
import SiteHeader from './components/SiteHeader.vue'
import HeroStage from './components/HeroStage.vue'
import MediaFrame from './components/MediaFrame.vue'
import SiteFooter from './components/SiteFooter.vue'

const STORAGE_KEY = 'tread-control-theme'
const THEME_COLORS = { light: '#f6f2ea', dark: '#0b1119' }

function readStoredTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === 'light' || saved === 'dark' ? saved : null
  } catch {
    return null
  }
}

function preferredTheme() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function applyTheme(value) {
  document.documentElement.setAttribute('data-bs-theme', value)
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', THEME_COLORS[value])
}

const theme = ref(readStoredTheme() ?? preferredTheme())
applyTheme(theme.value)

function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
}

watch(theme, (value) => {
  applyTheme(value)
  try {
    localStorage.setItem(STORAGE_KEY, value)
  } catch {
    // Storage can be blocked; the theme still applies for this visit.
  }
})

let colorSchemeQuery = null

function handleSystemChange(event) {
  if (readStoredTheme() !== null) return
  theme.value = event.matches ? 'dark' : 'light'
}

onMounted(() => {
  if (!window.matchMedia) return
  colorSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)')
  colorSchemeQuery.addEventListener?.('change', handleSystemChange)
})

onBeforeUnmount(() => {
  colorSchemeQuery?.removeEventListener?.('change', handleSystemChange)
})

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

const activeIndex = ref(palettes.findIndex((palette) => palette.name === 'Dashboard'))
const activePalette = computed(() => palettes[activeIndex.value] || palettes[0])

const features = [
  {
    icon: Gauge,
    title: 'Glanceable dashboard',
    copy: 'Time, speed, incline, steps. All oversized.',
  },
  {
    icon: SlidersHorizontal,
    title: 'One-tap control',
    copy: 'Nudge speed or incline. Skip the console.',
  },
  {
    icon: Pause,
    title: 'Pause anywhere',
    copy: 'Floating pause stays close in other apps.',
  },
]

const privacyPoints = [
  'Local runs',
  'No account, ads, or tracking',
  'Bluetooth only for your treadmill',
  'Internet only for updates',
]
</script>

<template>
  <div id="top" class="page">
    <a class="skip-link" href="#main">Skip to content</a>

    <SiteHeader :theme="theme" @toggle-theme="toggleTheme" />

    <main id="main">
      <!-- Hero -->
      <section class="hero" aria-labelledby="hero-title">
        <div class="photo-backdrop hero-photo" aria-hidden="true">
          <span class="photo-tint"></span>
          <img
            class="photo-img"
            src="/media/backdrops/hero-sunrise-runners.webp"
            alt=""
            width="1920"
            height="1280"
            decoding="async"
            fetchpriority="high"
          />
          <span class="photo-scrim"></span>
          <span class="glow glow-hero-text"></span>
          <span class="glow glow-hero-stage"></span>
        </div>

        <div class="container">
          <div class="row align-items-center g-4 g-lg-5">
            <div class="col-lg-7">
              <div class="hero-copy">
                <p class="eyebrow">Treadmill companion</p>
                <h1 id="hero-title">Your treadmill, on your phone.</h1>
                <p class="hero-sub">Live speed, incline, steps, and tap-to-adjust control.</p>
                <div class="hero-actions">
                  <button type="button" class="cta-button" disabled>
                    <Download :size="18" aria-hidden="true" />
                    Android APK, coming soon.
                  </button>
                </div>
                <p class="compat-line">
                  <Bluetooth :size="15" aria-hidden="true" />
                  <span>Works with treadmills that speak FTMS, WiLink, or KingSmith.</span>
                </p>
              </div>
            </div>

            <div class="col-lg-5">
              <HeroStage />
            </div>
          </div>
        </div>
      </section>

      <!-- Features -->
      <section id="features" class="section section-features" aria-labelledby="features-title">
        <div class="container">
          <div class="section-head">
            <p class="eyebrow">Features</p>
            <h2 id="features-title">Built for the walk.</h2>
            <p class="section-sub">Glance, tap, keep going.</p>
          </div>

          <div class="row g-4">
            <div v-for="(feature, index) in features" :key="feature.title" class="col-md-4">
              <article class="feature-card">
                <div class="feature-top">
                  <span class="feature-icon" aria-hidden="true">
                    <component :is="feature.icon" :size="21" :stroke-width="2" />
                  </span>
                  <span class="feature-index" aria-hidden="true">0{{ index + 1 }}</span>
                </div>
                <h3>{{ feature.title }}</h3>
                <p>{{ feature.copy }}</p>
              </article>
            </div>
          </div>
        </div>
      </section>

      <!-- Live -->
      <section id="live" class="section section-live" aria-labelledby="live-title">
        <div class="photo-backdrop live-photo" aria-hidden="true">
          <span class="photo-tint"></span>
          <img
            class="photo-img"
            src="/media/backdrops/walk-motion-steps.webp"
            alt=""
            width="1800"
            height="1200"
            loading="lazy"
            decoding="async"
          />
          <span class="photo-scrim"></span>
          <span class="glow glow-live"></span>
        </div>

        <div class="container">
          <div class="live-panel">
            <div class="row align-items-center g-4 g-lg-5">
              <div class="col-lg-5">
                <p class="eyebrow eyebrow-on-deep">Away from the app</p>
                <h2 id="live-title">Pause follows you.</h2>
                <p class="live-sub">Switch apps. Pause without switching back.</p>
                <div class="live-tags" aria-label="Pause controls">
                  <span>Notification control</span>
                  <span>Floating pause</span>
                </div>
              </div>

              <div class="col-lg-7">
                <MediaFrame ratio="16 / 10">
                  <div
                    class="live-fallback"
                    role="img"
                    aria-label="Illustration of the pause control outside the app"
                  >
                    <span class="live-fallback-grid" aria-hidden="true"></span>

                    <div class="notif-card" aria-hidden="true">
                      <div class="notif-head">
                        <span class="notif-dot"></span>
                        <span>Tread Control</span>
                        <span class="notif-meta">now</span>
                      </div>
                      <div class="notif-body">
                        <div>
                          <span class="notif-label">Speed</span>
                          <strong>5.4 <small>km/h</small></strong>
                        </div>
                        <span class="notif-pause"><Pause :size="20" /></span>
                      </div>
                    </div>

                    <span class="float-pause" aria-hidden="true">
                      <Pause :size="14" :stroke-width="2.4" />
                      Pause
                    </span>
                  </div>
                </MediaFrame>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Themes -->
      <section id="themes" class="section section-themes" aria-labelledby="themes-title">
        <div class="container">
          <div class="section-head">
            <p class="eyebrow">Themes</p>
            <h2 id="themes-title">Eleven palettes. Light or dark.</h2>
            <p class="section-sub">Tap a palette to preview both modes.</p>
          </div>

          <div class="row g-4 g-lg-5 align-items-stretch">
            <div class="col-lg-5">
              <div
                class="theme-preview"
                :style="{ '--p-light': activePalette.light, '--p-dark': activePalette.dark }"
              >
                <div class="theme-preview-head">
                  <span class="label-mono">Preview</span>
                  <span class="theme-preview-name" aria-live="polite">{{ activePalette.name }}</span>
                </div>

                <div class="mode-card is-light">
                  <div class="mode-card-top">
                    <span>Light</span>
                    <span class="mode-dot" :style="{ background: activePalette.light }"></span>
                  </div>
                  <div class="mode-body">
                    <span class="mode-caption">Speed</span>
                    <div class="mode-value">5.4<small>km/h</small></div>
                    <div class="mode-track">
                      <span :style="{ width: '72%', background: activePalette.light }"></span>
                    </div>
                    <span class="mode-hex">{{ activePalette.light }}</span>
                  </div>
                </div>

                <div class="mode-card is-dark">
                  <div class="mode-card-top">
                    <span>Dark</span>
                    <span class="mode-dot" :style="{ background: activePalette.dark }"></span>
                  </div>
                  <div class="mode-body">
                    <span class="mode-caption">Speed</span>
                    <div class="mode-value">5.4<small>km/h</small></div>
                    <div class="mode-track">
                      <span :style="{ width: '72%', background: activePalette.dark }"></span>
                    </div>
                    <span class="mode-hex">{{ activePalette.dark }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="col-lg-7">
              <div class="theme-grid" role="group" aria-label="Theme palettes">
                <button
                  v-for="(palette, index) in palettes"
                  :key="palette.name"
                  type="button"
                  class="theme-chip"
                  :aria-pressed="activeIndex === index"
                  @click="activeIndex = index"
                >
                  <span class="theme-pair" aria-hidden="true">
                    <span :style="{ background: palette.light }"></span>
                    <span :style="{ background: palette.dark }"></span>
                  </span>
                  <span class="theme-chip-foot">
                    <span class="theme-name">{{ palette.name }}</span>
                    <span class="theme-check" aria-hidden="true">
                      <Check :size="12" :stroke-width="3" />
                    </span>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Privacy and compatibility -->
      <section id="privacy" class="section section-privacy" aria-labelledby="privacy-title">
        <div class="container">
          <div class="section-head">
            <p class="eyebrow">Privacy</p>
            <h2 id="privacy-title">Quiet by default.</h2>
            <p class="section-sub">Local runs. No account, no ads, no tracking.</p>
          </div>

          <div class="spec-card">
            <div class="spec-grid">
              <div class="spec-col">
                <p class="spec-label">
                  <Bluetooth :size="16" aria-hidden="true" />
                  Compatibility
                </p>
                <p class="compat-statement">
                  Works with treadmills that speak FTMS, WiLink, or KingSmith.
                </p>
                <ul class="spec-tags" aria-label="Supported protocols">
                  <li>FTMS</li>
                  <li>WiLink</li>
                  <li>KingSmith</li>
                </ul>
              </div>

              <div class="spec-col">
                <p class="spec-label">
                  <ShieldCheck :size="16" aria-hidden="true" />
                  Privacy
                </p>
                <ul class="privacy-list">
                  <li v-for="point in privacyPoints" :key="point" class="privacy-row">
                    <span class="privacy-check" aria-hidden="true">
                      <Check :size="13" :stroke-width="3" />
                    </span>
                    <span>{{ point }}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Download -->
      <section id="download" class="section section-download" aria-labelledby="download-title">
        <div class="container">
          <div class="download-card">
            <div class="photo-backdrop download-photo" aria-hidden="true">
              <span class="photo-tint"></span>
              <img
                class="photo-img"
                src="/media/backdrops/shoes-lacing-closeup.webp"
                alt=""
                width="1600"
                height="1066"
                loading="lazy"
                decoding="async"
              />
              <span class="photo-scrim"></span>
              <span class="glow glow-download"></span>
            </div>

            <p class="eyebrow">Android</p>
            <h2 id="download-title">Almost in your pocket.</h2>
            <p class="download-sub">No signup, no waitlist. Just one APK.</p>
            <button type="button" class="cta-button" disabled>
              <Download :size="18" aria-hidden="true" />
              Android APK, coming soon.
            </button>
            <p class="download-meta">Android 8.0 and up</p>
          </div>
        </div>
      </section>
    </main>

    <SiteFooter />
  </div>
</template>
