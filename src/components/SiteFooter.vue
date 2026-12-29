<script setup>
import { ArrowUp } from 'lucide-vue-next'
import walkMark from '../assets/walk-mark.svg'
</script>

<template>
  <footer class="site-footer">
    <div class="container">
      <div class="footer-row">
        <a class="brand" href="#top" aria-label="Walk, back to top">
          <span class="brand-mark">
            <img :src="walkMark" alt="" width="30" height="30" aria-hidden="true" />
          </span>
          <span>Walk</span>
        </a>

        <p class="footer-note">One less thing to squint at.</p>

        <p class="footer-meta">
          <span>&copy; 2026</span>
          <span>Version 0.31</span>
          <a class="footer-link" href="#tnc">Terms</a>
          <a class="footer-top" href="#top">
            Top
            <ArrowUp :size="14" aria-hidden="true" />
          </a>
        </p>
      </div>
    </div>
  </footer>
</template>
