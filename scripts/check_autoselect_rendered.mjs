#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const file = resolve(root, '.output/public/autoselect/index.html')
const canonical = 'https://peterponyu.github.io/scportal/autoselect/'
const analyticsHosts = ['google-analytics', 'plausible.io', 'umami']

if (!existsSync(file)) {
  console.error('FAIL /autoselect/: missing .output/public/autoselect/index.html')
  process.exit(1)
}

const html = readFileSync(file, 'utf8')
let failed = false

function fail(message) {
  failed = true
  console.error(`FAIL /autoselect/: ${message}`)
}

if (!html.includes(canonical)) {
  fail(`missing canonical ${canonical}`)
}

if (!html.includes('index,follow') && !html.includes('name="robots"')) {
  fail('missing index,follow or site-wide robots')
}

if (!/<title>[^<]*AutoSelect/i.test(html)) {
  fail('title must contain AutoSelect')
}

if (!html.includes('No expression matrix')) {
  fail('missing privacy sentence No expression matrix')
}

if (!html.includes('Quick')) {
  fail('missing Quick label')
}

if (!html.includes('Advanced')) {
  fail('missing Advanced label')
}

if (!html.includes('Synthetic evidence preview')) {
  fail('missing Synthetic evidence preview')
}

if (!html.includes('Published methods')) {
  fail('missing the list of published methods')
}

for (const marker of ['Model Router', 'Local infrastructure']) {
  if (!html.includes(marker)) {
    fail(`missing scope/resource marker ${marker}`)
  }
}

for (const methodId of ['iVAE', 'CCVGAE', 'LiVAE', 'GAHIB', 'MCCVAE', 'GNODEVAE', 'CODE', 'iAODE', 'LAIOR', 'scRL', 'scFocus', 'CLOP-DiT', 'scCCVGBen']) {
  if (!html.includes(methodId)) {
    fail(`missing method ${methodId}`)
  }
}

if (/type\s*=\s*["']file["']/.test(html)) {
  fail('found type="file"')
}

if (html.includes('enctype=')) {
  fail('found enctype=')
}

for (const host of analyticsHosts) {
  if (html.toLowerCase().includes(host)) {
    fail(`found analytics host ${host}`)
  }
}

if (html.includes('/scportal/scportal/')) {
  fail('found duplicated /scportal/scportal/')
}

for (const forbidden of ['localhost', '127.0.0.1', 'file://', '/home/']) {
  if (html.includes(forbidden)) {
    fail(`found forbidden local boundary string ${forbidden}`)
  }
}

if (failed) process.exit(1)
console.log('rendered AutoSelect checks passed')
