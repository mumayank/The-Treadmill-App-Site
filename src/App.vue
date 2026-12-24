<script setup>
import {
  Activity,
  ArrowDownRight,
  Bluetooth,
  Footprints,
  History,
  Layers,
  MoonStar,
  Pause,
  ShieldCheck,
  Smartphone,
  Timer,
  TrendingUp,
} from 'lucide-vue-next'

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

const features = [
  {
    icon: Smartphone,
    title: 'One big screen',
    copy: 'Time, speed, incline, steps and distance, set large enough to read while your arms are swinging.',
    tone: 'teal',
  },
  {
    icon: TrendingUp,
    title: 'Quick speed and incline',
    copy: 'Tap a preset or nudge the value. The treadmill gets the command without a trip to the console.',
    tone: 'blue',
  },
  {
    icon: Pause,
    title: 'Pause from anywhere',
    copy: 'A floating stop control stays close while you are in another app. Your music does not have to go away.',
    tone: 'pink',
  },
]

</script>

<template>
  <div class="page">
    <header class="site-header">
      <div class="container">
        <nav class="site-nav" aria-label="Main navigation">
          <a class="brand" href="#top" aria-label="Tread Control home">
            <span class="brand-mark" aria-hidden="true">
              <Activity :size="18" :stroke-width="2.4" />
            </span>
            <span>Tread Control</span>
          </a>
          <div class="nav-links d-none d-md-flex">
            <a href="#live">Live</a>
            <a href="#themes">Themes</a>
            <a href="#quiet">Privacy</a>
          </div>
          <a class="nav-pill" href="#download">Coming soon</a>
        </nav>
      </div>
    </header>

    <main id="top">
      <section class="hero">
        <div class="container">
          <div class="row align-items-center g-5">
            <div class="col-lg-7">
              <p class="eyebrow">
                <span class="eyebrow-dot"></span>
                Your treadmill, on your phone
              </p>
              <h1>Stop squinting at the console.</h1>
              <p class="hero-copy">
                Tread Control connects your Android phone to your treadmill, then puts
                speed, incline, time and steps on one big, readable screen. Change
                anything with a tap.
              </p>
              <div class="hero-actions">
                <a class="button-primary is-disabled" href="#download" aria-disabled="true">
                  <ArrowDownRight :size="18" />
                  Android APK, coming soon
                </a>
                <a class="text-link" href="#live">See what it does</a>
              </div>
              <p class="compat-line">
                <Bluetooth :size="15" />
                Works with treadmills that speak FTMS, WiLink, or KingSmith.
              </p>
            </div>

            <div class="col-lg-5">
              <div class="hero-board" aria-label="Example dashboard values from a demo run">
                <div class="board-topline">
                  <span class="live-pill"><span></span> Demo run</span>
                  <span class="mono">Treadmill connected</span>
                </div>
                <div class="board-clock">00:51:01</div>
                <div class="board-steps">
                  <span class="steps-icon"><Footprints :size="25" /></span>
                  <strong>813</strong>
                  <span>steps</span>
                </div>
                <div class="board-progress" aria-hidden="true">
                  <div class="board-progress-fill"></div>
                </div>
                <div class="row g-3 board-stats">
                  <div class="col-6">
                    <div class="stat-tile">
                      <span class="stat-label"><TrendingUp :size="14" /> Speed</span>
                      <div class="stat-value">5.4 <small>km/h</small></div>
                    </div>
                  </div>
                  <div class="col-6">
                    <div class="stat-tile">
                      <span class="stat-label"><ArrowDownRight :size="14" /> Incline</span>
                      <div class="stat-value">2.5 <small>%</small></div>
                    </div>
                  </div>
                </div>
              </div>
              <p class="hero-caption">
                The dashboard keeps the numbers big, quiet, and easy to read mid-walk.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="live" class="section section-live">
        <div class="container">
          <div class="section-heading">
            <p class="eyebrow"><span class="eyebrow-dot"></span> Live session</p>
            <h2>The controls sit where your thumb already is.</h2>
            <p>
              Start a walk, adjust it as you go, and tap through a row of readable
              presets. Everything on the dashboard is there for a reason.
            </p>
          </div>
          <div class="row g-4">
            <div v-for="feature in features" :key="feature.title" class="col-md-4">
              <article class="feature-card" :class="`tone-${feature.tone}`">
                <span class="feature-icon"><component :is="feature.icon" :size="22" /></span>
                <h3>{{ feature.title }}</h3>
                <p>{{ feature.copy }}</p>
              </article>
            </div>
          </div>
          <div class="live-note">
            <div class="live-note-icon"><Timer :size="24" /></div>
            <p>
              The belt keeps moving while you check a message. Tread Control keeps its
              pause button nearby, in a notification and as a floating control.
            </p>
          </div>
        </div>
      </section>

      <section id="themes" class="section section-themes">
        <div class="container">
          <div class="row align-items-end g-4 mb-4 mb-md-5">
            <div class="col-lg-7">
              <p class="eyebrow"><span class="eyebrow-dot"></span> Make it yours</p>
              <h2>Eleven looks. Light or dark.</h2>
            </div>
            <div class="col-lg-5">
              <p class="section-aside">
                From quiet paper to neon dark. Pick a palette once and the whole app
                follows, including the glow around your progress.
              </p>
            </div>
          </div>

          <div class="palette-grid">
            <button
              v-for="palette in palettes"
              :key="palette.name"
              type="button"
              class="palette-chip"
            >
              <span class="palette-swatches" aria-hidden="true">
                <span :style="{ background: palette.light }"></span>
                <span :style="{ background: palette.dark }"></span>
              </span>
              <span class="palette-name">{{ palette.name }}</span>
            </button>
          </div>
        </div>
      </section>

      <section id="quiet" class="section section-quiet">
        <div class="container">
          <div class="quiet-panel">
            <div class="row g-5 align-items-start">
              <div class="col-lg-6">
                <p class="eyebrow eyebrow-light"><span class="eyebrow-dot"></span> Your walks</p>
                <h2>Close the app. Your walks stay put.</h2>
                <p class="quiet-copy">
                  Every session lands in local history with its distance, time, steps
                  and a simple calendar. Open the app a month later and your walks are
                  still on your phone.
                </p>
              </div>
              <div class="col-lg-6">
                <div class="quiet-grid">
                  <div class="quiet-card">
                    <History :size="22" />
                    <h3>History on your phone</h3>
                    <p>Recent sessions, weekly totals, and a consistency calendar.</p>
                  </div>
                  <div class="quiet-card">
                    <Layers :size="22" />
                    <h3>A summary worth keeping</h3>
                    <p>Each walk gets a clean recap card ready to share.</p>
                  </div>
                  <div class="quiet-card quiet-card-wide">
                    <ShieldCheck :size="22" />
                    <h3>No account, no ads, no tracking.</h3>
                    <p>
                      Bluetooth is only for your treadmill. Internet is only for app
                      updates. Your walks stay on your phone.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="download" class="section section-download">
        <div class="container">
          <div class="download-card">
            <p class="eyebrow justify-content-center"><span class="eyebrow-dot"></span> Android 8.0 and up</p>
            <h2>Tread Control is almost ready.</h2>
            <p class="download-copy">
              The Android APK will be available here when it ships. No signup, no
              waitlist, no email address needed.
            </p>
            <a class="button-primary is-disabled" href="#download" aria-disabled="true">
              <Smartphone :size="18" />
              Android APK, coming soon
            </a>
            <p class="download-footnote">
              <MoonStar :size="14" /> Works in light and dark, with eleven themes.
            </p>
          </div>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <div class="container">
        <div class="footer-row">
          <a class="brand" href="#top">
            <span class="brand-mark" aria-hidden="true">
              <Activity :size="18" :stroke-width="2.4" />
            </span>
            <span>Tread Control</span>
          </a>
          <p class="footer-line">Your treadmill. Your phone. One less thing to squint at.</p>
          <p class="footer-meta">Android app. Coming soon.</p>
        </div>
      </div>
    </footer>
  </div>
</template>
