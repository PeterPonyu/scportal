import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { metricFamilies, models, simulatedMetrics, steps, studies, totals } from '../../app/utils/publicIndex.ts'

const ORIGIN = 'https://peterponyu.github.io/'

describe('index of the public sites', () => {
  it('links every study and every metric to at least one site', () => {
    assert.equal(studies.length, totals.studies)
    assert.ok(studies.every((study) => /^GSE\d+$/.test(study.accession) && study.title && study.links.length > 0))
    assert.ok(metricFamilies.every((family) => family.metrics.every((metric) => metric.links.length > 0)))
  })

  it('has full addresses with a closing slash', () => {
    const links = [...studies.flatMap((study) => study.links), ...metricFamilies.flatMap((family) => family.metrics.flatMap((metric) => metric.links)), ...models.flatMap((model) => model.links)]
    for (const link of links) {
      assert.ok(link.href.startsWith(ORIGIN), link.href)
      assert.match(link.href, /\/(\?type=(ATAC|RNA))?$/)
    }
  })

  it('has the six steps from the data to the code', () => {
    assert.deepEqual(steps.map((step) => step.id), ['data', 'simulated', 'metrics', 'methods', 'choice', 'code'])
    assert.ok(steps.every((step) => step.links.length > 0))
  })

  it('has the 23 models of LAIOR and the six metrics of the simulation', () => {
    assert.equal(models.length, 23)
    assert.ok(models.every((model) => model.title && model.description))
    assert.equal(simulatedMetrics.length, 6)
    assert.ok(simulatedMetrics.every((metric) => metric.links.length >= 4))
  })
})
