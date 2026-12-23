import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { describe, it } from 'node:test'

import { publishedMethods, resolveMethodSites } from '../../app/utils/publishedMethods.ts'

const expectedIds = [
  'iVAE', 'CCVGAE', 'LiVAE', 'GAHIB', 'MCCVAE', 'GNODEVAE', 'CODE',
  'iAODE', 'LAIOR', 'scRL', 'scFocus', 'CLOP-DiT', 'scCCVGBen'
]

describe('published methods', () => {
  it('lists the thirteen methods in order, each with an article and code', () => {
    assert.deepEqual(publishedMethods.map((method) => method.id), expectedIds)
    for (const method of publishedMethods) {
      assert.match(method.paper_url, /^https:\/\/doi\.org\/10\./)
      assert.match(method.source_repo, /^https:\/\/github\.com\/PeterPonyu\//)
      assert.ok(method.topic.length > 0)
    }
  })

  it('links only sites with a public address', () => {
    for (const method of publishedMethods) {
      for (const site of resolveMethodSites(method)) assert.ok(site.canonical_url.startsWith('https://'))
    }
    assert.deepEqual(resolveMethodSites(publishedMethods[0]), [])
  })

  it('is shown on the AutoSelect page', async () => {
    const page = await readFile(resolve(import.meta.dirname, '../../app/pages/autoselect/index.vue'), 'utf8')
    assert.match(page, /<PublishedMethods \/>/)
    assert.match(page, /AutoSelectShell/)
  })
})
