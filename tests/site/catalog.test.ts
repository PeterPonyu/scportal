import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { describe, it } from 'node:test'

import {
  baselines, cut, entries, furtherPackages, metricFamilies, metrics, methodGroups, ORIGIN, ownMethods, range, search,
  shapes, shapeText, simulatedMetrics, simulation, sites, slug, steps, studies, tissues,
} from '../../app/utils/catalog.ts'

const read = (name: string) => JSON.parse(readFileSync(new URL(`../../data/${name}`, import.meta.url), 'utf8'))
const index = read('public-index.json')
const names = (query: string) => search(query).flatMap((group) => group.entries.map((entry) => entry.name))

describe('the index of the public sites', () => {
  it('links every study and every metric to at least one site', () => {
    assert.equal(studies.length, Object.keys(index.data).length)
    assert.ok(studies.every((study) => /^GSE\d+$/.test(study.id) && study.title && study.links.length > 0))
    assert.equal(metrics.length, Object.keys(index.metrics).length)
    assert.equal(metricFamilies.reduce((sum, family) => sum + family.metrics.length, 0), metrics.length)
    assert.ok(metrics.every((metric) => metric.links.length > 0))
  })

  it('has full addresses with a closing slash', () => {
    const links = [...studies, ...metrics, ...baselines, ...ownMethods].flatMap((entry) => entry.links)
    for (const link of links) {
      assert.ok(link.href.startsWith(ORIGIN), link.href)
      assert.match(link.href, /\/(\?type=(ATAC|RNA))?$/)
    }
  })

  it('has the six steps from the data to the code, and only sites that the index names', () => {
    assert.deepEqual(steps.map((step) => step.id), ['data', 'simulated', 'metrics', 'methods', 'choice', 'code'])
    assert.ok(steps.filter((step) => step.id !== 'choice').every((step) => step.links.length > 0))
    assert.ok(steps.flatMap((step) => step.links).every((link) => sites[link.site!]))
  })

  it('shows the studies in the same order as the wells of the other sites: RNA, then ATAC, by number', () => {
    const order = studies.map((study) => (study.assay === 'ATAC' ? 1e9 : 0) + Number(study.id.slice(3)))
    assert.deepEqual(order, [...order].sort((a, b) => a - b))
  })
})

describe('the notes of this site', () => {
  it('give every study a known tissue and a sample, and name no other study', () => {
    const notes = read('study-tissues.json').studies
    assert.deepEqual(Object.keys(notes).sort(), Object.keys(index.data).sort())
    const known = new Set(tissues.map((tissue) => tissue.id))
    assert.ok(studies.every((study) => known.has(study.tissue) && study.sample))
    assert.ok(tissues.every((tissue) => studies.some((study) => study.tissue === tissue.id)))
  })

  it('explain every metric and every method that the papers compare with, and nothing else', () => {
    assert.deepEqual(Object.keys(read('metric-notes.json')).sort(), Object.keys(index.metrics).sort())
    assert.deepEqual(Object.keys(read('method-notes.json')).sort(), baselines.map((method) => method.id).sort())
    assert.equal(methodGroups.reduce((sum, group) => sum + group.methods.length, 0), baselines.length)
    assert.ok(metrics.every((metric) => metric.measures && metric.range))
  })

  it('give the 13 methods an article, code and a package; the other packages have only a site', () => {
    assert.equal(ownMethods.length, 13)
    assert.equal(ownMethods.length + baselines.length, Object.keys(index.methods).length)
    for (const method of ownMethods) assert.deepEqual(method.records.slice(0, 3).map((link) => link.label), ['Paper', 'Code', 'Package'])
    const papers = new Set(ownMethods.map((method) => method.id))
    assert.ok(furtherPackages.length > 0 && furtherPackages.every((entry) => !papers.has(entry.name) && entry.links.length === 1))
  })

  it('have one address for each method on its page', () => {
    const slugs = [...ownMethods, ...baselines].map((method) => slug(method.id))
    assert.equal(new Set(slugs).size, slugs.length)
  })
})

describe('the simulated runs', () => {
  it('match the number in the index and the size of the file with the cells', () => {
    assert.equal(simulation.runs, index.simulated)
    assert.equal(statSync(new URL('../../public/simulated-runs.bin', import.meta.url)).size, simulation.runs * simulation.drawn * 2)
  })

  it('have 20 levels in rising order and six metrics between 0 and 1', () => {
    assert.equal(simulatedMetrics.length, 6)
    assert.ok(simulatedMetrics.every(({ metric }) => metric.links.length >= 4))
    for (const shape of shapes) {
      assert.deepEqual(shape.continuity, [...shape.continuity].sort((a, b) => a - b))
      assert.equal(shape.continuity.length, 20)
      assert.ok(shapeText(shape) && range(shape))
      for (const values of Object.values(shape.metrics)) assert.ok(values.length === 20 && values.every((value) => value >= 0 && value <= 1))
    }
  })
})

describe('the search', () => {
  it('finds a study by a part of its number', () => {
    assert.deepEqual(names('GSE1155'), ['GSE115571'])
    assert.deepEqual(names('gse 115571'), ['GSE115571'])
  })

  it('finds studies by tissue and assay', () => {
    const liver = search('liver')
    assert.deepEqual(liver.map((group) => group.kind), ['data'])
    assert.ok(liver[0]!.entries.length >= studies.filter((study) => study.tissue === 'liver').length)
    assert.equal(search('ATAC').find((group) => group.kind === 'data')!.entries.length, studies.filter((study) => study.assay === 'ATAC').length)
    // several words must all be there, in the name, the title, the sample or the organism
    const both = names('liver mouse')
    assert.ok(both.length > 0 && both.length < names('liver').length)
    assert.ok(both.every((name) => names('liver').includes(name) && names('mouse').includes(name)))
  })

  it('finds ODE in names, but not in the middle of the word model', () => {
    const found = names('ODE')
    for (const name of ['GNODEVAE', 'CODE', 'iAODE', 'LAIOR', 'PanODE-DPMM']) assert.ok(found.includes(name), name)
    assert.ok(!found.includes('scDiffusion'))
  })

  it('finds a metric by its usual name and puts the exact name first', () => {
    assert.deepEqual(names('silhouette'), ['ASW (silhouette)'])
    assert.equal(names('GAT')[0], 'GAT')
    assert.equal(names('scVI')[0], 'scVI')
  })

  it('takes both spellings', () => assert.deepEqual(names('tumour'), names('tumor')))

  it('finds nothing for nothing', () => {
    assert.deepEqual(search(''), [])
    assert.deepEqual(search(' - '), [])
    assert.deepEqual(search('no such thing'), [])
  })

  it('finds every record by its own name', () => {
    for (const entry of entries) assert.ok(names(entry.name).includes(entry.name), entry.name)
  })

  it('marks the words it found', () => {
    assert.deepEqual(cut('Neural ODE models', 'ode').filter((part) => part.hit).map((part) => part.text), ['ODE'])
    assert.deepEqual(cut('GNODEVAE', 'ode').map((part) => part.text), ['GN', 'ODE', 'VAE'])
    assert.deepEqual(cut('a (b', '(').map((part) => part.text), ['a (b'])
  })
})
