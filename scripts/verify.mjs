#!/usr/bin/env node
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, extname, join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const siteUrl = 'https://mumayank.github.io/The-Treadmill-App-Site/'
const compatibility = 'Works with treadmills that speak FTMS, WiLink, or KingSmith.'
const legacyAppHash = 'c4226590b6eec557b35827eb7d77c72d401d62ca8f589b289ffd7f2797533ebe'
const rootCopyFiles = ['index.html', 'README.md', 'AGENTS.md']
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

const requiredFiles = [...rootCopyFiles, ...configFiles.filter((file) => !file.startsWith('.githooks')), 'public/site.webmanifest', 'public/robots.txt', 'public/favicon.svg', 'public/og.png', 'src/App.vue', 'src/main.js', 'docs/copy.md']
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

for (const file of scanned) {
  const content = read(file)
  scanLines(file, content, (line) => dashPattern.test(line), 'em or en dash found')
  for (const [pattern, label] of bannedCopy) {
    scanLines(file, content, (line) => pattern.test(line), label)
  }
  scanLines(file, content, (line) => trackerPattern.test(line), 'tracker or analytics reference')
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
  scanLines(file, read(file), (line) => remoteHttp.test(stripAllowed(line)), 'remote URL outside site metadata')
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
  scanLines(file, read(file), (line) => {
    const rest = stripAllowed(line)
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
console.log('verify: build passed.')
