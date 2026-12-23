<template>
  <div class="f-wrap" data-kind="data">
    <div class="f-head-block s-head">
      <h1>{{ studies.length }} public studies, by tissue</h1>
      <p class="f-lead">The RNA and ATAC studies from GEO that these sites use. Pick a tissue, then narrow it down by assay, organism or site.</p>
    </div>

    <div class="f-stage">
      <div class="ti" role="group" aria-label="Tissue">
        <button v-for="row in rows" :key="row.id" type="button" class="ti-row" :aria-pressed="address.tissue === row.id" :aria-label="`${row.name}, ${row.hits} of ${row.studies.length} studies`" @click="pick(row.id)">
          <span class="ti-name">{{ row.name }}</span>
          <b class="f-num">{{ row.hits }}</b>
          <span class="ti-wells"><i v-for="study in row.studies" :key="study.id" class="f-well" :class="{ 'is-square': study.assay === 'ATAC', off: !fits.has(study.id) }" :data-kind="study.assay === 'ATAC' ? 'simulated' : 'data'" /></span>
        </button>
      </div>
      <p class="f-cap">Round wells are RNA studies, square ones ATAC. The number is how many fit the filters below. Tissues were assigned by hand from the title and the samples of each study.</p>
    </div>

    <section ref="list" aria-labelledby="table">
      <h2 id="table" class="s-hidden">Table of the studies</h2>
      <div class="f-filter">
        <div class="f-search">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
          <input v-model="address.q" type="search" autocomplete="off" spellcheck="false" placeholder="GEO number, title or sample" aria-label="Search the studies">
        </div>
        <div class="f-seg" role="group" aria-label="Assay">
          <button v-for="kind in assays" :key="kind.id" type="button" :aria-pressed="address.assay === kind.id" :data-kind="kind.id === 'ATAC' ? 'simulated' : 'data'" @click="address.assay = kind.id"><i v-if="kind.id" class="f-well" :class="{ 'is-square': kind.id === 'ATAC' }" aria-hidden="true" />{{ kind.id || 'Both' }}</button>
        </div>
        <select v-model="address.organism" class="f-select" aria-label="Organism">
          <option value="">Any organism</option>
          <option v-for="organism in organisms" :key="organism.name" :value="organism.name">{{ organism.name }} ({{ organism.count }})</option>
        </select>
        <select v-model="address.site" class="f-select" aria-label="Site">
          <option value="">On any site</option>
          <option v-for="site in studySites" :key="site.id" :value="site.id">On {{ site.short }} ({{ onSite(site.id) }})</option>
        </select>
        <select v-model="address.sort" class="f-select s-phone" aria-label="Order">
          <option v-for="order in orders" :key="order.id" :value="order.id">{{ order.label }}</option>
        </select>
      </div>

      <p class="s-count" role="status"><b class="f-num">{{ found.length }}</b> {{ found.length === 1 ? 'study' : 'studies' }}<template v-if="address.tissue">, {{ tissueName(address.tissue).toLowerCase() }}</template> <button v-if="narrowed" type="button" class="f-link" @click="Object.assign(address, start)">Show all {{ studies.length }}</button></p>

      <div class="f-tablebox">
        <table class="f-table is-stack s-studies">
          <thead>
            <tr>
              <th rowspan="2" :aria-sort="sorted('id')"><SortHead :state="sorted('id')" @sort="sort('id')">Study</SortHead></th>
              <th rowspan="2">Title and sample</th>
              <th rowspan="2" :aria-sort="sorted('organism')"><SortHead :state="sorted('organism')" @sort="sort('organism')">Organism</SortHead></th>
              <th v-for="site in studySites.filter((one) => one.id !== 'atlas')" :key="site.id" :colspan="site.id === 'cards' ? 2 : 1" :rowspan="site.id === 'cards' ? 1 : 2" class="is-site">{{ site.id === 'cards' ? 'scCCVGBen' : site.short }}</th>
              <th rowspan="2">Article</th>
            </tr>
            <tr><th class="is-site">cards</th><th class="is-site">atlas</th></tr>
          </thead>
          <tbody>
            <tr v-for="study in found.slice(0, all ? undefined : first)" :key="study.id" :data-kind="study.assay === 'ATAC' ? 'simulated' : 'data'">
              <td class="is-id"><i class="f-well" :class="{ 'is-square': study.assay === 'ATAC' }" aria-hidden="true" /><a :href="study.records[0]!.href"><MarkedText :text="study.id" :query="address.q" /></a><span class="s-hidden"> {{ study.assay }}</span></td>
              <td class="is-main"><MarkedText :text="study.title" :query="address.q" /><br><span class="s-facts"><MarkedText :text="study.sample" :query="address.q" /><span class="s-phone">, {{ study.organism.toLowerCase() }}</span></span></td>
              <td class="is-org">{{ study.organism }}</td>
              <td v-for="site in studySites" :key="site.id" class="is-site"><SiteWell :link="study.links.find((link) => link.site === site.id)" :name="study.id" :square="study.assay === 'ATAC'" /></td>
              <td class="is-art"><a v-if="study.records[1]" :href="study.records[1].href">PubMed</a></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="!found.length" class="s-none">No study fits all of these filters.</p>
      <button v-if="found.length > first && !all" type="button" class="f-btn is-quiet s-more" @click="all = true">Show {{ found.length - first }} more</button>
      <p class="f-cap">The number of a study leads to its record in GEO.<span class="s-wide"> A well in the column of a site leads to the study there.</span></p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { organisms, search, studies, studySites, tissueName, tissues, type Study } from '~/utils/catalog'

usePage('Data sets: 214 public single-cell studies by tissue', '214 public RNA and ATAC studies from GEO. Filter them by tissue, organism, assay and site, sort them, and open each one on every site that shows it.')

const first = 40
const start = { q: '', tissue: '', assay: '', organism: '', site: '', sort: 'id' }
const address = useAddress(start)
const all = ref(false)
watch(address, () => { all.value = false })

const assays = [{ id: '' }, { id: 'RNA' }, { id: 'ATAC' }]
const orders = [
  { id: 'id', label: 'By number, oldest first' }, { id: '-id', label: 'By number, newest first' },
  { id: 'organism', label: 'By organism' }, { id: '-sites', label: 'On most sites first' }
]
const narrowed = computed(() => Object.entries(start).some(([key, value]) => key !== 'sort' && address[key as keyof typeof start] !== value))
const onSite = (site: string) => studies.filter((study) => study.links.some((link) => link.site === site)).length

const asked = computed(() => {
  if (!address.q.trim()) return null
  return new Set(search(address.q).find((group) => group.kind === 'data')?.entries.map((entry) => entry.id))
})
const passing = computed(() => studies.filter((study) =>
  (!asked.value || asked.value.has(study.id)) && (!address.assay || study.assay === address.assay)
  && (!address.organism || study.organism === address.organism) && (!address.site || study.links.some((link) => link.site === address.site))))
const fits = computed(() => new Set(passing.value.map((study) => study.id)))
const rows = computed(() => tissues.map((tissue) => {
  const list = studies.filter((study) => study.tissue === tissue.id)
  return { ...tissue, studies: list, hits: list.filter((study) => fits.value.has(study.id)).length }
}))

// on a phone the table is below the screen, so choosing a tissue leads there
const list = ref<HTMLElement>()
function pick(tissue: string) {
  address.tissue = address.tissue === tissue ? '' : tissue
  if (address.tissue && matchMedia('(max-width:560px)').matches) list.value?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' })
}

const number = (study: Study) => Number(study.id.slice(3))
const found = computed(() => {
  const down = address.sort.startsWith('-') ? -1 : 1, key = address.sort.replace('-', '')
  return passing.value.filter((study) => !address.tissue || study.tissue === address.tissue).sort((a, b) =>
    down * (key === 'organism' ? a.organism.localeCompare(b.organism) : key === 'sites' ? a.links.length - b.links.length : number(a) - number(b)) || number(a) - number(b))
})
const sorted = (key: string) => address.sort === key ? 'ascending' : address.sort === `-${key}` ? 'descending' : 'none'
const sort = (key: string) => { address.sort = address.sort === key ? `-${key}` : key }
</script>
