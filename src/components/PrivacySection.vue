<template>
  <section class="privacy" aria-label="Privacy summary">
    <div class="privacy-card">
      <p class="privacy-updated">Privacy Policy. Effective January 2, 2027.</p>
      <p class="privacy-lede">
        Walk keeps your walks, history and settings on your phone. There is no
        account and no ads. Firebase Analytics and Crashlytics help us
        understand usage and fix crashes.
      </p>
      <ul class="privacy-points">
        <li>Bluetooth lets the app talk to your treadmill.</li>
        <li>Health Connect writes are optional and part of Pro.</li>
        <li>Google Play handles Pro purchases.</li>
        <li>Usage analytics and crash reports are sent to Google Firebase.</li>
        <li>Artwork is downloaded from the public site and cached on your phone.</li>
      </ul>
      <p class="privacy-note">
        The full detailed Privacy Policy is kept as a markdown file in the
        public GitHub repository and is linked here.
      </p>
      <a class="privacy-link" :href="privacyUrl" target="_blank" rel="noopener">
        Read the full Privacy Policy on GitHub
      </a>
    </div>
  </section>
</template>

<script setup>
defineProps({
  eyebrow: { type: String, default: 'Private by default' },
  heading: { type: String, default: 'Your walks stay yours.' },
})

const privacyUrl =
  'https://github.com/mumayank/The-Treadmill-App-Site/blob/main/legal/PRIVACY.md'
</script>

<style scoped>
.privacy {
  width: min(760px, 100%);
  margin: 0 auto;
}
.privacy-card {
  padding: 28px;
  border: 1px solid var(--line, rgba(255, 255, 255, 0.14));
  border-radius: 26px;
  background: var(--card, rgba(255, 255, 255, 0.06));
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.18);
}
.privacy-updated {
  margin: 0 0 14px;
  color: var(--muted, #9aa0a6);
  font-size: 0.85rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.privacy-lede {
  margin: 0 0 16px;
  color: var(--ink, #f5f5f7);
  font-size: 1.08rem;
  line-height: 1.65;
}
.privacy-points {
  margin: 0 0 18px;
  padding-left: 1.25rem;
  color: var(--ink-soft, #c7c9d1);
  font-size: 0.95rem;
  line-height: 1.7;
}
.privacy-points li {
  margin-bottom: 6px;
}
.privacy-note {
  margin: 0 0 14px;
  color: var(--muted, #9aa0a6);
  font-size: 0.92rem;
  line-height: 1.6;
}
.privacy-link {
  display: inline-flex;
  min-height: 48px;
  align-items: center;
  color: var(--accent, #b4d39d);
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
