#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, extname, join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const rootCopyFiles = ['index.html', 'README.md', 'AGENTS.md']
const contentFile = 'src/data/site-content.js'
const compatibility = 'Works with treadmills that speak FTMS, WiLink, or KingSmith.'
const textExtensions = new Set([
  '.vue', '.js', '.mjs', '.cjs', '.ts', '.css', '.scss', '.html', '.json', '.svg', '.md', '.txt', '.xml',
])
const errors = []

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

const dashPattern = /[\u2013\u2014]|&mdash;|&ndash;|&#8211;|&#8212;|&#x2013;|&#x2014;/i
const bannedCopy = [
  [/\bdisclaimers?\b/i, 'legal disclaimer wording'],
  [/\bunofficial\b/i, 'unofficial wording'],
  [/\baffiliat(?:ed|ion)\b/i, 'affiliation wording'],
  [/\bnot endorsed\b/i, 'endorsement wording'],
  [/\b(?:no|without) warranty\b/i, 'warranty wording'],
  [/\bas is\b/i, 'as-is wording'],
  [/\bliability\b/i, 'liability wording'],
  [/\btrademarks?\b/i, 'trademark wording'],
  [/\bthird[- ]party\b/i, 'third-party wording'],
  [/\bWalkingPad\b/i, 'other brand mention'],
]
const trackerPattern = /google-analytics|googletagmanager|\bgtag\(|plausible\.io|posthog|mixpanel|hotjar|clarity\.ms|facebook\.net|sentry|matomo|segment\.(?:io|com)|umami|amplitude|fullstory|doubleclick|googlesyndication|adsbygoogle|statcounter/i
const remoteTagPattern = /<(?:script|img|link|iframe|source|video|audio|embed|object)\b[^>]*(?:src|href|data|poster)\s*=\s*["'](?:https?:)?\/\/[^>]*>/gi
const networkCallPattern = /\bfetch\s*\(|XMLHttpRequest|new WebSocket|sendBeacon\b/
const svgNamespace = 'http://www.w3.org/'

function scanLines(file, content, test, label) {
  content.split(/\r?\n/).forEach((line, index) => {
    const match = test(line)
    if (match) errors.push(`${file}:${index + 1} ${label}${match === true ? '' : ` (${match})`}`)
  })
}

for (const file of rootCopyFiles) {
  if (!existsSync(join(root, file))) errors.push(`${file} is missing`)
}
if (!existsSync(join(root, contentFile))) {
  errors.push(`${contentFile} is missing`)
} else if (!read(contentFile).includes(compatibility)) {
  errors.push(`${contentFile} is missing the exact compatibility line`)
}

const scanned = [...new Set([...rootCopyFiles, ...walk('src')])].filter((file) => existsSync(join(root, file)))

for (const file of scanned) {
  const content = read(file)
  scanLines(file, content, (line) => dashPattern.test(line), 'em or en dash found')
  for (const [pattern, label] of bannedCopy) {
    scanLines(file, content, (line) => pattern.test(line), label)
  }
  scanLines(file, content, (line) => trackerPattern.test(line), 'tracker or analytics reference')
}

for (const file of scanned.filter((item) => item.startsWith('src'))) {
  const content = read(file)
  scanLines(file, content, (line) => {
    if (/https?:\/\//.test(line.split(svgNamespace).join(''))) return true
    return networkCallPattern.test(line) ? 'network call' : false
  }, 'external URL or network call in source')
}

if (existsSync(join(root, 'index.html'))) {
  const html = read('index.html')
  for (const tag of html.match(remoteTagPattern) || []) {
    if (/rel\s*=\s*["']canonical["']/i.test(tag)) continue
    errors.push(`index.html remote asset or tracker tag: ${tag.slice(0, 80)}`)
  }
  scanLines('index.html', html, (line) => /url\(\s*["']?https?:/i.test(line) || /@import\s+["']?https?:/i.test(line), 'remote asset in stylesheet')
}

if (existsSync(join(root, 'docs/copy.md'))) {
  const docs = read('docs/copy.md')
  scanLines('docs/copy.md', docs, (line) => /[\u2013\u2014]/.test(line), 'em or en dash found')
}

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
