#!/usr/bin/env node
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, extname, join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { renderedCopyFiles, singleAppCopyViolations } from './single-app-copy.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const siteUrl = 'https://mumayank.github.io/The-Treadmill-App-Site/'
const sitePath = new URL(siteUrl).pathname
const brandName = 'Walk'
const cta = 'Get Walk on Google Play.'
const playUrl = 'https://play.google.com/store/apps/details?id=app.treadcontrol'
const stripPlayUrl = (text) => text.split(playUrl).join('')
const stripPlayAndAllowedApk = (text) => stripAllowedApkPath(stripPlayUrl(text))
const compatibility = 'Works with treadmills that speak FTMS, WiLink, or KingSmith.'
const legacyAppHash = 'c4226590b6eec557b35827eb7d77c72d401d62ca8f589b289ffd7f2797533ebe'
const rootCopyFiles = ['index.html', 'README.md', 'AGENTS.md']
const brandFiles = [
  ...rootCopyFiles,
  'docs/copy.md',
  'docs/sections.md',
  'public/site.webmanifest',
  'public/favicon.svg',
  'src/assets/walk-mark.svg',
  'src/App.vue',
  'src/components/SiteHeader.vue',
  'src/components/SiteFooter.vue',
]
const legacyBrandPattern = /\btread[\s-]+control\b/i
const legacyComingSoonPattern = /\bcoming soon\b/i
const allowedApkPath = /apk\/tread-control\.apk/gi
const stripAllowedApkPath = (text) => text.replace(allowedApkPath, '')
const iconAssets = [
  'src/assets/walk-mark.svg',
  'public/favicon.svg',
  'public/icon-192.png',
  'public/icon-512.png',
  'public/apple-touch-icon.png',
]
const configFiles = ['package.json', 'vite.config.js', '.github/workflows/deploy.yml', '.githooks/pre-commit']
const textExtensions = new Set([
  '.vue', '.js', '.mjs', '.cjs', '.ts', '.css', '.scss', '.html', '.json', '.svg', '.md', '.txt', '.xml', '.webmanifest', '.yml', '.yaml',
])
const errors = []
const notices = []

function read(file) {
  return readFileSync(join(root, file), 'utf8')
}

function walk(dir, found = []) {
  const abs = join(root, dir)
  if (!existsSync(abs)) return found
  for (const entry of readdirSync(abs)) {
    if (entry === 'node_modules' || entry.startsWith('.')) continue
    const rel = join(dir, entry)
    if (statSync(join(root, rel)).isDirectory()) walk(rel, found)
    else if (textExtensions.has(extname(entry).toLowerCase())) found.push(rel)
  }
  return found
}

function scanLines(file, content, test, label) {
  content.split(/\r?\n/).forEach((line, index) => {
    const hit = test(line)
    if (hit) errors.push(`${file}:${index + 1} ${label}${typeof hit === 'string' ? ` (${hit})` : ''}`)
  })
}

function attrValue(attrs, name) {
  const pattern = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>]+))`, 'i')
  const hit = pattern.exec(attrs)
  return hit ? hit[1] ?? hit[2] ?? hit[3] ?? '' : ''
}

function metaContents(html, key) {
  const values = []
  const tags = html.match(/<meta\b[^>]*>/gi) ?? []
  for (const tag of tags) {
    const attrs = tag.replace(/^<meta\b/i, '').replace(/\/?>$/, '')
    const name = attrValue(attrs, 'name') || attrValue(attrs, 'property')
    if (name.toLowerCase() === key.toLowerCase()) values.push(attrValue(attrs, 'content'))
  }
  return values
}

function metaContent(html, key) {
  return metaContents(html, key)[0] ?? ''
}

function linkHref(html, relToken, hrefNeedle) {
  const tags = html.match(/<link\b[^>]*>/gi) ?? []
  for (const tag of tags) {
    const attrs = tag.replace(/^<link\b/i, '').replace(/\/?>$/, '')
    const rels = attrValue(attrs, 'rel').toLowerCase().split(/\s+/)
    const href = attrValue(attrs, 'href')
    if (rels.includes(relToken) && href.includes(hrefNeedle)) return true
  }
  return false
}

function pngSize(file) {
  const buffer = readFileSync(join(root, file))
  if (buffer.length < 24 || buffer.toString('ascii', 1, 4) !== 'PNG') return null
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) }
}

const dashPattern = /[\u2013\u2014]|&mdash;|&ndash;|&#8211;|&#8212;|&#x2013;|&#x2014;/i
const bannedCopy = [
  [/\bdisclaimers?\b/i, 'legal disclaimer wording'],
  [/\bunofficial\b/i, 'unofficial wording'],
  [/\baffiliat(?:ed|ion)\b/i, 'affiliation wording'],
  [/\bnot endorsed\b/i, 'endorsement wording'],
  [/\b(?:no|without) warrant(?:y|ies)\b/i, 'warranty wording'],
  [/\bas is\b/i, 'as-is wording'],
  [/\bliability\b/i, 'liability wording'],
  [/\btrademarks?\b/i, 'trademark wording'],
  [/\bthird[- ]party\b/i, 'third-party wording'],
  [/\ball rights reserved\b/i, 'rights wording'],
  [/\bterms (?:and conditions|of (?:use|service))\b/i, 'terms wording'],
  [/\bprivacy policy\b/i, 'policy link wording'],
  [/\bsubject to change\b/i, 'subject-to-change wording'],
  [/\bno guarantee[ds]?\b/i, 'guarantee wording'],
  [/\bWalkingPad\b/i, 'other brand mention'],
]
const trackerPattern = /google-analytics|googletagmanager|\bgtag\(|plausible\.io|posthog|mixpanel|hotjar|clarity\.ms|facebook\.net|sentry|matomo|segment\.(?:io|com)|umami|amplitude|fullstory|doubleclick|googlesyndication|adsbygoogle|statcounter/i
const networkCallPattern = /\bfetch\s*\(|XMLHttpRequest|new WebSocket|sendBeacon\b/
const remoteHttp = /https?:\/\//i
const remoteCss = /url\(\s*["']?(?:https?:)?\/\//i
const remoteCssImport = /@import\s+(?:url\(\s*)?["']?(?:https?:)?\/\//i
const remoteJsImport = /\b(?:from|import)\s*\(?\s*["'](?:https?:)?\/\//i
const remoteProtocolRelative = /(?:^|["'(=\s,])\/\/[a-z0-9]/i

const stripAllowed = (text) => text
  .split('http://www.w3.org/').join('')
  .split(siteUrl).join('')
  .split(siteUrl.replace(/\/$/, '')).join('')

const requiredFiles = [...rootCopyFiles, ...configFiles.filter((file) => !file.startsWith('.githooks')), 'public/site.webmanifest', 'public/robots.txt', 'public/og.png', ...iconAssets, 'src/App.vue', 'src/main.js', 'docs/copy.md']
for (const file of requiredFiles) {
  if (!existsSync(join(root, file))) errors.push(`${file} is missing`)
}

const srcFiles = walk('src')
const publicFiles = walk('public')
const docsFiles = walk('docs')
const existingConfigs = configFiles.filter((file) => existsSync(join(root, file)))
const scanned = [...new Set([
  ...rootCopyFiles,
  ...srcFiles,
  ...publicFiles,
  ...existingConfigs,
  ...docsFiles,
])].filter((file) => existsSync(join(root, file)))

const legalPages = new Set(['src/components/PrivacySection.vue', 'src/components/TermsSection.vue'])

for (const file of scanned) {
  const content = read(file)
  scanLines(file, content, (line) => dashPattern.test(line), 'em or en dash found')
  if (!legalPages.has(file)) {
    for (const [pattern, label] of bannedCopy) {
      scanLines(file, content, (line) => pattern.test(line), label)
    }
  }
  scanLines(file, content, (line) => trackerPattern.test(line), 'tracker or analytics reference')
}

// Website and terms present one complete app. Tier wording stays out of rendered copy.
for (const file of renderedCopyFiles(srcFiles)) {
  if (legalPages.has(file)) continue
  if (!existsSync(join(root, file))) continue
  for (const violation of singleAppCopyViolations(read(file))) {
    errors.push(`${file}:${violation.line} ${violation.label}`)
  }
}

for (const file of scanned) {
  const content = read(file)
  if ((/FTMS|WiLink|KingSmith/i.test(content)) && !content.includes(compatibility)) {
    errors.push(`${file} mentions treadmill compatibility without the exact line: "${compatibility}"`)
  }
}
if (existsSync(join(root, 'src/App.vue')) && !read('src/App.vue').includes(compatibility)) {
  errors.push(`src/App.vue is missing the exact compatibility line: "${compatibility}"`)
}

for (const file of rootCopyFiles.filter((file) => file !== 'index.html').concat(docsFiles)) {
  if (!existsSync(join(root, file))) continue
  scanLines(file, read(file), (line) => remoteHttp.test(stripPlayUrl(stripAllowed(line))), 'remote URL outside site metadata')
}

const walkAssetManifest = join(root, 'public/walk-assets/v1/manifest.json')
if (existsSync(walkAssetManifest)) {
  try {
    const manifest = JSON.parse(readFileSync(walkAssetManifest, 'utf8'))
    for (const [pack, entries] of Object.entries(manifest.packs ?? {})) {
      for (const entry of entries) {
        const assetPath = join(root, 'public/walk-assets/v1', entry.name)
        if (!existsSync(assetPath)) {
          errors.push(`walk asset missing: ${entry.name} in ${pack}`)
          continue
        }
        const data = readFileSync(assetPath)
        const hash = createHash('sha256').update(data).digest('hex')
        if (hash !== entry.sha256) errors.push(`walk asset hash mismatch: ${entry.name}`)
        if (data.length !== entry.size) errors.push(`walk asset size mismatch: ${entry.name}`)
      }
    }
  } catch (error) {
    errors.push(`walk asset manifest is invalid: ${error.message}`)
  }
}

for (const file of publicFiles) {
  scanLines(file, read(file), (line) => {
    const rest = stripAllowed(line)
    return remoteHttp.test(rest) || remoteProtocolRelative.test(rest)
  }, 'remote URL in public asset')
}

for (const file of existingConfigs) {
  scanLines(file, read(file), (line) => {
    if (file === 'package.json' && /"(?:homepage|repository|bugs|funding)"\s*:/.test(line)) return false
    return remoteHttp.test(stripAllowed(line)) || remoteJsImport.test(line) || remoteCss.test(line)
  }, 'remote URL in config')
}

for (const file of srcFiles) {
  if (legalPages.has(file)) continue
  scanLines(file, read(file), (line) => {
    const rest = stripPlayUrl(stripAllowed(line))
    if (remoteHttp.test(rest) || remoteCss.test(rest) || remoteCssImport.test(rest) || remoteJsImport.test(rest)) {
      return 'external URL or import'
    }
    return networkCallPattern.test(line) ? 'network call' : false
  }, 'external URL or network call in source')
}

if (existsSync(join(root, 'index.html'))) {
  const html = read('index.html')
  const withoutComments = html.replace(/<!--[\s\S]*?-->/g, '')
  const resourceAttrs = new Set(['src', 'href', 'srcset', 'imagesrcset', 'poster', 'data', 'action', 'formaction', 'background'])
  const tagPattern = /<([a-z][a-z0-9-]*)\b([^>]*)>/gi
  let tagMatch
  while ((tagMatch = tagPattern.exec(withoutComments))) {
    const tag = tagMatch[1].toLowerCase()
    const attrs = tagMatch[2]
    const attrPattern = /\b([a-z][a-z0-9:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi
    let attrMatch
    while ((attrMatch = attrPattern.exec(attrs))) {
      const name = attrMatch[1].toLowerCase()
      const value = attrMatch[2] ?? attrMatch[3] ?? attrMatch[4] ?? ''
      if (!resourceAttrs.has(name)) continue
      const rest = stripAllowed(value)
      const remote = name.includes('srcset')
        ? /(?:^|[\s,])(?:https?:)?\/\//i.test(rest)
        : /^(?:https?:)?\/\//i.test(rest.trim())
      if (!remote) continue
      if (tag === 'link' && name === 'href' && /\brel\s*=\s*["']?canonical/i.test(attrs) && value.startsWith(siteUrl)) continue
      errors.push(`index.html <${tag} ${name}> loads a remote asset: ${value.slice(0, 80)}`)
    }
    if (tag === 'meta' && /\bhttp-equiv\s*=\s*["']?refresh/i.test(attrs)) {
      const contentMatch = attrs.match(/\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)
      const value = contentMatch ? (contentMatch[1] ?? contentMatch[2] ?? contentMatch[3] ?? '') : ''
      if (/(?:https?:)?\/\//i.test(stripAllowed(value))) errors.push('index.html meta refresh points to a remote URL')
    }
  }
  const scriptPattern = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi
  let scriptMatch
  while ((scriptMatch = scriptPattern.exec(withoutComments))) {
    if (!/\bsrc\s*=/i.test(scriptMatch[1])) errors.push('index.html contains an inline script')
  }
  scanLines('index.html', html, (line) => {
    const rest = stripAllowed(line)
    return remoteCss.test(rest) || remoteCssImport.test(rest)
  }, 'remote stylesheet or url() in index.html')
}

// Brand, CTA, icon, manifest and social metadata checks.
const legacyCopyFiles = [...new Set([...brandFiles, ...srcFiles])]
for (const file of legacyCopyFiles) {
  if (!existsSync(join(root, file))) {
    if (!requiredFiles.includes(file)) errors.push(`${file} is missing`)
    continue
  }
  const content = read(file)
  scanLines(file, content, (line) => legacyBrandPattern.test(stripPlayAndAllowedApk(line)), 'legacy brand name; use Walk')
  scanLines(file, content, (line) => legacyComingSoonPattern.test(stripPlayAndAllowedApk(line)), `legacy CTA wording; use "${cta}"`)
}

if (existsSync(join(root, 'src/App.vue'))) {
  const app = read('src/App.vue')
  const links = [...app.matchAll(/<a\b[^>]*class="cta-button"[^>]*>[\s\S]*?<\/a>/g)]
  if (links.length < 2) errors.push('src/App.vue must keep both Play Store CTA links')
  links.forEach((match, index) => {
    if (!match[0].includes(`href="${playUrl}"`)) errors.push(`src/App.vue CTA link ${index + 1} must link to ${playUrl}`)
    if (!match[0].includes(cta)) errors.push(`src/App.vue CTA link ${index + 1} must read "${cta}"`)
  })
  if (!app.includes('Walk product film')) errors.push('src/App.vue hero film label must name Walk product film')
  if (/42:01|42:12/.test(app)) errors.push('src/App.vue hero clip label must not cite the old timer values')
}

for (const file of ['README.md', 'AGENTS.md', 'docs/copy.md']) {
  if (!existsSync(join(root, file))) continue
  const content = read(file)
  if (!/\bWalk\b/.test(content)) errors.push(`${file} must use the Walk brand name`)
  if (!content.includes(cta)) errors.push(`${file} is missing the CTA "${cta}"`)
  if (!content.includes(playUrl)) errors.push(`${file} must include the Play Store URL ${playUrl}`)
  for (const asset of iconAssets) {
    const name = asset.split('/').pop()
    if (!content.includes(name)) errors.push(`${file} is missing the icon asset reference ${name}`)
  }
}

let indexThemeColors = []
if (existsSync(join(root, 'index.html'))) {
  const html = read('index.html')
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i)
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : ''
  if (!title.startsWith(`${brandName} | `)) errors.push(`index.html title must start with "${brandName} | "`)
  if (metaContent(html, 'og:site_name') !== brandName) errors.push(`index.html og:site_name must be "${brandName}"`)
  for (const key of ['og:title', 'twitter:title']) {
    if (!metaContent(html, key).includes(brandName)) errors.push(`index.html ${key} must use the ${brandName} brand`)
  }
  for (const key of ['og:image:alt', 'twitter:image:alt']) {
    if (!metaContent(html, key).includes(cta)) errors.push(`index.html ${key} must include the CTA "${cta}"`)
  }
  if (!metaContent(html, 'description').trim()) errors.push('index.html meta description is missing')
  if (metaContent(html, 'og:url') !== siteUrl) errors.push(`index.html og:url must be ${siteUrl}`)
  if (!linkHref(html, 'canonical', siteUrl)) errors.push(`index.html canonical link must be ${siteUrl}`)
  if (metaContent(html, 'og:image') !== `${siteUrl}og.png`) errors.push(`index.html og:image must be ${siteUrl}og.png`)
  if (metaContent(html, 'twitter:image') !== `${siteUrl}og.png`) errors.push(`index.html twitter:image must be ${siteUrl}og.png`)
  const linkChecks = [
    ['icon', 'favicon.svg', 'favicon.svg icon link'],
    ['apple-touch-icon', 'apple-touch-icon.png', 'apple-touch-icon link'],
    ['manifest', 'site.webmanifest', 'web manifest link'],
  ]
  for (const [rel, needle, label] of linkChecks) {
    if (!linkHref(html, rel, needle)) errors.push(`index.html is missing the ${label}`)
  }
  indexThemeColors = metaContents(html, 'theme-color').map((value) => value.toLowerCase())
}

if (existsSync(join(root, 'public/site.webmanifest'))) {
  let manifest = null
  try {
    manifest = JSON.parse(read('public/site.webmanifest'))
  } catch (error) {
    errors.push(`public/site.webmanifest is not valid JSON: ${error.message}`)
  }
  if (manifest) {
    if (manifest.name !== brandName) errors.push(`public/site.webmanifest name must be "${brandName}"`)
    if (manifest.short_name !== brandName) errors.push(`public/site.webmanifest short_name must be "${brandName}"`)
    if (manifest.start_url !== sitePath) errors.push(`public/site.webmanifest start_url must be ${sitePath}`)
    if (manifest.scope !== undefined && manifest.scope !== sitePath) errors.push(`public/site.webmanifest scope must be ${sitePath}`)
    for (const key of ['theme_color', 'background_color']) {
      if (!/^#[0-9a-f]{6}$/i.test(manifest[key] ?? '')) errors.push(`public/site.webmanifest ${key} must be a hex color`)
    }
    if (indexThemeColors.length && manifest.theme_color && !indexThemeColors.includes(manifest.theme_color.toLowerCase())) {
      errors.push('public/site.webmanifest theme_color must match a site theme-color meta value')
    }
    const icons = Array.isArray(manifest.icons) ? manifest.icons : []
    const requiredIcons = [
      ['favicon.svg', 'image/svg+xml', 'any'],
      ['icon-192.png', 'image/png', '192x192'],
      ['icon-512.png', 'image/png', '512x512'],
      ['apple-touch-icon.png', 'image/png', '180x180'],
    ]
    for (const [src, type, sizes] of requiredIcons) {
      const icon = icons.find((item) => item.src === src)
      if (!icon) {
        errors.push(`public/site.webmanifest is missing icon ${src}`)
        continue
      }
      if (icon.type !== type) errors.push(`public/site.webmanifest ${src} must have type ${type}`)
      if (icon.sizes !== sizes) errors.push(`public/site.webmanifest ${src} must have sizes ${sizes}`)
    }
    for (const icon of icons) {
      const src = icon.src ?? ''
      if (!src || /^(?:[a-z]+:)?\/\//i.test(src) || src.startsWith('/') || src.includes('..')) {
        errors.push(`public/site.webmanifest icon src must be a relative local path: ${src || '(empty)'}`)
        continue
      }
      if (!existsSync(join(root, 'public', src))) errors.push(`public/site.webmanifest icon file is missing: public/${src}`)
    }
  }
}

const figureRequirements = [
  ['viewBox="0 0 108 108"', 'the 108x108 viewport'],
  ['#123B2E', 'the pine ink stroke'],
  ['M11.007 5', 'the head path'],
  ['M4 17l5 1', 'the rear leg path'],
  ['M15 21v-4l-4 -3l1 -6', 'the front leg and torso path'],
  ['M7 12v-3l5 -1l3 3l3 1', 'the body path'],
]
for (const file of ['src/assets/walk-mark.svg', 'public/favicon.svg']) {
  if (!existsSync(join(root, file))) continue
  const svg = read(file)
  if (!/fill=["']#fff(?:fff)?["']/i.test(svg)) errors.push(`${file} must use a white app tile background`)
  for (const [needle, label] of figureRequirements) {
    if (!svg.includes(needle)) errors.push(`${file} is missing ${label}`)
  }
  if (/#5CE0CE/i.test(svg)) errors.push(`${file} still uses the old placeholder icon color`)
}

for (const file of ['src/components/SiteHeader.vue', 'src/components/SiteFooter.vue']) {
  if (!existsSync(join(root, file))) continue
  const content = read(file)
  if (/\bActivity\b/.test(content)) errors.push(`${file} must not use the generic Activity icon`)
  const usesWalkMark = /walk-mark\.svg/.test(content) || (content.includes('#123B2E') && content.includes('M11.007 5'))
  if (!usesWalkMark) errors.push(`${file} must render the local Walk icon asset`)
  if (!/aria-label="Walk, back to top"/.test(content)) errors.push(`${file} brand link must have an accessible Walk label`)
  if (!/<span>\s*Walk\s*<\/span>/.test(content)) errors.push(`${file} must show the Walk brand name`)
}

const pngExpectations = [
  ['public/icon-192.png', 192, 192],
  ['public/icon-512.png', 512, 512],
  ['public/apple-touch-icon.png', 180, 180],
  ['public/og.png', 1200, 630],
]
for (const [file, width, height] of pngExpectations) {
  if (!existsSync(join(root, file))) continue
  const size = pngSize(file)
  if (!size) errors.push(`${file} is not a valid PNG`)
  else if (size.width !== width || size.height !== height) {
    errors.push(`${file} must be ${width}x${height}, found ${size.width}x${size.height}`)
  }
}

function headingErrors(file, content) {
  const problems = []
  const headingPattern = /<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi
  let match
  while ((match = headingPattern.exec(content))) {
    const raw = match[2].trim()
    if (/\{\{|\$t\(|v-html/i.test(raw)) continue
    const text = raw.replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim()
    const words = text ? text.split(' ').filter(Boolean) : []
    if (words.length > 5) problems.push(`${file} heading has ${words.length} words (max 5): "${text.slice(0, 60)}"`)
  }
  const dataPattern = /\b(?:title|heading|headline)\s*:\s*(['"`])((?:\\.|(?!\1).){1,120}?)\1/g
  while ((match = dataPattern.exec(content))) {
    const text = match[2].trim()
    if (/\$\{|\{\{|\|/.test(text)) continue
    const words = text.split(/\s+/).filter(Boolean)
    if (words.length > 5) problems.push(`${file} heading string has ${words.length} words (max 5): "${text.slice(0, 60)}"`)
  }
  return problems
}

if (existsSync(join(root, 'index.html'))) {
  for (const problem of headingErrors('index.html', read('index.html'))) errors.push(problem)
}
for (const file of srcFiles.filter((item) => item.endsWith('.vue'))) {
  const content = read(file)
  if (file === 'src/App.vue' && createHash('sha256').update(content).digest('hex') === legacyAppHash) {
    notices.push('src/App.vue is still the untouched legacy layout; heading word cap check is deferred until it is replaced.')
    continue
  }
  for (const problem of headingErrors(file, content)) errors.push(problem)
}

for (const notice of notices) console.log(`verify: note: ${notice}`)

if (errors.length) {
  console.error(`verify: ${errors.length} issue(s) found`)
  for (const error of errors) console.error(`- ${error}`)
  process.exit(1)
}

console.log(`verify: ${scanned.length} files scanned, copy and assets clean.`)
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const build = spawnSync(npm, ['run', 'build'], { cwd: root, stdio: 'inherit' })
if (build.status !== 0) {
  console.error('verify: build failed.')
  process.exit(build.status ?? 1)
}
const distProblems = []
const distIndexPath = join(root, 'dist/index.html')
const distManifestPath = join(root, 'dist/site.webmanifest')
if (!existsSync(distIndexPath)) {
  distProblems.push('dist/index.html is missing after build')
} else {
  const distHtml = readFileSync(distIndexPath, 'utf8')
  for (const asset of ['favicon.svg', 'icon-192.png', 'apple-touch-icon.png', 'site.webmanifest']) {
    if (!distHtml.includes(`href="${sitePath}${asset}"`)) {
      distProblems.push(`dist/index.html must resolve ${asset} under ${sitePath}`)
    }
  }
  for (const match of distHtml.matchAll(/\b(?:src|href)="(\/[^"]*)"/g)) {
    if (!match[1].startsWith(sitePath)) {
      distProblems.push(`dist/index.html asset path does not use base ${sitePath}: ${match[1]}`)
    }
  }
}
for (const asset of ['favicon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'og.png', 'site.webmanifest']) {
  if (!existsSync(join(root, 'dist', asset))) distProblems.push(`dist/${asset} is missing after build`)
}
if (existsSync(distManifestPath)) {
  try {
    const distManifest = JSON.parse(readFileSync(distManifestPath, 'utf8'))
    const icons = Array.isArray(distManifest.icons) ? distManifest.icons : []
    for (const icon of icons) {
      const src = icon.src ?? ''
      if (!src || /^(?:[a-z]+:)?\/\//i.test(src) || src.startsWith('/') || src.includes('..')) {
        distProblems.push(`dist/site.webmanifest icon src must stay relative: ${src || '(empty)'}`)
        continue
      }
      if (!existsSync(join(root, 'dist', src))) distProblems.push(`dist/${src} from the manifest is missing after build`)
    }
  } catch (error) {
    distProblems.push(`dist/site.webmanifest is not valid JSON: ${error.message}`)
  }
} else {
  distProblems.push('dist/site.webmanifest is missing after build')
}
const distScripts = walk('dist/assets').filter((file) => file.endsWith('.js'))
if (!distScripts.length) distProblems.push('dist/assets has no JavaScript bundle to inspect')
for (const file of distScripts) {
  const content = stripAllowedApkPath(readFileSync(join(root, file), 'utf8'))
  if (legacyBrandPattern.test(content)) distProblems.push(`${file} contains legacy Tread Control copy`)
  if (legacyComingSoonPattern.test(content)) distProblems.push(`${file} contains legacy coming soon copy`)
}
if (distProblems.length) {
  console.error(`verify: ${distProblems.length} built output issue(s) found`)
  for (const problem of distProblems) console.error(`- ${problem}`)
  process.exit(1)
}
console.log('verify: build passed.')
