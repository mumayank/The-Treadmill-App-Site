<script setup>
import { Moon, Sun } from 'lucide-vue-next'
import walkMark from '../assets/walk-mark.svg'

defineProps({
  theme: {
    type: String,
    default: 'light',
  },
})

defineEmits(['toggle-theme'])
</script>

<template>
  <header class="site-header">
    <div class="container">
      <nav class="site-nav" aria-label="Main navigation">
        <a class="brand" href="#top" aria-label="Walk, back to top">
          <span class="brand-mark">
            <img :src="walkMark" alt="" width="30" height="30" aria-hidden="true" />
          </span>
          <span>Walk</span>
        </a>

        <div class="nav-cluster">
          <div class="nav-links">
            <a href="#live">Live</a>
            <a href="#themes">Themes</a>
            <a href="#privacy">Privacy</a>
            <a href="#tnc">Terms</a>
          </div>
          <button
            type="button"
            class="theme-toggle"
            aria-label="Dark mode"
            :aria-pressed="theme === 'dark'"
            :title="theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
            @click="$emit('toggle-theme')"
          >
            <Sun v-if="theme === 'dark'" :size="17" :stroke-width="2" aria-hidden="true" />
            <Moon v-else :size="17" :stroke-width="2" aria-hidden="true" />
          </button>
        </div>
      </nav>
    </div>
  </header>
</template>
