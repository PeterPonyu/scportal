import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { describe, it } from 'node:test'

import { ownMethods, topics } from '../../app/utils/catalog.ts'
import papers from '../../data/published-methods.json' with { type: 'json' }
import index from '../../data/public-index.json' with { type: 'json' }

const expectedIds = [
  'iVAE', 'CCVGAE', 'LiVAE', 'GAHIB', 'MCCVAE', 'GNODEVAE', 'CODE',
  'iAODE', 'LAIOR', 'scRL', 'scFocus', 'CLOP-DiT', 'scCCVGBen'
]

describe('published methods', () => {
  it('lists the thirteen methods in order, each with an article and code', () => {
    assert.deepEqual(papers.map((method) => method.id), expectedIds)
    assert.deepEqual(ownMethods.map((method) => method.id), expectedIds)
    for (const method of papers) {
      assert.match(method.paper_url, /^https:\/\/doi\.org\/10\./)
      assert.match(method.source_repo, /^https:\/\/github\.com\/PeterPonyu\//)
      assert.ok(method.topic && method.title && method.journal && method.year)
    }
  })

  it('has the same article and code as the shared index', () => {
    const shared = index.methods as unknown as Record<string, { own?: { paper: string, repo: string } }>
    for (const method of papers) {
      assert.equal(shared[method.id]?.own?.paper, method.paper_url)
      assert.equal(shared[method.id]?.own?.repo, method.source_repo)
    }
  })

  it('links only public addresses', () => {
    for (const method of ownMethods) {
      for (const link of [...method.records, ...method.links]) assert.match(link.href, /^https:\/\/(doi\.org|github\.com|pypi\.org|peterponyu\.github\.io|[a-z0-9-]+\.readthedocs\.io)\//)
    }
    assert.deepEqual(ownMethods[0]!.links, [])
  })

  it('is shown on the AutoSelect page, by topic and below the demonstration', async () => {
    assert.equal(topics.reduce((sum, topic) => sum + topic.methods.length, 0), expectedIds.length)
    const page = await readFile(resolve(import.meta.dirname, '../../app/pages/autoselect.vue'), 'utf8')
    assert.ok(page.indexOf('<ChoiceDemo') > 0 && page.indexOf('<ChoiceDemo') < page.indexOf('Published methods</h2>'))
    assert.match(page, /example scores/i)
  })
})
