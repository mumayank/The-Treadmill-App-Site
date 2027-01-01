<script setup>
import { AlertTriangle, Bluetooth, CloudOff, Heart, RefreshCw, Share2, ShieldCheck, Smartphone } from 'lucide-vue-next'

const promises = [
  { icon: ShieldCheck, text: 'Walk keeps your walks and settings on this phone unless you choose to share them.' },
  { icon: Share2, text: 'Sharing and export happen only when you tap the share or export control.' },
  { icon: CloudOff, text: 'No account, no ads, no tracking and no analytics.' },
  { icon: RefreshCw, text: 'Updates and Pro purchases are delivered through Google Play.' },
  { icon: Heart, text: 'Health Connect is optional, Pro only and controlled by you.' },
  { icon: Smartphone, text: 'Use your treadmill safely and keep its safety key close.' },
]
</script>

<template>
  <section class="terms" aria-label="Terms of use">
    <div class="terms-card">
      <p class="terms-updated">Terms of Use. Effective January 1, 2027.</p>

      <ul class="promises">
        <li v-for="promise in promises" :key="promise.text" class="promise">
          <span class="promise-icon" aria-hidden="true">
            <component :is="promise.icon" :size="18" :stroke-width="2.2" />
          </span>
          <span class="promise-text">{{ promise.text }}</span>
        </li>
      </ul>

      <div class="legal-prose">
        <h3>Acceptance</h3>
        <p>
          These Terms of Use govern your use of the Walk Android app and this
          website. Walk is provided by Via Agra, operated by Mayank Mohan
          Upadhyay, Hyderabad, India. By downloading, installing or using Walk,
          you agree to these terms. If you do not agree, do not use the app.
        </p>

        <h3>Licence to use Walk</h3>
        <p>
          We grant you a personal, non-exclusive, non-transferable, revocable
          licence to use Walk for your own non-commercial use, subject to these
          terms and Google Play rules. You may not copy, modify, reverse
          engineer, resell, rent, distribute or create derivative works from
          the app except where applicable law expressly allows it. All rights
          not expressly granted are reserved.
        </p>

        <h3>Treadmill safety</h3>
        <p>
          Walk controls compatible treadmills over Bluetooth. Wireless control
          can fail, be delayed or be interrupted. Always follow the treadmill
          manufacturer's instructions, attach the safety key, start at a slow
          speed, stay alert and use the physical stop control when needed. Keep
          the safety key close and never rely only on the phone or app to stop
          the belt. Do not use Walk while impaired or in a way that distracts
          you from safe treadmill use.
        </p>

        <h3>Health and medical disclaimer</h3>
        <p>
          Walk is a fitness and treadmill control app. It is not a medical
          device and does not diagnose, treat, cure or prevent any medical
          condition. It does not provide medical advice. Consult a qualified
          healthcare professional before starting or changing an exercise
          routine, especially if you have a health condition, are pregnant or
          have concerns about exercise.
        </p>

        <h3>Compatibility and independence</h3>
        <p>Works with treadmills that speak FTMS, WiLink, or KingSmith.</p>
        <p>
          Walk requires a compatible Bluetooth treadmill that speaks FTMS,
          WiLink or KingSmith protocols. A treadmill is not included. Some
          treadmills, firmware versions or Android devices may not work with
          Walk. Walk is independent and is not affiliated with, sponsored by or
          endorsed by treadmill manufacturers, including brands mentioned only
          to describe protocol compatibility. Third-party names and marks
          belong to their respective owners.
        </p>

        <h3>Pro purchase and billing</h3>
        <p>
          Walk is free to download. Pro is an optional one-time purchase
          offered through Google Play. The price, applicable taxes and payment
          method are shown in Google Play before purchase. Pro is not a
          subscription. Google Play handles payment processing, receipts,
          refunds and purchase restoration. Refunds and billing disputes are
          governed by Google Play's policies and applicable law. We do not
          receive your card or bank details. Pro access may end if Google Play
          reports a refund, chargeback or revoked purchase. Features included
          in Pro are described in the app and may be refined over time.
        </p>

        <h3>Health Connect</h3>
        <p>
          Health Connect support is part of Pro and is optional. Walk writes
          completed workout sessions, distance, steps and total calories burned
          to Health Connect only after you grant permission. You control the
          connection and can revoke it or delete data in Health Connect or
          Android settings. Walk does not provide medical interpretation of
          Health Connect data. See the <a href="#privacy">Privacy Policy</a> for
          how data is handled.
        </p>

        <h3>Your data and sharing</h3>
        <p>
          Walk stores walk history, settings and saved treadmill details on
          your phone. No account is required. You are responsible for any
          workout you choose to share or export. Only share records you have
          the right to share.
        </p>

        <h3>Availability, updates and changes</h3>
        <p>
          Walk is provided through Google Play and may receive updates, bug
          fixes, compatibility changes or feature changes. We do not guarantee
          that every treadmill model, protocol, Android version or feature will
          always be available or work without interruption. We may suspend or
          discontinue the app or a feature where needed for safety, legal or
          operational reasons.
        </p>

        <h3>Intellectual property</h3>
        <p>
          The Walk app, website, design, text and graphics are owned by the
          developer or its licensors and are protected by applicable law. Open
          source components remain under their own licences. You may not use
          Walk branding or content without permission, except for normal
          references to the app.
        </p>

        <h3>Disclaimers and limitation of liability</h3>
        <p>
          To the fullest extent permitted by law, Walk is provided "as is" and
          "as available" without warranties of any kind, express or implied,
          including warranties of merchantability, fitness for a particular
          purpose and non-infringement. We do not warrant that the app will be
          uninterrupted, error free or compatible with every treadmill. To the
          fullest extent permitted by law, we are not liable for indirect,
          incidental, special, consequential or punitive damages, loss of data,
          loss of profits or injury arising from use of or inability to use
          Walk. Nothing in these terms limits rights that cannot be limited
          under applicable consumer law.
        </p>

        <h3>Termination</h3>
        <p>
          You may stop using Walk at any time by uninstalling the app. We may
          suspend or end access if these terms are breached, if required by
          law, or if continuing the service creates a safety or security risk.
        </p>

        <h3>Governing law</h3>
        <p>
          These terms are governed by the laws of India. Subject to mandatory
          consumer protections, courts located in Hyderabad, Telangana, India
          have jurisdiction over disputes arising from these terms or Walk.
        </p>

        <h3>Changes to these terms</h3>
        <p>
          We may update these terms when the app or legal requirements change.
          The effective date above shows the current version. Continued use of
          Walk after an update means you accept the revised terms. Material
          changes will be noted in the app or on this page.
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
.terms {
  --tr-ink: var(--ink, #1c1917);
  --tr-ink-soft: var(--ink-soft, #44403c);
  --tr-muted: var(--muted, #78716c);
  --tr-card: var(--card, #fffdf8);
  --tr-line: var(--line, rgba(28, 25, 23, 0.12));
  --tr-accent: var(--accent, #2d6a4f);
  color: var(--tr-ink);
}

.terms-card {
  padding: 26px;
  border: 1px solid var(--tr-line);
  border-radius: 26px;
  background: var(--tr-card);
  box-shadow: 0 18px 50px rgba(28, 25, 23, 0.08);
}

.terms-updated {
  margin: 0 0 18px;
  color: var(--tr-muted);
  font-size: 0.85rem;
}

.promises {
  margin: 0 0 26px;
  padding: 0;
  list-style: none;
}

.promise {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 12px 0;
  border-bottom: 1px solid var(--tr-line);
}

.promise:last-child {
  border-bottom: 0;
}

.promise-icon {
  display: grid;
  place-items: center;
  flex: 0 0 34px;
  width: 34px;
  height: 34px;
  border-radius: 11px;
  color: var(--tr-accent);
  background: color-mix(in srgb, var(--tr-accent) 12%, transparent);
}

.promise-text {
  color: var(--tr-ink-soft);
  line-height: 1.55;
}

.legal-prose h3 {
  margin: 1.5rem 0 0.55rem;
  color: var(--tr-ink);
  font-size: 1.05rem;
  line-height: 1.35;
}

.legal-prose h3:first-child {
  margin-top: 0;
}

.legal-prose p,
.legal-prose li {
  color: var(--tr-ink-soft);
  font-size: 0.95rem;
  line-height: 1.65;
}

.legal-prose p {
  margin: 0 0 0.8rem;
}

.legal-prose a {
  color: var(--tr-accent);
}

@media (max-width: 640px) {
  .terms-card {
    padding: 20px;
  }
}
</style>
