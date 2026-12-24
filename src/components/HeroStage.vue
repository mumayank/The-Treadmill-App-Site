<script setup>
import { Footprints, Minus, Pause, Plus } from 'lucide-vue-next'

defineProps({
  src: {
    type: String,
    default: '',
  },
  alt: {
    type: String,
    default: 'Tread Control Dashboard theme showing time, steps, speed, and incline',
  },
})
</script>

<template>
  <div class="stage">
    <span class="stage-ring" aria-hidden="true"></span>
    <span class="stage-glow" aria-hidden="true"></span>
    <span class="stage-note" aria-hidden="true">11 themes inside</span>

    <figure class="phone">
      <div class="phone-screen">
        <img v-if="src" class="phone-shot" :src="src" :alt="alt" />
        <template v-else>
          <div class="phone-top">
            <span class="phone-live">Connected</span>
            <span>Dashboard</span>
          </div>

          <div class="phone-clock" aria-hidden="true">00:51:01</div>
          <div class="phone-steps" aria-hidden="true">
            <Footprints :size="16" />
            <strong>813</strong>
            <span>steps</span>
          </div>

          <div class="phone-progress" aria-hidden="true"><span></span></div>

          <div class="phone-tiles" aria-hidden="true">
            <div class="phone-tile">
              <span>Speed</span>
              <strong>5.4 <small>km/h</small></strong>
            </div>
            <div class="phone-tile">
              <span>Incline</span>
              <strong>2.5 <small>%</small></strong>
            </div>
          </div>

          <div class="phone-presets" aria-hidden="true">
            <span class="phone-presets-label">Quick speed</span>
            <div class="phone-preset-row">
              <span>Walk</span>
              <span class="is-on">Jog</span>
              <span>Run</span>
            </div>
          </div>

          <div class="phone-controls" aria-hidden="true">
            <span class="ctrl"><Minus :size="18" /></span>
            <span class="ctrl ctrl-main"><Pause :size="20" /></span>
            <span class="ctrl"><Plus :size="18" /></span>
          </div>
        </template>
      </div>
      <figcaption class="visually-hidden">
        Preview of the Dashboard theme with demo run values.
      </figcaption>
    </figure>
  </div>
</template>
