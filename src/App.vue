<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Bluetooth, Download } from 'lucide-vue-next'
import DeviceFrame from './components/DeviceFrame.vue'
import HistoryShowcase from './components/HistoryShowcase.vue'
import PrivacySection from './components/PrivacySection.vue'
import ShowcaseVideo from './components/ShowcaseVideo.vue'
import SiteFooter from './components/SiteFooter.vue'
import SiteHeader from './components/SiteHeader.vue'
import ThemeRail from './components/ThemeRail.vue'
import WhyStrip from './components/WhyStrip.vue'
import ZoomCrop from './components/ZoomCrop.vue'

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
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    meta.setAttribute('content', THEME_COLORS[value])
  })
}

const theme = ref(readStoredTheme() ?? preferredTheme())
let userChosenTheme = readStoredTheme() !== null
applyTheme(theme.value)

function setTheme(value, persist) {
  theme.value = value
  applyTheme(value)
  if (!persist) return
  userChosenTheme = true
  try {
    localStorage.setItem(STORAGE_KEY, value)
  } catch {
    // Storage can be blocked; the theme still applies for this visit.
  }
}

function toggleTheme() {
  setTheme(theme.value === 'dark' ? 'light' : 'dark', true)
}

let colorSchemeQuery = null

function handleSystemChange(event) {
  if (userChosenTheme || readStoredTheme() !== null) return
  setTheme(event.matches ? 'dark' : 'light', false)
}

onMounted(() => {
  if (!window.matchMedia) return
  colorSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)')
  colorSchemeQuery.addEventListener?.('change', handleSystemChange)
})

onBeforeUnmount(() => {
  colorSchemeQuery?.removeEventListener?.('change', handleSystemChange)
})

// Paths are relative to the built site root so the Vite base prefix works.
const media = {
  clip: 'media/dashboard-clip.mp4',
  poster: 'media/dashboard-poster.webp',
  dashboardLight: 'media/dashboard-light.webp',
  dashboardDark: 'media/dashboard-dark.webp',
  pausedDark: 'media/dashboard-paused-dark.webp',
  historyLight: 'media/history-light.webp',
  historyDark: 'media/history-dark.webp',
  summaryLight: 'media/summary-light.webp',
  summaryDark: 'media/summary-dark.webp',
  backdrops: {
    hero: 'media/backdrops/hero-sunrise-runners.webp',
    live: 'media/backdrops/walk-motion-steps.webp',
    download: 'media/backdrops/shoes-lacing-closeup.webp',
  },
}

const themeShots = {
  Base: { light: 'media/dashboard-light.webp', dark: 'media/dashboard-dark.webp' },
  Editorial: {
    light: 'media/themes/theme-01-editorial-light.webp',
    dark: 'media/themes/theme-01-editorial-dark.webp',
  },
  Swiss: {
    light: 'media/themes/theme-02-swiss-light.webp',
    dark: 'media/themes/theme-02-swiss-dark.webp',
  },
  Brutalist: {
    light: 'media/themes/theme-03-brutalist-light.webp',
    dark: 'media/themes/theme-03-brutalist-dark.webp',
  },
  Calm: {
    light: 'media/themes/theme-04-calm-light.webp',
    dark: 'media/themes/theme-04-calm-dark.webp',
  },
  Cluster: {
    light: 'media/themes/theme-05-cluster-light.webp',
    dark: 'media/themes/theme-05-cluster-dark.webp',
  },
  Retro: {
    light: 'media/themes/theme-06-retro-light.webp',
    dark: 'media/themes/theme-06-retro-dark.webp',
  },
  Luxury: {
    light: 'media/themes/theme-07-luxury-light.webp',
    dark: 'media/themes/theme-07-luxury-dark.webp',
  },
  Playful: {
    light: 'media/themes/theme-08-playful-light.webp',
    dark: 'media/themes/theme-08-playful-dark.webp',
  },
  Dashboard: {
    light: 'media/themes/theme-09-dashboard-light.webp',
    dark: 'media/themes/theme-09-dashboard-dark.webp',
  },
  HUD: {
    light: 'media/themes/theme-10-hud-light.webp',
    dark: 'media/themes/theme-10-hud-dark.webp',
  },
}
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
            :src="media.backdrops.hero"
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
              <div class="hero-stage">
                <span class="stage-ring" aria-hidden="true"></span>
                <span class="stage-glow" aria-hidden="true"></span>
                <span class="stage-note" aria-hidden="true">11 themes inside</span>
                <div class="hero-device">
                  <DeviceFrame aspect="9 / 20" label="Tread Control live dashboard clip">
                    <ShowcaseVideo
                      :src="media.clip"
                      :poster="media.poster"
                      label="Live dashboard clip, timer ticking from 42:01 to 42:12"
                      :threshold="0.4"
                    />
                  </DeviceFrame>
                </div>
              </div>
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

          <WhyStrip label="Why Tread Control" />

          <div class="row g-4 zoom-pair">
            <div class="col-md-6">
              <figure class="zoom-card">
                <ZoomCrop
                  class="zoom-crop-card"
                  :src="media.dashboardLight"
                  alt="Speed and incline controls closeup"
                  :focus-x="0.5"
                  :focus-y="0.635"
                  :zoom="1.25"
                  ratio="4 / 3"
                  reveal
                />
                <figcaption>Speed and incline</figcaption>
              </figure>
            </div>
            <div class="col-md-6">
              <figure class="zoom-card">
                <ZoomCrop
                  class="zoom-crop-card"
                  :src="media.dashboardDark"
                  alt="Pause button closeup"
                  :focus-x="0.59"
                  :focus-y="0.85"
                  :zoom="1.6"
                  ratio="4 / 3"
                  reveal
                />
                <figcaption>One-tap pause</figcaption>
              </figure>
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
            :src="media.backdrops.live"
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
              <div class="col-lg-6">
                <p class="eyebrow eyebrow-on-deep">Away from the app</p>
                <h2 id="live-title">Pause follows you.</h2>
                <p class="live-sub">Switch apps. Pause without switching back.</p>
                <div class="live-tags" aria-label="Pause controls">
                  <span>Paused state</span>
                  <span>Tap to resume</span>
                </div>
              </div>

              <div class="col-lg-6">
                <div class="live-stage">
                  <span class="stage-ring" aria-hidden="true"></span>
                  <span class="stage-glow" aria-hidden="true"></span>
                  <div class="live-device">
                    <DeviceFrame aspect="9 / 20" label="Paused dashboard in dark mode">
                      <img
                        class="device-shot"
                        :src="media.pausedDark"
                        alt="Paused dashboard showing 42:00 and 812 steps"
                        width="1080"
                        height="2400"
                        loading="lazy"
                        decoding="async"
                      />
                    </DeviceFrame>
                  </div>
                </div>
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

          <ThemeRail
            :shots="themeShots"
            initial="Base"
            heading="Pick a look."
            line="Tap a palette to preview both modes."
          />
        </div>
      </section>

      <!-- History and summary -->
      <section id="history" class="section section-history" aria-labelledby="history-title">
        <div class="container">
          <div class="section-head">
            <p class="eyebrow">History and summary</p>
            <h2 id="history-title">Walks worth keeping.</h2>
            <p class="section-sub">Every session saved on your phone.</p>
          </div>

          <div class="row g-4 g-lg-5 align-items-start">
            <div class="col-lg-6">
              <HistoryShowcase
                :light-image="media.historyLight"
                :dark-image="media.historyDark"
                light-alt="Tread Control workout history in light mode"
                dark-alt="Tread Control workout history in dark mode"
                light-label="History light"
                dark-label="History dark"
                heading="All walks, one view."
                line="Calendars, totals, and past sessions."
              />
            </div>

            <div class="col-lg-6">
              <div class="summary-block">
                <p class="eyebrow">Summary</p>
                <h3 class="summary-title">Share the win.</h3>
                <p class="summary-line">A clean recap of every walk.</p>

                <div class="summary-devices">
                  <figure class="summary-device">
                    <DeviceFrame tone="light" aspect="9 / 20" label="Walk summary in light mode">
                      <img
                        class="device-shot"
                        :src="media.summaryLight"
                        alt="Workout summary in light mode with 42:00 and 5,120 steps"
                        width="1080"
                        height="2400"
                        loading="lazy"
                        decoding="async"
                      />
                    </DeviceFrame>
                    <figcaption><span class="cap-index" aria-hidden="true">01</span> Light</figcaption>
                  </figure>
                  <figure class="summary-device">
                    <DeviceFrame tone="dark" aspect="9 / 20" label="Walk summary in dark mode">
                      <img
                        class="device-shot"
                        :src="media.summaryDark"
                        alt="Workout summary in dark mode with 42:00 and 5,120 steps"
                        width="1080"
                        height="2400"
                        loading="lazy"
                        decoding="async"
                      />
                    </DeviceFrame>
                    <figcaption><span class="cap-index" aria-hidden="true">02</span> Dark</figcaption>
                  </figure>
                </div>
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
            <p class="section-sub">Built to stay on your phone.</p>
          </div>

          <PrivacySection eyebrow="Private by default" heading="Your walks stay yours." />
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
                :src="media.backdrops.download"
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
