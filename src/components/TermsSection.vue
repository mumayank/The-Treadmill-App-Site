<script setup>
import { CloudOff, Heart, RefreshCw, Share2, ShieldCheck, Smartphone } from 'lucide-vue-next'

const promises = [
  { icon: ShieldCheck, text: 'Walk collects no personal data, and walks stay on this phone.' },
  { icon: Share2, text: 'Walks stay here unless you share or export them.' },
  { icon: CloudOff, text: 'No account, no ads, no tracking.' },
  { icon: RefreshCw, text: 'The internet is for updates and license checks.' },
  { icon: Heart, text: 'Health Connect is optional and off until you connect.' },
  { icon: Smartphone, text: 'Use your treadmill safely and keep its safety key close.' },
]
</script>

<template>
  <section class="terms">
    <div class="terms-card">
      <ul class="promises">
        <li v-for="promise in promises" :key="promise.text">
          <span class="promise-icon" aria-hidden="true">
            <component :is="promise.icon" :size="18" :stroke-width="1.9" />
          </span>
          <span class="promise-text">{{ promise.text }}</span>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.terms {
  --tr-ink: var(--ink, #15201c);
  --tr-ink-soft: var(--ink-soft, #3d4b45);
  --tr-card: var(--card, #fffdf8);
  --tr-line: var(--line, rgba(21, 32, 28, 0.12));
  --tr-accent: var(--accent, #0b7a6c);
  --tr-blue: var(--blue, #1f63f0);
  --tr-body: var(--body, 'Instrument Sans Variable', system-ui, sans-serif);

  color: var(--tr-ink);
  font-family: var(--tr-body);
}

.terms-card {
  padding: clamp(22px, 3.6vw, 38px);
  border: 1px solid var(--tr-line);
  border-radius: 26px;
  background: var(--tr-card);
  box-shadow: 0 24px 46px -42px rgba(0, 0, 0, 0.3);
}

.promises {
  display: grid;
  gap: 0;
  margin: 0;
  padding: 0;
  list-style: none;
}

.promises li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 0;
  border-bottom: 1px solid var(--tr-line);
}

.promises li:first-child {
  padding-top: 0;
}

.promises li:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}

.promise-icon {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  width: 34px;
  height: 34px;
  border-radius: 11px;
  background: color-mix(in srgb, var(--tr-accent) 12%, transparent);
  color: var(--tr-accent);
}

.promises li:nth-child(2n) .promise-icon {
  background: color-mix(in srgb, var(--tr-blue) 12%, transparent);
  color: var(--tr-blue);
}

.promise-text {
  color: var(--tr-ink-soft);
  font-size: 0.95rem;
  line-height: 1.4;
}
</style>
