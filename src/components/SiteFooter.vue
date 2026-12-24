<script setup>
import { Activity, ArrowUp } from 'lucide-vue-next'
</script>

<template>
  <footer class="site-footer">
    <div class="container">
      <div class="footer-row">
        <a class="brand" href="#top" aria-label="Tread Control, back to top">
          <span class="brand-mark" aria-hidden="true">
            <Activity :size="16" :stroke-width="2.4" />
          </span>
          <span>Tread Control</span>
        </a>

        <p class="footer-note">One less thing to squint at.</p>

        <p class="footer-meta">
          <span>&copy; 2026</span>
          <a class="footer-top" href="#top">
            Top
            <ArrowUp :size="14" aria-hidden="true" />
          </a>
        </p>
      </div>
    </div>
  </footer>
</template>
