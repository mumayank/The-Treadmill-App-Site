<script setup>
import { Bluetooth, HeartPulse, RefreshCw, ShieldCheck, UserX } from 'lucide-vue-next'

defineProps({
  eyebrow: { type: String, default: 'Private by default' },
  heading: { type: String, default: 'Your walks stay yours.' },
})

const facts = [
  { icon: ShieldCheck, text: 'Walks, settings and history stay on your phone.' },
  { icon: UserX, text: 'No account, no ads, no tracking and no analytics.' },
  { icon: Bluetooth, text: 'Bluetooth is used only to talk to your treadmill.' },
  { icon: HeartPulse, text: 'Health Connect is optional, Pro only and controlled by you.' },
  { icon: RefreshCw, text: 'Google Play handles Pro purchases and billing.' },
]
</script>

<template>
  <section class="privacy" :aria-label="heading">
    <div class="privacy-card">
      <p class="privacy-updated">Privacy Policy. Effective January 1, 2027.</p>

      <ul class="facts">
        <li v-for="fact in facts" :key="fact.text" class="fact">
          <span class="fact-icon" aria-hidden="true">
            <component :is="fact.icon" :size="18" :stroke-width="2.2" />
          </span>
          <span class="fact-text">{{ fact.text }}</span>
        </li>
        <li class="fact fact-compat">
          <span class="fact-icon fact-icon-blue" aria-hidden="true">
            <Bluetooth :size="18" :stroke-width="2.2" />
          </span>
          <span class="fact-note">
            Works with treadmills that speak FTMS, WiLink, or KingSmith. Walk is
            independent and is not affiliated with or endorsed by treadmill brands.
          </span>
        </li>
      </ul>

      <div class="legal-prose">
        <h3>Who we are</h3>
        <p>
          Walk is an Android app and website provided by Via Agra, operated by
          Mayank Mohan Upadhyay, Hyderabad, India. For privacy questions or
          requests, contact mumayank@gmail.com.
        </p>

        <h3>Scope</h3>
        <p>
          This policy explains what the Walk app and this website do with
          information. It applies to the Walk app on Google Play and to pages
          that link to this policy. It does not cover Google Play, Google
          Health Connect, or treadmill manufacturers, which have their own
          privacy practices.
        </p>

        <h3>Data handled on your device</h3>
        <ul>
          <li>Walk history, summaries, streaks, goals, settings and export files you create are stored on your phone.</li>
          <li>Saved treadmill details, including the device identifier, name and last connected time, stay on your phone so the app can reconnect.</li>
          <li>Cached Pro status, purchase product identifier, purchase token and validation time are stored on your phone.</li>
          <li>Theme, overlay, notification, oiling and session preferences are stored on your phone.</li>
          <li>We do not run a user account system or a server that receives your walk history. We do not collect analytics, advertising identifiers or location history.</li>
        </ul>

        <h3>Bluetooth and nearby devices</h3>
        <p>
          Walk asks for Bluetooth scan and connect permissions to find and
          connect to your treadmill. On Android 11 and earlier, the system
          requires location permission for Bluetooth scanning; Walk uses it only
          to find nearby treadmills and does not store or share your location.
          Bluetooth scan is declared as never used for location on Android 12
          and later.
        </p>

        <h3>Notifications and display overlay</h3>
        <p>
          Notifications are optional and help keep the Stop control and live
          workout status within reach. Display over other apps is optional and
          lets Walk show a floating Stop control. You can deny either
          permission and keep using the app with the in-app Stop control. You
          can change these permissions in Android settings at any time.
        </p>

        <h3>Health Connect</h3>
        <p>
          Health Connect support is a Pro feature and is off until you connect
          it. After you grant Health Connect permissions, Walk writes completed
          workouts to Health Connect on your device: exercise sessions,
          distance, steps and total calories burned. Walk does not read your
          Health Connect data, does not send it to a server, and does not use it
          for advertising. You can disconnect Walk in Health Connect or delete
          Health Connect data in the Health Connect app or Android settings.
        </p>

        <h3>Google Play purchases</h3>
        <p>
          Pro is a one-time purchase through Google Play. Google Play processes
          payment details and may provide Walk with the product identifier,
          purchase token, purchase state and localized price. Walk uses that
          information only to unlock Pro and restore your purchase. We do not
          receive or store card or bank details. Google Play's own privacy
          policy applies to its processing.
        </p>

        <h3>Sharing and sale of information</h3>
        <p>
          We do not sell personal information and Walk has no advertising. We
          do not share your walk history, settings or Health Connect data with
          third parties. Data leaves your phone only when you choose to share or
          export a workout, when Google Play processes a purchase, or when you
          direct Walk to write to Health Connect.
        </p>

        <h3>Retention and deletion</h3>
        <p>
          Local data remains on your phone until you delete individual records
          in the app, clear Walk app data in Android settings, or uninstall the
          app. Health Connect records remain under your control in Health
          Connect. Google Play purchase records are kept by Google Play under
          its policies. If you email support, we keep your message only as long
          as needed to respond and meet legal obligations.
        </p>

        <h3>Security</h3>
        <p>
          Walk keeps data in private app storage on your device and does not
          operate a developer server. Android app backups are disabled for Walk
          so local records stay on the device. No method of storage is
          completely secure, so protect your phone with a screen lock and keep
          Android updated.
        </p>

        <h3>Children</h3>
        <p>
          Walk is not directed to children under 13. We do not knowingly
          collect personal information from children.
        </p>

        <h3>Health disclaimer</h3>
        <p>
          Walk is a fitness and treadmill control app. It is not a medical
          device and does not diagnose, treat, cure or prevent any medical
          condition. Consult a qualified healthcare professional before starting
          or changing an exercise routine.
        </p>

        <h3>Changes to this policy</h3>
        <p>
          We may update this policy when the app or legal requirements change.
          The effective date above shows the current version. Material changes
          will be noted in the app, on this page or in Play Store release notes.
        </p>

        <h3>Contact</h3>
        <p>
          Via Agra, operated by Mayank Mohan Upadhyay, Hyderabad, India.
          Email: mumayank@gmail.com.
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.privacy {
  --pr-ink: var(--ink, #1c1917);
  --pr-ink-soft: var(--ink-soft, #44403c);
  --pr-muted: var(--muted, #78716c);
  --pr-card: var(--card, #fffdf8);
  --pr-line: var(--line, rgba(28, 25, 23, 0.12));
  --pr-accent: var(--accent, #2d6a4f);
  --pr-blue: var(--blue, #2563eb);
  color: var(--pr-ink);
}

.privacy-card {
  padding: 26px;
  border: 1px solid var(--pr-line);
  border-radius: 26px;
  background: var(--pr-card);
  box-shadow: 0 18px 50px rgba(28, 25, 23, 0.08);
}

.privacy-updated {
  margin: 0 0 18px;
  color: var(--pr-muted);
  font-size: 0.85rem;
}

.facts {
  display: grid;
  gap: 0;
  margin: 0 0 26px;
  padding: 0;
  list-style: none;
}

.fact {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 12px 0;
  border-bottom: 1px solid var(--pr-line);
}

.fact:last-child {
  border-bottom: 0;
}

.fact-icon {
  display: grid;
  place-items: center;
  flex: 0 0 34px;
  width: 34px;
  height: 34px;
  border-radius: 11px;
  color: var(--pr-accent);
  background: color-mix(in srgb, var(--pr-accent) 12%, transparent);
}

.fact-icon-blue {
  color: var(--pr-blue);
  background: color-mix(in srgb, var(--pr-blue) 12%, transparent);
}

.fact-text,
.fact-note {
  color: var(--pr-ink-soft);
  line-height: 1.55;
}

.fact-note {
  color: var(--pr-muted);
  font-size: 0.92rem;
}

.legal-prose h3 {
  margin: 1.5rem 0 0.55rem;
  color: var(--pr-ink);
  font-size: 1.05rem;
  line-height: 1.35;
}

.legal-prose h3:first-child {
  margin-top: 0;
}

.legal-prose p,
.legal-prose li {
  color: var(--pr-ink-soft);
  font-size: 0.95rem;
  line-height: 1.65;
}

.legal-prose p {
  margin: 0 0 0.8rem;
}

.legal-prose ul {
  margin: 0 0 0.9rem;
  padding-left: 1.25rem;
}

.legal-prose li {
  margin-bottom: 0.45rem;
}

@media (max-width: 640px) {
  .privacy-card {
    padding: 20px;
  }
}
</style>
