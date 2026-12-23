import index from '../../data/public-index.json' with { type: 'json' }
import tissueData from '../../data/study-tissues.json' with { type: 'json' }
import metricNotes from '../../data/metric-notes.json' with { type: 'json' }
import methodNotes from '../../data/method-notes.json' with { type: 'json' }
import packageNotes from '../../data/further-packages.json' with { type: 'json' }
import papers from '../../data/published-methods.json' with { type: 'json' }
import simulated from '../../data/simulated-runs.json' with { type: 'json' }

// Everything this site can show: studies, simulated runs, metrics, methods and packages, with their links.
// data/public-index.json is a copy of https://peterponyu.github.io/assets/chain/chain.json and says which site
// has a page for what; the other files add a tissue, a sentence or a title to its entries.

export const ORIGIN = 'https://peterponyu.github.io/'

export type Kind = 'data' | 'simulated' | 'metrics' | 'methods' | 'code'
export type Link = { label: string, href: string, kind?: Kind, site?: string }
export type Site = { id: string, name: string, short: string, href: string }

type Pages = Record<string, string | undefined>
type Own = { paper: string, repo: string, package: string, docs?: string }

export const sites: Record<string, Site> = Object.fromEntries(
  Object.entries(index.sites as unknown as Record<string, [string, string]>).map(([id, [name, path]]) =>
    [id, { id, name, short: name.replace(/ (Benchmarks|portal)$/, ''), href: ORIGIN + path }]),
)

const siteIds = Object.keys(sites)
const linksOf = (entry: Pages, kind: Kind): Link[] => siteIds.flatMap((site) => {
  const path = entry[site]
  return path ? [{ site, kind, label: sites[site]!.short, href: ORIGIN + path }] : []
})
const columnsOf = (list: { links: Link[] }[]) => siteIds.filter((id) => list.some((entry) => entry.links.some((link) => link.site === id))).map((id) => sites[id]!)

/* ---- studies */

export type Study = {
  id: string, title: string, organism: string, assay: 'RNA' | 'ATAC', tissue: string, sample: string
  links: Link[], records: Link[]
}

const samples = tissueData.studies as unknown as Record<string, { tissue: string, sample: string, pubmed?: string[] }>
export const tissues = Object.entries(tissueData.tissues as Record<string, { name: string, words: string }>)
  .map(([id, tissue]) => ({ id, ...tissue }))
const tissueById = new Map(tissues.map((tissue) => [tissue.id, tissue]))
export const tissueName = (id: string) => tissueById.get(id)!.name

const pubmed = (ids: string[]) => ids.length > 1 ? `https://pubmed.ncbi.nlm.nih.gov/?term=${ids.join('+')}` : `https://pubmed.ncbi.nlm.nih.gov/${ids[0]}/`

// RNA before ATAC, each by accession number: the order of the wells on every site.
export const studies: Study[] = Object.entries(index.data as unknown as Record<string, Pages & { title: string, organism: string, kind: 'RNA' | 'ATAC' }>)
  .map(([id, entry]) => {
    const { tissue, sample, pubmed: ids } = samples[id]!
    return {
      id, tissue, sample, title: entry.title, organism: entry.organism, assay: entry.kind, links: linksOf(entry, 'data'),
      records: [
        { label: 'GEO', href: `https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=${id}` },
        ...(ids ? [{ label: 'PubMed', href: pubmed(ids) }] : []),
      ],
    }
  })
  .sort((a, b) => Number(a.assay === 'ATAC') - Number(b.assay === 'ATAC') || a.id.localeCompare(b.id, 'en', { numeric: true }))
export const studySites = columnsOf(studies)
export const organisms = [...new Set(studies.map((study) => study.organism))]
  .map((name) => ({ name, count: studies.filter((study) => study.organism === name).length }))
  .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))

/* ---- simulated runs: 16 shapes at 20 levels of continuity */

export type Shape = {
  id: string, type: 'linear' | 'branching' | 'cyclic' | 'discrete', name: string, target?: string
  continuity: number[], metrics: Record<string, number[]>
}
export const shapes = simulated.shapes as unknown as Shape[]
export const simulation = { runs: shapes.reduce((sum, shape) => sum + shape.continuity.length, 0), cells: simulated.cells, dimensions: simulated.dimensions, drawn: simulated.drawn }

const count = (shape: Shape) => shape.id.match(/\d+/)?.[0]
export const shapeText = (shape: Shape): string => ({
  linear: 'Cells along one path.',
  branching: `One path that splits into ${count(shape)} branches.`,
  cyclic: `Cells that go round a circle ${count(shape)} times.`,
  discrete: `${count(shape)} separate groups that grow together into ${{ linear: 'a line', branching: 'a branching', cyclic: 'a cycle' }[shape.target!]}.`,
}[shape.type])
export const range = (shape: Shape) => `${shape.continuity[0]} to ${shape.continuity.at(-1)}`

/* ---- metrics */

export type Better = 'higher' | 'lower' | 'depends' | 'differs' | 'none'
export type Metric = { id: string, name: string, family: string, measures: string, better: Better, note?: string, range: string, words?: string, links: Link[] }

const metricText = metricNotes as Record<string, { measures: string, better: string, range: string, note?: string, words?: string }>
export const metrics: Metric[] = Object.entries(index.metrics as unknown as Record<string, Pages & { name: string, family: string }>)
  .map(([id, entry]) => ({ id, name: entry.name, family: entry.family, ...metricText[id]!, better: metricText[id]!.better as Better, links: linksOf(entry, 'metrics') }))
export const metricSites = columnsOf(metrics)
export const metricFamilies = [...new Set(metrics.map((metric) => metric.family))]
  .map((name) => ({ name, metrics: metrics.filter((metric) => metric.family === name) }))
// the simulation names two scores a little differently
const simulatedNames: Record<string, string> = { spectral_decay: 'spectral_decay_rate', anisotropy: 'anisotropy_score' }
export const simulatedMetrics = Object.keys(shapes[0]!.metrics).map((key) => ({ key, metric: metrics.find((metric) => metric.id === (simulatedNames[key] ?? key))! }))

/* ---- methods */

export type Method = { id: string, group: string, title: string, note: string, words?: string, links: Link[] }
export type OwnMethod = { id: string, topic: string, title: string, journal: string, year: number, links: Link[], records: Link[] }

const methodText = methodNotes as Record<string, { name?: string, note: string, words?: string }>
const methodEntries = Object.entries(index.methods as unknown as Record<string, Pages & { group: string, own?: Own }>)
const groupOrder = ['Classical', 'For ATAC', 'Regularized VAE', 'Geometric VAE', 'Deep model', 'Graph encoder', 'Cell graph']

// Methods, graph encoders and cell graphs that the papers compare.
export const baselines: Method[] = methodEntries.filter(([, entry]) => !entry.own)
  .map(([id, entry]) => ({ id, group: entry.group, title: methodText[id]!.name ?? '', note: methodText[id]!.note, words: methodText[id]!.words, links: linksOf(entry, 'methods') }))
  .sort((a, b) => groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group) || b.links.length - a.links.length || a.id.localeCompare(b.id))
export const methodGroups = groupOrder.map((name) => ({ name, methods: baselines.filter((method) => method.group === name) }))
export const methodSites = columnsOf(baselines)

// The methods of the 13 papers, each with an article, its code and a package.
export const ownMethods: OwnMethod[] = papers.map((paper) => {
  const entry = methodEntries.find(([id]) => id === paper.id)![1], own = entry.own!
  return {
    id: paper.id, topic: paper.topic, title: paper.title, journal: paper.journal, year: paper.year,
    links: linksOf(entry, 'methods').map((link) => link.label === paper.id ? { ...link, label: 'Site' } : link),
    records: [
      { label: 'Paper', href: paper.paper_url, kind: 'code' },
      { label: 'Code', href: paper.source_repo, kind: 'code' },
      { label: 'Package', href: own.package, kind: 'code' },
      ...(own.docs ? [{ label: 'Docs', href: own.docs, kind: 'code' as const }] : []),
    ],
  }
})
export const ownGroup = 'With an article'
export const topics = [...new Set(ownMethods.map((method) => method.topic))]
  .map((name) => ({ name, methods: ownMethods.filter((method) => method.topic === name) }))

// the address of a method on its page: /models/#graph-transformer
export const slug = (id: string) => plain(id).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/* ---- packages without an article */

export type Package = { id: string, name: string, note: string, words: string, links: Link[] }
export const furtherPackages: Package[] = Object.entries(packageNotes as Record<string, { note: string, words: string }>)
  .map(([id, text]) => ({ id, name: sites[id]!.name, ...text, links: [{ label: 'Site', href: sites[id]!.href, kind: 'code' }] }))

/* ---- the six steps that join the sites */

export type Step = { id: Kind | 'choice', name: string, links: Link[] }
export const steps: Step[] = index.steps.map((step) => ({
  id: step.id as Step['id'],
  name: step.name,
  links: (step.pages as unknown as [string, string, string?][]).filter(([site]) => site !== 'scportal')
    .map(([site, path, label]) => ({ site, label: label ?? sites[site]!.short, href: ORIGIN + path })),
}))

/* ---- one list of everything, for the search on the start page */

export type Entry = {
  id: string, kind: Kind, name: string, facts: string, text: string, links: Link[]
  atac?: boolean, open?: boolean, marks: number, shade: number
  key: string, near: string[], far: string[]
}

export const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/tumour/g, 'tumor').replace(/leukaemia/g, 'leukemia').replace(/haemato/g, 'hemato').replace(/β/g, 'beta')
const compact = (text: string) => plain(text).replace(/[^a-z0-9]/g, '')
// "t-SNE view" gives t, sne, tsne and view
const words = (...texts: (string | undefined)[]) => [...new Set(texts.flatMap((text) => text ? plain(text).split(/\s+/) : [])
  .flatMap((word) => [word.replace(/[^a-z0-9]/g, ''), ...word.split(/[^a-z0-9]+/)]).filter(Boolean))]
const cancer = /cancer|carcino|tumou?r|leuk|gliom|melanom|myelom|lymphom|sarcom|metasta|blastom|neoplas|malignan/i
const shade = (count: number, most: number, top = 1) => Math.round((0.4 + (top - 0.4) * (count - 1) / Math.max(1, most - 1)) * 100) / 100

export const entries: Entry[] = [
  ...studies.map((study): Entry => ({
    id: study.id, kind: 'data', name: study.id, facts: `${study.sample}, ${study.organism.toLowerCase()}, ${study.assay}`, text: study.title,
    links: [...study.links, ...study.records], atac: study.assay === 'ATAC', marks: 1, shade: shade(study.links.length, studySites.length),
    key: compact(study.id),
    near: words(study.sample, tissueName(study.tissue), tissueById.get(study.tissue)!.words, study.organism, study.assay === 'ATAC' ? 'ATAC scATAC-seq chromatin accessibility' : 'RNA scRNA-seq transcriptome', 'study data set GEO', cancer.test(study.title + study.sample) ? 'cancer tumor' : ''),
    far: words(study.title),
  })),
  ...shapes.map((shape): Entry => ({
    id: shape.id, kind: 'simulated', name: shape.name, facts: `${shape.continuity.length} runs, continuity ${range(shape)}`, text: shapeText(shape),
    links: [{ label: 'Show the runs', href: `/explorer/?shape=${shape.id}`, kind: 'simulated' }, { label: 'iAODE explorer', href: `${ORIGIN}iAODE/explorer/explorer/`, kind: 'simulated' }],
    marks: shape.continuity.length, shade: 0.6, key: compact(shape.name),
    near: words(shape.type, shape.target, 'simulated simulation synthetic runs trajectory continuity', shape.type === 'cyclic' ? 'circle loop' : shape.type === 'discrete' ? 'clusters' : 'path'),
    far: words(shapeText(shape)),
  })),
  ...metrics.map((metric): Entry => ({
    id: metric.id, kind: 'metrics', name: metric.name, facts: `${metric.family}, ${betterText(metric.better)}`, text: metric.measures,
    links: metric.links, marks: 1, shade: shade(metric.links.length, metricSites.length), key: compact(metric.name),
    near: words(metric.name, metric.family, metric.words, 'metric score'), far: words(metric.measures),
  })),
  ...ownMethods.map((method): Entry => ({
    id: method.id, kind: 'methods', name: method.id, facts: `${method.journal}, ${method.year}`, text: method.title,
    links: [...method.records, ...method.links], marks: 1, shade: 1, key: compact(method.id),
    near: words(method.id, method.topic, 'method paper package code'), far: words(method.title, method.journal),
  })),
  ...baselines.map((method): Entry => ({
    id: method.id, kind: 'methods', name: method.id, facts: method.group, text: [method.title && `${method.title}.`, method.note].filter(Boolean).join(' '),
    links: method.links, marks: 1, shade: shade(method.links.length, methodSites.length, 0.8), key: compact(method.id),
    near: words(method.id, method.group, method.title, method.words, 'method baseline'), far: words(method.note),
  })),
  ...furtherPackages.map((entry): Entry => ({
    id: entry.id, kind: 'code', name: entry.name, facts: 'Package without an article', text: entry.note,
    links: entry.links, open: true, marks: 1, shade: 1, key: compact(entry.name),
    near: words(entry.name, 'package code'), far: words(entry.note, entry.words),
  })),
]

export function betterText(better: Better): string {
  return { higher: 'higher is better', lower: 'lower is better', depends: 'depends on the data', differs: 'differs between sites', none: 'no direction' }[better]
}

export type Found = { kind: Kind, entries: Entry[] }

export const tokens = (query: string) => plain(query).split(/\s+/).map((word) => word.replace(/[^a-z0-9]/g, '')).filter(Boolean)

// Every word of the query must fit: inside a name, or at the beginning of a word. The best fit comes first.
export function search(query: string): Found[] {
  const wanted = tokens(query)
  if (!wanted.length) return []
  const whole = wanted.join('')
  const rank = (entry: Entry): number => {
    if (entry.key === whole) return 0
    let sum = 1
    for (const token of wanted) {
      if (entry.key.startsWith(token)) sum += 1
      else if (token.length > 2 && entry.key.includes(token)) sum += 2
      else if (entry.near.includes(token)) sum += 3
      else if (entry.near.some((word) => word.startsWith(token))) sum += 4
      else if (entry.far.includes(token)) sum += 5
      else if (entry.far.some((word) => word.startsWith(token))) sum += 6
      else return Infinity
    }
    return sum
  }
  const groups = new Map<Kind, { best: number, list: [number, Entry][] }>()
  for (const entry of entries) {
    const value = rank(entry)
    if (value === Infinity) continue
    const group = groups.get(entry.kind) ?? { best: Infinity, list: [] }
    group.best = Math.min(group.best, value)
    group.list.push([value, entry])
    groups.set(entry.kind, group)
  }
  return [...groups].sort((a, b) => a[1].best - b[1].best).map(([kind, group]) => ({
    kind, entries: group.list.sort((a, b) => a[0] - b[0] || b[1].shade - a[1].shade).map(([, entry]) => entry),
  }))
}

// The text cut at the words that the query found, for marking them.
export function cut(text: string, query: string): { text: string, hit: boolean }[] {
  const wanted = query.trim().split(/\s+/).filter((word) => word.length > 1).map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  if (!wanted.length) return [{ text, hit: false }]
  const name = !/\s/.test(text)
  return text.split(new RegExp(name ? `(${wanted.join('|')})` : `(?<![\\p{L}\\p{N}])(${wanted.join('|')})`, 'giu'))
    .map((part, position) => ({ text: part, hit: position % 2 === 1 })).filter((part) => part.text)
}
