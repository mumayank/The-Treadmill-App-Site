<script setup>
defineProps({
  src: {
    type: String,
    default: '',
  },
  alt: {
    type: String,
    default: '',
  },
  video: {
    type: String,
    default: '',
  },
  poster: {
    type: String,
    default: '',
  },
  ratio: {
    type: String,
    default: '16 / 9',
  },
})
</script>

<template>
  <div class="media-frame" :style="{ aspectRatio: ratio }">
    <video
      v-if="video"
      :src="video"
      :poster="poster || undefined"
      controls
      playsinline
      preload="metadata"
    ></video>
    <img v-else-if="src" :src="src" :alt="alt" loading="lazy" />
    <slot v-else />
  </div>
</template>
