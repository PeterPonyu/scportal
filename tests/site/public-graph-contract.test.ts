import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'

import { validateGraphEdges, validateManifest } from '../../scripts/validate_public_graph.mjs'

const manifest = JSON.parse(readFileSync(new URL('../../public-graph.manifest.json', import.meta.url), 'utf8'))

describe('public graph contract extension', () => {
  it('exposes the atlas site and the MCCVAE portal', () => {
    validateManifest(manifest)
    validateGraphEdges(manifest)

    const atlas = manifest.sites.find((site) => site.id === 'scccvgben_atlas')
    assert.equal(atlas?.surface_kind, 'pages')
    assert.equal(atlas?.surface_group, 'scccvgben')
    assert.equal(atlas?.canonical_url, 'https://peterponyu.github.io/scCCVGBen/')

    const mccvae = manifest.sites.find((site) => site.id === 'mccvae')
    assert.equal(mccvae?.availability, 'public')
    assert.equal(mccvae?.indexing.mode, 'index_follow')
    assert.equal(mccvae?.canonical_url, 'https://peterponyu.github.io/MCCVAE/')
  })

  it('relates every benchmark site to every other', () => {
    const ids = ['liora_benchmarks', 'iaode_pages', 'mccvae', 'scccvgben', 'scccvgben_atlas', 'gahib_site']
    for (const id of ids) {
      const site = manifest.sites.find((entry) => entry.id === id)
      for (const other of ids.filter((entry) => entry !== id)) assert.ok(site.related_sites.includes(other), `${id} -> ${other}`)
    }
  })

  it('fails closed when a local-only site advertises a canonical URL', () => {
    const invalid = structuredClone(manifest)
    const workspace = invalid.sites.find((site) => site.id === 'iaode_workspace')
    workspace.canonical_url = 'https://example.invalid/workspace/'
    assert.throws(() => validateManifest(invalid), /local_only.*canonical_url/i)
  })

  it('fails closed when a default related-site edge is asymmetric', () => {
    const invalid = structuredClone(manifest)
    invalid.sites.find((site) => site.id === 'scccvgben_atlas').related_sites = ['scportal']
    assert.throws(() => validateGraphEdges(invalid), /asymmetric.*scccvgben_atlas|reciprocal/i)
  })

  it('fails closed when a resource exposes a runtime endpoint', () => {
    const invalid = structuredClone(manifest)
    invalid.resources.push({
      id: 'example',
      name: 'Example',
      kind: 'local_execution_infrastructure',
      availability: 'local_only',
      public_url: 'https://github.com/PeterPonyu/scportal',
      runtime_endpoint: 'http://localhost:8000/',
      disclosure: 'Example resource.',
      related_sites: ['scportal'],
    })
    assert.throws(() => validateManifest(invalid), /runtime_endpoint/i)
  })
})
