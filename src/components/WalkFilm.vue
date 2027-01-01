<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { Play, Volume2, VolumeX } from 'lucide-vue-next';

const props = defineProps({
  src: { type: String, required: true },
  poster: { type: String, default: '' },
  label: { type: String, default: 'Walk product film' },
});

const videoEl = ref(null);
const rootEl = ref(null);
const soundOn = ref(false);
const needsGesture = ref(false);
const started = ref(false);
const inView = ref(false);
let observer = null;

const tryUnmuted = async () => {
  const video = videoEl.value;
  if (!video) return;
  video.muted = false;
  video.volume = 1;
  try {
    await video.play();
    soundOn.value = true;
    needsGesture.value = false;
    started.value = true;
  } catch {
    video.muted = true;
    soundOn.value = false;
    needsGesture.value = true;
    started.value = true;
    try {
      await video.play();
    } catch {
      started.value = false;
    }
  }
};

const startInView = () => {
  const video = videoEl.value;
  if (!video) return;
  if (needsGesture.value || started.value) {
    if (!video.paused) return;
    video.play().catch(() => {});
    return;
  }
  tryUnmuted();
};

const enableSound = async () => {
  const video = videoEl.value;
  if (!video) return;
  video.muted = false;
  video.volume = 1;
  try {
    await video.play();
    soundOn.value = true;
    needsGesture.value = false;
    started.value = true;
  } catch {
    video.muted = true;
    soundOn.value = false;
    needsGesture.value = true;
  }
};

const toggleSound = () => {
  const video = videoEl.value;
  if (!video) return;
  if (soundOn.value) {
    video.muted = true;
    soundOn.value = false;
    return;
  }
  enableSound();
};

const pauseFilm = () => {
  const video = videoEl.value;
  if (video) video.pause();
};

const onVisibility = () => {
  if (document.hidden) {
    pauseFilm();
  } else if (inView.value) {
    startInView();
  }
};

onMounted(() => {
  const video = videoEl.value;
  if (video) {
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
  }
  if (typeof IntersectionObserver !== 'undefined' && rootEl.value) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          inView.value = entry.isIntersecting;
          if (entry.isIntersecting) {
            startInView();
          } else {
            pauseFilm();
          }
        }
      },
      { threshold: [0, 0.35, 0.6] }
    );
    observer.observe(rootEl.value);
  } else {
    inView.value = true;
    startInView();
  }
  document.addEventListener('visibilitychange', onVisibility);
});

onBeforeUnmount(() => {
  if (observer) observer.disconnect();
  document.removeEventListener('visibilitychange', onVisibility);
});
</script>

<template>
  <div ref="rootEl" class="walk-film">
    <video
      ref="videoEl"
      class="walk-film__video"
      :src="src"
      :poster="poster"
      :aria-label="label"
      data-film="product"
      loop
      muted
      playsinline
      preload="metadata"
      disablepictureinpicture
      tabindex="-1"
    ></video>

    <button
      v-if="needsGesture && started"
      type="button"
      class="walk-film__sound-prompt"
      aria-label="Play Walk film with sound"
      @click="enableSound"
    >
      <span class="walk-film__sound-icon" aria-hidden="true"><Volume2 :size="24" /></span>
      <span class="walk-film__sound-copy">
        <strong>Tap for sound</strong>
        <span>Film is playing muted</span>
      </span>
    </button>

    <button
      v-if="!started && inView"
      type="button"
      class="walk-film__play"
      aria-label="Play Walk film"
      @click="enableSound"
    >
      <Play :size="30" aria-hidden="true" />
      <span>Play film</span>
    </button>

    <button
      v-if="started && !needsGesture"
      type="button"
      class="walk-film__mute"
      :aria-label="soundOn ? 'Mute film' : 'Play film with sound'"
      :aria-pressed="soundOn"
      @click="toggleSound"
    >
      <Volume2 v-if="soundOn" :size="20" aria-hidden="true" />
      <VolumeX v-else :size="20" aria-hidden="true" />
    </button>
  </div>
</template>

<style scoped>
.walk-film {
  position: relative;
  width: min(396px, 82vw);
  aspect-ratio: 9 / 16;
  border-radius: 34px;
  overflow: hidden;
  background: #0a1512;
  box-shadow:
    0 36px 70px -30px rgba(4, 12, 10, 0.55),
    0 0 0 1px rgba(255, 255, 255, 0.14) inset;
  isolation: isolate;
}

.walk-film__video {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  background: #0a1512;
}

.walk-film__sound-prompt {
  position: absolute;
  left: 50%;
  bottom: 26px;
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 10px 18px 10px 12px;
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 999px;
  background: rgba(8, 15, 14, 0.82);
  color: #fff6e6;
  font-family: var(--body);
  cursor: pointer;
  backdrop-filter: blur(12px);
  box-shadow: 0 14px 30px rgba(0, 0, 0, 0.3);
  white-space: nowrap;
}

.walk-film__sound-icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #ffd34e;
  color: #0b1f1a;
}

.walk-film__sound-copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  line-height: 1.1;
  text-align: left;
}

.walk-film__sound-copy strong {
  font-size: 0.95rem;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.walk-film__sound-copy span {
  margin-top: 3px;
  color: rgba(255, 246, 230, 0.72);
  font-size: 0.74rem;
}

.walk-film__play {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  border: 0;
  background: rgba(7, 17, 14, 0.42);
  color: #fff6e6;
  font-family: var(--body);
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
}

.walk-film__play svg {
  box-sizing: content-box;
  padding: 18px;
  border-radius: 50%;
  background: #ffd34e;
  color: #0b1f1a;
}

.walk-film__mute {
  position: absolute;
  top: 16px;
  right: 16px;
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border: 1px solid rgba(255, 255, 255, 0.24);
  border-radius: 50%;
  background: rgba(8, 15, 14, 0.62);
  color: #fff6e6;
  cursor: pointer;
  backdrop-filter: blur(10px);
}

.walk-film__sound-prompt:focus-visible,
.walk-film__play:focus-visible,
.walk-film__mute:focus-visible {
  outline: 2px solid #ffd34e;
  outline-offset: 3px;
}

@media (prefers-reduced-motion: reduce) {
  .walk-film__video {
    transition: none;
  }
}
</style>
