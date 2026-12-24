<script setup>
import { computed } from 'vue'

const props = defineProps({
  tone: {
    type: String,
    default: 'dark',
    validator: (value) => value === 'dark' || value === 'light',
  },
  aspect: { type: [String, Boolean], default: '9 / 19.5' },
  label: { type: String, default: '' },
})

const screenStyle = computed(() => {
  if (!props.aspect || props.aspect === true || props.aspect === 'auto') return undefined
  return { aspectRatio: String(props.aspect) }
})
</script>

<template>
  <div
    class="device-frame"
    :class="tone === 'light' ? 'device-frame--light' : 'device-frame--dark'"
    :role="label ? 'group' : undefined"
    :aria-label="label || undefined"
  >
    <div class="device-frame__shell">
      <span class="device-frame__button device-frame__button--mute" aria-hidden="true"></span>
      <span class="device-frame__button device-frame__button--vol-up" aria-hidden="true"></span>
      <span class="device-frame__button device-frame__button--vol-down" aria-hidden="true"></span>
      <span class="device-frame__button device-frame__button--power" aria-hidden="true"></span>
      <div class="device-frame__screen" :style="screenStyle">
        <slot />
      </div>
    </div>
  </div>
</template>

<style scoped>
.device-frame {
  --df-shell-hi: #2b3431;
  --df-shell-mid: #161c1b;
  --df-shell-lo: #090c0b;
  --df-button: #1c2321;
  --df-highlight: rgba(255, 255, 255, 0.16);
  --df-screen-bg: var(--deep, #101a18);
  --df-screen-edge: rgba(0, 0, 0, 0.4);
  --df-ring: var(--line, rgba(21, 32, 28, 0.12));
  --df-shadow: rgba(7, 12, 11, 0.48);
  position: relative;
  width: 100%;
  container-type: inline-size;
}

.device-frame--light {
  --df-shell-hi: #fbf9f4;
  --df-shell-mid: #e7e2d7;
  --df-shell-lo: #c9c3b6;
  --df-button: #cfc9bc;
  --df-highlight: rgba(255, 255, 255, 0.8);
  --df-screen-bg: var(--paper-2, #eee8dc);
  --df-screen-edge: rgba(21, 32, 28, 0.14);
  --df-shadow: rgba(21, 32, 28, 0.28);
}

.device-frame__shell {
  --df-radius: clamp(22px, 12cqi, 46px);
  --df-bezel: clamp(5px, 1.9cqi, 9px);
  --df-button-width: clamp(2px, 0.9cqi, 4px);
  position: relative;
  padding: var(--df-bezel);
  border-radius: var(--df-radius);
  background: linear-gradient(
    150deg,
    var(--df-shell-hi) 0%,
    var(--df-shell-mid) 42%,
    var(--df-shell-lo) 100%
  );
  box-shadow:
    inset 0 1px 0 var(--df-highlight),
    0 0 0 1px var(--df-ring),
    0 22px 44px -18px var(--df-shadow),
    0 48px 80px -36px var(--df-shadow);
}

.device-frame__screen {
  position: relative;
  overflow: hidden;
  border-radius: calc(var(--df-radius) - var(--df-bezel) - 1px);
  background: var(--df-screen-bg);
  box-shadow: inset 0 0 0 1px var(--df-screen-edge);
  isolation: isolate;
}

.device-frame__button {
  position: absolute;
  z-index: 1;
  width: var(--df-button-width);
  border-radius: 2px;
  background: linear-gradient(180deg, var(--df-shell-mid), var(--df-button));
  pointer-events: none;
}

.device-frame__button--mute {
  left: calc(var(--df-button-width) * -0.45);
  top: 15%;
  height: 3.6%;
}

.device-frame__button--vol-up {
  left: calc(var(--df-button-width) * -0.45);
  top: 21.5%;
  height: 7.5%;
}

.device-frame__button--vol-down {
  left: calc(var(--df-button-width) * -0.45);
  top: 30.5%;
  height: 7.5%;
}

.device-frame__button--power {
  right: calc(var(--df-button-width) * -0.45);
  top: 23.5%;
  height: 11.5%;
}
</style>
