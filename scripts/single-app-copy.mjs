// Website and terms present one complete app. Keep tier, lock, and billing wording out of rendered copy.
// Short CTA copy often names tiers without a noun, so bare tier words stay blocked.
// Hands-free passes; other hyphenated forms such as free-version and paid-plan stay blocked.
export const singleAppCopyRules = [
  [/(?<![A-Za-z])(?<!hands-)(?:free|paid)(?![A-Za-z])/i, 'free or paid version wording'],
  [/\b(?:premium|pro)\b/i, 'premium tier wording'],
  [/\btiers?\b/i, 'tier wording'],
  [/\bpaywalls?\b/i, 'paywall wording'],
  [/\bsubscriptions?\b|\bsubscrib(?:e|es|ed|ing)\b|\bsubscribers?\b/i, 'subscription wording'],
  [/\btrials?\b/i, 'trial wording'],
  [/\bpric(?:e|es|ed|ing)\b|\bbill(?:s|ed|ing)?\b|\bcheckouts?\b/i, 'pricing or billing wording'],
  [/\bpurchas(?:e|es|ed|ing)\b|\bupgrad(?:e|es|ed|ing)\b|\bbuy(?:s|ing)?\b|\bbought\b|\bpa(?:y|ys|id|ying|yments?)\b/i, 'purchase or upgrade wording'],
  [/\bunlock(?:s|ed|ing)?\b|\block(?:ed|s|ing)?\b/i, 'feature lock wording'],
]

export function renderedCopyFiles(srcFiles) {
  return [...new Set(['index.html', 'public/site.webmanifest', ...srcFiles])]
}

export function singleAppCopyViolations(content) {
  const violations = []
  content.split(/\r?\n/).forEach((line, index) => {
    const rule = singleAppCopyRules.find(([pattern]) => pattern.test(line))
    if (rule) violations.push({ line: index + 1, label: rule[1] })
  })
  return violations
}
