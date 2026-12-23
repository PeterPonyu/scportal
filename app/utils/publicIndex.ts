import index from '../../data/public-index.json' with { type: 'json' }
import laiorModels from '../../data/laior-models.json' with { type: 'json' }

// The index of the public sites: which data set, metric and method has a page on which site.
// data/public-index.json is a copy of https://peterponyu.github.io/assets/chain/chain.json.

export type IndexSite = 'iaode' | 'laior' | 'mccvae' | 'cards' | 'atlas' | 'gahib'
export type SiteLink = { site: string, label: string, href: string }

type Pages = Partial<Record<IndexSite, string>>
type Study = Pages & { title: string, kind: string, organism: string }
type Metric = Pages & { name: string, family: string }
type Method = Pages & { group: string }

const ORIGIN = 'https://peterponyu.github.io/'
const SITES: IndexSite[] = ['iaode', 'laior', 'mccvae', 'cards', 'atlas', 'gahib']
const names = index.sites as unknown as Record<string, [string, string]>

const linksOf = (entry: Pages): SiteLink[] => SITES.flatMap((site) => {
  const path = entry[site]
  return path ? [{ site, label: names[site]![0], href: ORIGIN + path }] : []
})

const studyEntries = Object.entries(index.data as unknown as Record<string, Study>)
const metricEntries = Object.entries(index.metrics as unknown as Record<string, Metric>)
const methodEntries = Object.values(index.methods as unknown as Record<string, Method>)

export type StudyCard = { accession: string, title: string, organism: string, kind: string, geo: string, links: SiteLink[] }

// The studies that most sites describe come first.
export const studies: StudyCard[] = studyEntries.map(([accession, entry]) => ({
  accession,
  title: entry.title,
  organism: entry.organism,
  kind: entry.kind,
  geo: `https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=${accession}`,
  links: linksOf(entry),
})).sort((a, b) => b.links.length - a.links.length || a.accession.localeCompare(b.accession, 'en', { numeric: true }))

export type SiteCount = { site: IndexSite, label: string, href: string, count: number }

// How many of the given studies each site describes.
export const countBySite = (list: StudyCard[]): SiteCount[] => SITES.map((site) => ({
  site,
  label: names[site]![0],
  href: ORIGIN + names[site]![1] + (site === 'gahib' ? 'data/' : 'datasets/'),
  count: list.filter((study) => study.links.some((link) => link.site === site)).length,
})).filter((entry) => entry.count > 0)

export type MetricRow = { id: string, name: string, links: SiteLink[] }

export const metricFamilies: { name: string, metrics: MetricRow[] }[] =
  [...new Set(metricEntries.map(([, entry]) => entry.family))].map((family) => ({
    name: family,
    metrics: metricEntries.filter(([, entry]) => entry.family === family)
      .map(([id, entry]) => ({ id, name: entry.name, links: linksOf(entry) })),
  }))

export type ModelCard = { slug: string, name: string, title: string, category: string, description: string, tags: string[], href: string, links: SiteLink[] }

// The 23 models of the LAIOR benchmark, with the other sites that compare the same model.
export const models: ModelCard[] = laiorModels.map((model) => {
  const path = `liora-ui/models/${model.slug}/`
  const entry = methodEntries.find((method) => method.laior === path)
  return {
    slug: model.slug,
    name: model.name,
    title: model.full,
    category: model.category,
    description: model.description,
    tags: model.tags,
    href: ORIGIN + path,
    links: entry ? linksOf(entry).filter((link) => link.site !== 'laior') : [],
  }
})

export const totals = { studies: studies.length, metrics: metricEntries.length, methods: methodEntries.length, simulated: index.simulated }

export type Step = { id: string, name: string, about: string, links: SiteLink[] }

// The six steps that join the sites, from the data to the code. This portal's own pages are in its menu.
export const steps: Step[] = index.steps.map((step) => ({
  id: step.id,
  name: step.name,
  about: step.about,
  links: step.pages.filter(([site]) => site !== 'scportal' || step.id === 'choice').map((page) => {
    const [site, path, label] = page as [string, string, string?]
    return { site, label: label ?? names[site]![0], href: ORIGIN + path }
  }),
}))

export const chainText: string = index.text

// The metrics that the simulated trajectories explain, with the sites that use them.
export const simulatedMetrics: MetricRow[] = metricFamilies.flatMap((family) => family.metrics)
  .filter((metric) => metric.links.some((link) => link.site === 'iaode'))
  .map((metric) => ({ ...metric, links: metric.links.filter((link) => link.site !== 'iaode') }))
