<template>
  <div class="f-wrap" data-kind="metrics">
    <div class="f-head-block s-head">
      <h1>{{ metrics.length }} metrics, and what they measure</h1>
      <p class="f-lead">Is a high value good or bad? Pull the made-up cells apart or give some of them another label, and see how five common cluster scores react. The list below explains every metric that the benchmark sites use.</p>
    </div>

    <figure class="f-stage">
      <ClusterDemo />
      <figcaption>Drawing, not data: 150 made-up cells. Color is the cluster that k-means finds, shape is the given label. ASW, DAV and CAL look only at the clusters. NMI and ARI compare clusters and labels, so they fall as soon as the labels disagree. A longer bar is better; DAV itself is better when it is low.</figcaption>
    </figure>

    <section class="s-block" aria-labelledby="all">
      <h2 id="all">All metrics</h2>
      <div class="f-filter">
        <div class="f-search">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
          <input v-model="address.q" type="search" autocomplete="off" spellcheck="false" placeholder="Name or idea, such as neighbors" aria-label="Search the metrics">
        </div>
        <select v-model="address.site" class="f-select" aria-label="Site">
          <option value="">On any site</option>
          <option v-for="site in metricSites" :key="site.id" :value="site.id">On {{ site.short }}</option>
        </select>
        <p class="s-count" role="status"><span><b class="f-num">{{ shown }}</b> of {{ metrics.length }}</span> <button v-if="address.q || address.site" type="button" class="f-link" @click="address.q = address.site = ''">Show all</button></p>
      </div>
      <div v-if="shown" class="f-tablebox">
        <table class="f-table is-stack s-metrics">
          <thead>
            <tr>
              <th rowspan="2">Metric</th><th rowspan="2">What it measures</th><th rowspan="2">Better</th><th rowspan="2">Range</th>
              <th v-for="site in metricSites.filter((one) => one.id !== 'atlas')" :key="site.id" :colspan="site.id === 'cards' ? 2 : 1" :rowspan="site.id === 'cards' ? 1 : 2" class="is-site">{{ site.id === 'cards' ? 'scCCVGBen' : site.short }}</th>
            </tr>
            <tr><th class="is-site">cards</th><th class="is-site">atlas</th></tr>
          </thead>
          <tbody v-for="family in families" :key="family.name">
            <tr class="is-group"><th :colspan="4 + metricSites.length" scope="rowgroup">{{ family.name }}</th></tr>
            <tr v-for="metric in family.metrics" :id="metric.id" :key="metric.id">
              <td class="is-id"><MarkedText :text="metric.name" :query="address.q" /></td>
              <td class="is-main"><MarkedText :text="metric.measures" :query="address.q" /><template v-if="metric.note"><br><MarkedText class="s-facts" :text="metric.note" :query="address.q" /></template></td>
              <td class="is-better"><BetterSign :better="metric.better" /></td>
              <td class="is-range f-num">{{ metric.range }}</td>
              <td v-for="site in metricSites" :key="site.id" class="is-site"><SiteWell :link="metric.links.find((link) => link.site === site.id)" :name="metric.name" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else class="s-none">No metric fits.</p>
      <p class="f-cap s-wide">A well in the column of a site leads to the place where the site explains or shows the metric.</p>
    </section>

    <section class="s-block" aria-labelledby="sites">
      <h2 id="sites">The benchmark sites</h2>
      <div class="f-tablebox">
        <table class="f-table is-stack s-bench">
          <thead><tr><th>Site</th><th>Article</th><th class="is-num">RNA studies</th><th class="is-num">ATAC studies</th><th class="is-num">Metrics</th><th class="is-num">Methods</th></tr></thead>
          <tbody>
            <tr v-for="row in benches" :key="row.site.id">
              <td class="is-id"><a :href="row.site.href">{{ row.site.name }}</a></td>
              <td class="is-main">{{ row.paper.title }} <a data-kind="code" :href="row.paper.records[0]!.href" :aria-label="`Paper, ${row.paper.id}`">Paper</a></td>
              <td v-for="count in row.counts" :key="count.name" class="is-num"><NuxtLink v-if="count.n" :data-kind="count.kind" :to="count.to">{{ count.n }}</NuxtLink><template v-else>0</template><span class="s-word">&nbsp;{{ count.name }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="f-cap">Counted in the shared index of these sites. A study is one GEO number; a site can list several samples of it.</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { baselines, metricFamilies, metrics, metricSites, ownMethods, search, sites, studies } from '~/utils/catalog'

usePage('Metrics: what 26 single-cell scores measure', '26 metrics for clusters, 2-D views, latent spaces and run time: what each one measures, which direction is better, and which benchmark site defines it.')

const address = useAddress({ q: '', site: '' })
const asked = computed(() => /[\p{L}\p{N}]/u.test(address.q) ? new Set(search(address.q).find((group) => group.kind === 'metrics')?.entries.map((entry) => entry.id)) : null)
const families = computed(() => metricFamilies.map((family) => ({
  ...family, metrics: family.metrics.filter((metric) => (!asked.value || asked.value.has(metric.id)) && (!address.site || metric.links.some((link) => link.site === address.site)))
})).filter((family) => family.metrics.length))
const shown = computed(() => families.value.reduce((sum, family) => sum + family.metrics.length, 0))

const benches = [['laior', 'LAIOR'], ['mccvae', 'MCCVAE'], ['cards', 'scCCVGBen'], ['atlas', 'scCCVGBen'], ['gahib', 'GAHIB'], ['iaode', 'iAODE']].map(([site, paper]) => {
  const on = <T extends { links: { site?: string }[] }>(list: T[]) => list.filter((entry) => entry.links.some((link) => link.site === site))
  return {
    site: sites[site!]!, paper: ownMethods.find((method) => method.id === paper)!,
    counts: [
      { name: 'RNA studies', kind: 'data', to: `/datasets/?assay=RNA&site=${site}`, n: on(studies).filter((study) => study.assay === 'RNA').length },
      { name: 'ATAC studies', kind: 'simulated', to: `/datasets/?assay=ATAC&site=${site}`, n: on(studies).filter((study) => study.assay === 'ATAC').length },
      { name: 'metrics', kind: 'metrics', to: `/benchmarks/?site=${site}`, n: on(metrics).length },
      { name: 'methods', kind: 'methods', to: `/models/?site=${site}`, n: on(baselines).length + on(ownMethods).length }
    ]
  }
})
</script>
