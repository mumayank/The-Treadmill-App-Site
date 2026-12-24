<script setup>
import { Bluetooth, RefreshCw, ShieldCheck, UserX } from 'lucide-vue-next'
import { useId } from 'vue'

defineProps({
  eyebrow: { type: String, default: 'Private by default' },
  heading: { type: String, default: 'Your walks stay yours.' },
})

const titleId = `privacy-title-${useId()}`

const facts = [
  { icon: ShieldCheck, text: 'Walks and history stay on your phone.' },
  { icon: UserX, text: 'No account, no ads, no tracking.' },
  { icon: Bluetooth, text: 'Bluetooth only talks to your treadmill.' },
  { icon: RefreshCw, text: 'Internet is only for app updates.' },
]
</script>

<template>
  <section class="privacy" :aria-labelledby="titleId">
    <div class="privacy-card">
      <div class="privacy-intro">
        <p class="kicker">{{ eyebrow }}</p>
        <h3 :id="titleId" class="title">{{ heading }}</h3>
      </div>

      <ul class="facts">
        <li v-for="fact in facts" :key="fact.text">
          <span class="fact-icon" aria-hidden="true">
            <component :is="fact.icon" :size="18" :stroke-width="1.9" />
          </span>
          <span class="fact-text">{{ fact.text }}</span>
        </li>
        <li class="fact-compat">
          <span class="fact-icon" aria-hidden="true">
            <Bluetooth :size="18" :stroke-width="1.9" />
          </span>
          <span class="fact-note">Works with treadmills that speak FTMS, WiLink, or KingSmith.</span>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.privacy {
  --pr-ink: var(--ink, #15201c);
  --pr-ink-soft: var(--ink-soft, #3d4b45);
  --pr-muted: var(--muted, #69756e);
  --pr-card: var(--card, #fffdf8);
  --pr-line: var(--line, rgba(21, 32, 28, 0.12));
  --pr-accent: var(--accent, #0b7a6c);
  --pr-blue: var(--blue, #1f63f0);
  --pr-display: var(--display, 'Bricolage Grotesque Variable', system-ui, sans-serif);
  --pr-body: var(--body, 'Instrument Sans Variable', system-ui, sans-serif);
  --pr-mono: var(--mono, 'DM Mono', ui-monospace, monospace);

  color: var(--pr-ink);
  font-family: var(--pr-body);
}

.privacy-card {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: clamp(20px, 3.5vw, 44px);
  padding: clamp(22px, 3.6vw, 38px);
  border: 1px solid var(--pr-line);
  border-radius: 26px;
  background: var(--pr-card);
  box-shadow: 0 24px 46px -42px rgba(0, 0, 0, 0.3);
}

.privacy-intro {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-right: clamp(0px, 2vw, 24px);
  border-right: 1px solid var(--pr-line);
}

.kicker {
  margin: 0 0 10px;
  color: var(--pr-accent);
  font-family: var(--pr-mono);
  font-size: 0.68rem;
  font-weight: 500;
  letter-spacing: 0.09em;
  text-transform: uppercase;
}

.title {
  margin: 0;
  color: var(--pr-ink);
  font-family: var(--pr-display);
  font-size: clamp(1.65rem, 3vw, 2.35rem);
  font-weight: 700;
  letter-spacing: -0.04em;
  line-height: 1.02;
}

.facts {
  display: grid;
  gap: 0;
  align-content: center;
  margin: 0;
  padding: 0;
  list-style: none;
}

.facts li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 0;
  border-bottom: 1px solid var(--pr-line);
}

.facts li:first-child {
  padding-top: 0;
}

.facts li:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}

.fact-icon {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  width: 34px;
  height: 34px;
  border-radius: 11px;
  background: color-mix(in srgb, var(--pr-accent) 12%, transparent);
  color: var(--pr-accent);
}

.facts li:nth-child(2) .fact-icon {
  background: color-mix(in srgb, var(--pr-blue) 12%, transparent);
  color: var(--pr-blue);
}

.fact-text {
  color: var(--pr-ink-soft);
  font-size: 0.95rem;
  line-height: 1.4;
}

.fact-note {
  color: var(--pr-muted);
  font-size: 0.82rem;
  line-height: 1.45;
}

@media (max-width: 767.98px) {
  .privacy-card {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .privacy-intro {
    padding-right: 0;
    padding-bottom: 18px;
    border-right: 0;
    border-bottom: 1px solid var(--pr-line);
  }
}
</style>
