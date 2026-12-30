import test from 'node:test'
import assert from 'node:assert/strict'
import { renderedCopyFiles, singleAppCopyViolations } from './single-app-copy.mjs'

test('single-app copy guard rejects tier, lock, and billing wording', () => {
  const samples = [
    'Try the free version.',
    'Choose paid or free.',
    'One simple tier.',
    'Unlock every feature.',
    'Locked panels stay hidden.',
    'Upgrade today.',
    'Subscribe for all features.',
    'Complete checkout.',
    'Billing is monthly.',
    'Purchase once.',
    'Start a trial.',
    'Open the paywall.',
    'Premium tools.',
    'Premium plan.',
    'Price stays low.',
    'Try the free-version.',
    'Free-of-charge walks.',
    'Choose the free-plan option.',
    'Paid-app extras.',
    'Try before you buy.',
    'Pay once, walk forever.',
    'One-time payment only.',
    'Billed monthly.',
    'Subscribers only.',
  ]
  for (const sample of samples) {
    assert.ok(singleAppCopyViolations(sample).length > 0, `missed: ${sample}`)
  }
})

test('single-app copy guard allows ordinary product copy', () => {
  const samples = [
    'Hands-free walking stays private.',
    'Works with treadmills that speak FTMS, WiLink, or KingSmith.',
    'No account, no ads, no tracking.',
    'The internet is for updates and license checks.',
    'Your walks stay yours.',
    'Android APK, coming out in a few hours.',
  ]
  for (const sample of samples) {
    assert.deepEqual(singleAppCopyViolations(sample), [], `false positive: ${sample}`)
  }
})

test('single-app copy guard scans rendered files and skips rule docs', () => {
  const files = renderedCopyFiles(['src/App.vue', 'src/data/copy.js'])
  assert.ok(files.includes('index.html'))
  assert.ok(files.includes('public/site.webmanifest'))
  assert.ok(files.includes('src/App.vue'))
  assert.ok(files.includes('src/data/copy.js'))
  assert.ok(!files.includes('AGENTS.md'))
  assert.ok(!files.includes('docs/copy.md'))
})
