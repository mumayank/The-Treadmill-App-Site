<template>
  <section class="terms" aria-label="Terms summary">
    <div class="terms-card">
      <p class="terms-updated">Terms of Use. Effective January 1, 2027.</p>
      <p class="terms-lede">
        Walk is a treadmill control app provided by Via Agra. Use it safely and
        follow your treadmill manufacturer's instructions.
      </p>
      <ul class="terms-points">
        <li>Walks and settings stay on your phone unless you share them.</li>
        <li>Pro is a one-time purchase handled by Google Play.</li>
        <li>Keep the treadmill safety key close and use the physical stop when needed.</li>
      </ul>
      <p class="terms-note">
        The full Terms of Use are kept as a markdown file in the public GitHub
        repository and are linked here.
      </p>
      <a class="terms-link" :href="termsUrl" target="_blank" rel="noopener">
        Read the full Terms of Use on GitHub
      </a>
    </div>
  </section>
</template>

<script setup>
const termsUrl =
  'https://github.com/mumayank/The-Treadmill-App-Site/blob/main/legal/TERMS.md'
</script>

<style scoped>
.terms {
  width: min(760px, 100%);
  margin: 0 auto;
}
.terms-card {
  padding: 28px;
  border: 1px solid var(--line, rgba(255, 255, 255, 0.14));
  border-radius: 26px;
  background: var(--card, rgba(255, 255, 255, 0.06));
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.18);
}
.terms-updated {
  margin: 0 0 14px;
  color: var(--muted, #9aa0a6);
  font-size: 0.85rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.terms-lede {
  margin: 0 0 16px;
  color: var(--ink, #f5f5f7);
  font-size: 1.08rem;
  line-height: 1.65;
}
.terms-points {
  margin: 0 0 18px;
  padding-left: 1.25rem;
  color: var(--ink-soft, #c7c9d1);
  font-size: 0.95rem;
  line-height: 1.7;
}
.terms-points li {
  margin-bottom: 6px;
}
.terms-note {
  margin: 0 0 14px;
  color: var(--muted, #9aa0a6);
  font-size: 0.92rem;
  line-height: 1.6;
}
.terms-link {
  display: inline-flex;
  min-height: 48px;
  align-items: center;
  color: var(--accent, #b4d39d);
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
