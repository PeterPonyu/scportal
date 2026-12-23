import methodsSnapshot from '../../data/published-methods.json' with { type: 'json' }
import { publicGraphSites, type PublicGraphSite } from './publicGraph.ts'

export type PublishedMethod = {
  id: string
  topic: string
  paper_url: string
  source_repo: string
  site_ids: string[]
}

export type MethodSite = PublicGraphSite & { canonical_url: string }

export const publishedMethods = methodsSnapshot as PublishedMethod[]

const siteById = new Map(publicGraphSites.map((site) => [site.id, site]))

export function resolveMethodSites(method: PublishedMethod): MethodSite[] {
  return method.site_ids.map((siteId) => {
    const site = siteById.get(siteId)
    if (!site || site.canonical_url === null) throw new Error(`Method ${method.id} references missing site ${siteId}.`)
    return site as MethodSite
  })
}
