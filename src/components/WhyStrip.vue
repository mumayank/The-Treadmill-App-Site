<script setup>
import { Footprints, SlidersHorizontal } from 'lucide-vue-next'

defineProps({
  label: { type: String, default: 'Why Walk' },
})
</script>

<template>
  <section class="why" :aria-label="label">
    <div class="why-card">
      <span class="why-icon" aria-hidden="true">
        <SlidersHorizontal :size="20" :stroke-width="1.9" />
      </span>
      <div class="why-copy">
        <h3 class="why-title">One simple screen</h3>
        <p class="why-line">See your walk and change speed or incline.</p>
      </div>
      <Footprints class="why-mark" :size="60" :stroke-width="1.2" aria-hidden="true" />
    </div>
  </section>
</template>

<style scoped>
.why {
  --wy-ink: var(--ink, #131a22);
  --wy-muted: var(--muted, #566270);
  --wy-card: var(--card, #fffdf8);
  --wy-line: var(--line, rgba(19, 26, 34, 0.12));
  --wy-accent: var(--accent, #0b7a6c);
  --wy-display: var(--display, 'Bricolage Grotesque Variable', system-ui, sans-serif);
  --wy-body: var(--body, 'Instrument Sans Variable', system-ui, sans-serif);

  color: var(--wy-ink);
  font-family: var(--wy-body);
}

.why-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  overflow: hidden;
  padding: clamp(16px, 2.2vw, 20px) clamp(16px, 2.6vw, 24px);
  border: 1px solid var(--wy-line);
  border-radius: 24px;
  background:
    radial-gradient(
      260px 180px at 100% 50%,
      color-mix(in srgb, var(--wy-accent) 13%, transparent),
      transparent 72%
    ),
    var(--wy-card);
  transition: border-color 0.2s ease;
}

@media (hover: hover) {
  .why-card:hover {
    border-color: color-mix(in srgb, var(--wy-accent) 38%, var(--wy-line));
  }
}

.why-icon {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--wy-accent) 12%, transparent);
  color: var(--wy-accent);
}

.why-copy {
  position: relative;
  z-index: 1;
  min-width: 0;
}

.why-title {
  margin: 0 0 3px;
  color: var(--wy-ink);
  font-family: var(--wy-display);
  font-size: clamp(1.1rem, 1.5vw, 1.3rem);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.12;
}

.why-line {
  margin: 0;
  color: var(--wy-muted);
  font-size: 0.94rem;
  line-height: 1.45;
}

.why-mark {
  position: absolute;
  top: 50%;
  right: clamp(18px, 3vw, 34px);
  color: var(--wy-accent);
  opacity: 0.22;
  transform: translateY(-50%) rotate(-10deg);
  pointer-events: none;
}

@media (max-width: 639.98px) {
  .why-mark {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .why-card {
    transition: none;
  }
}
</style>
