import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'

import { BASE_URL, PUBLIC_ROUTES, SITE_URL } from '../../config/site.ts'
import { sites } from '../../app/utils/catalog.ts'

const read = (name: string) => JSON.parse(readFileSync(new URL(`../../${name}`, import.meta.url), 'utf8'))
const manifest = read('public-graph.manifest.json') as { sites: { id: string, availability: string, canonical_url: string | null }[], resources: unknown[] }
const routes = read('public-graph.routes.json') as Record<string, string[]>

describe('public route contract', () => {
  it('keeps the public portal routes including AutoSelect', () => {
    assert.deepEqual([...PUBLIC_ROUTES], ['/', '/datasets', '/explorer', '/benchmarks', '/models', '/about', '/autoselect'])
  })

  it('keeps the Pages base path and canonical origin', () => {
    assert.equal(BASE_URL, '/scportal/')
    assert.equal(SITE_URL, 'https://peterponyu.github.io/scportal/')
  })

  it('names the sites that each page must link to, and all of them are public', () => {
    assert.deepEqual(Object.keys(routes).sort(), ['autoselect', 'benchmarks', 'datasets', 'explorer', 'models'])
    assert.ok(routes.benchmarks!.includes('scccvgben_atlas'))
    for (const id of new Set(Object.values(routes).flat())) {
      const site = manifest.sites.find((entry) => entry.id === id)
      assert.equal(site?.availability, 'public', id)
      assert.match(site!.canonical_url!, /^https:\/\/peterponyu\.github\.io\/.+\/$/)
    }
  })

  it('has the same site addresses in the index as in the public graph', () => {
    const pairs = { home: 'homepage', scportal: 'scportal', iaode: 'iaode_pages', laior: 'liora_benchmarks', mccvae: 'mccvae', cards: 'scccvgben', atlas: 'scccvgben_atlas', gahib: 'gahib_site' }
    for (const [id, graphId] of Object.entries(pairs)) {
      assert.equal(sites[id]?.href, manifest.sites.find((entry) => entry.id === graphId)?.canonical_url, id)
    }
  })

  it('lists no resource that visitors cannot open', () => assert.deepEqual(manifest.resources, []))
})
