<script setup>
import { LayoutDashboard, PictureInPicture2, SlidersHorizontal } from 'lucide-vue-next'

defineProps({
  label: { type: String, default: 'Why Tread Control' },
})

const reasons = [
  {
    icon: LayoutDashboard,
    title: 'One uncluttered dashboard',
    line: 'Time, speed, incline, steps, and distance at a glance.',
    tone: 'accent',
  },
  {
    icon: SlidersHorizontal,
    title: 'Direct speed, incline, pause',
    line: 'Tap once to change speed, incline, or pause.',
    tone: 'blue',
  },
  {
    icon: PictureInPicture2,
    title: 'Pause from other apps',
    line: 'Pause without closing your music app.',
    tone: 'accent',
  },
]
</script>

<template>
  <ul class="why" :aria-label="label">
    <li
      v-for="(reason, index) in reasons"
      :key="reason.title"
      class="why-card"
      :class="`tone-${reason.tone}`"
    >
      <div class="why-top">
        <span class="why-icon" aria-hidden="true">
          <component :is="reason.icon" :size="20" :stroke-width="1.9" />
        </span>
        <span class="why-index" aria-hidden="true">0{{ index + 1 }}</span>
      </div>
      <h3 class="why-title">{{ reason.title }}</h3>
      <p class="why-line">{{ reason.line }}</p>
    </li>
  </ul>
</template>

<style scoped>
.why {
  --wy-ink: var(--ink, #15201c);
  --wy-ink-soft: var(--ink-soft, #3d4b45);
  --wy-muted: var(--muted, #69756e);
  --wy-card: var(--card, #fffdf8);
  --wy-line: var(--line, rgba(21, 32, 28, 0.12));
  --wy-accent: var(--accent, #0b7a6c);
  --wy-blue: var(--blue, #1f63f0);
  --wy-display: var(--display, 'Bricolage Grotesque Variable', system-ui, sans-serif);
  --wy-body: var(--body, 'Instrument Sans Variable', system-ui, sans-serif);
  --wy-mono: var(--mono, 'DM Mono', ui-monospace, monospace);

  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--wy-ink);
  font-family: var(--wy-body);
}

.why-card {
  --wy-tone: var(--wy-accent);

  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 18px 18px 20px;
  border: 1px solid var(--wy-line);
  border-radius: 20px;
  background: var(--wy-card);
  transition:
    transform 0.2s ease,
    border-color 0.2s ease;
}

.why-card.tone-blue {
  --wy-tone: var(--wy-blue);
}

.why-card:hover {
  transform: translateY(-2px);
  border-color: color-mix(in srgb, var(--wy-tone) 45%, var(--wy-line));
}

.why-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;
}

.why-icon {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--wy-tone) 12%, transparent);
  color: var(--wy-tone);
}

.why-index {
  color: var(--wy-muted);
  font-family: var(--wy-mono);
  font-size: 0.66rem;
  letter-spacing: 0.08em;
}

.why-title {
  margin: 0 0 6px;
  color: var(--wy-ink);
  font-family: var(--wy-display);
  font-size: 1.2rem;
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.12;
}

.why-line {
  margin: 0;
  color: var(--wy-muted);
  font-size: 0.92rem;
  line-height: 1.45;
}

@media (max-width: 767.98px) {
  .why {
    grid-template-columns: 1fr;
  }

  .why-top {
    margin-bottom: 14px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .why-card {
    transition: none;
  }

  .why-card:hover {
    transform: none;
  }
}
</style>
