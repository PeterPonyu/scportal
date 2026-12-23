<template>
  <div class="min-h-screen">
    <!-- Header -->
    <div class="relative overflow-hidden border-b border-dark-800 bg-dark-900 py-12 sm:py-16">
      <div class="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary-500/70 to-transparent" />
      <div class="pointer-events-none absolute -left-24 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-primary-600/10 blur-3xl" />
      <div class="container relative mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center gap-2 text-dark-300 text-sm mb-4">
          <NuxtLink to="/" class="hover:text-white transition-colors">Home</NuxtLink>
          <span class="text-dark-400">/</span>
          <span class="text-white">Datasets</span>
        </div>
        <h1 class="text-4xl md:text-5xl font-bold text-white mb-4">
          Dataset Collection
        </h1>
        <p class="text-dark-300 max-w-2xl text-lg">
          {{ totals.studies }} public single-cell studies used in the benchmark papers. Each one links to every site that describes it.
        </p>
      </div>
    </div>

    <!-- Content -->
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <!-- Tabs and search -->
      <div class="mb-8 flex flex-wrap items-center gap-3">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          class="rounded-xl px-5 py-3 font-medium transition-all sm:px-6"
          :class="activeTab === tab.id
            ? 'bg-primary-700 text-white shadow-lg shadow-primary-500/25'
            : 'bg-dark-100 text-dark-600 hover:bg-dark-200 dark:bg-dark-800 dark:text-dark-300 dark:hover:bg-dark-700'"
          :aria-pressed="activeTab === tab.id"
          @click="activeTab = tab.id; showAll = false"
        >
          <span class="flex items-center gap-2">
            <component :is="tab.icon" class="h-5 w-5" />
            {{ tab.label }}
            <span class="rounded-full bg-white/20 px-2 py-0.5 text-xs">{{ tab.total }}</span>
          </span>
        </button>
        <input
          v-model="query"
          type="search"
          aria-label="Search the studies"
          placeholder="Accession, title or species"
          class="min-w-0 flex-1 basis-64 rounded-xl border border-dark-200 bg-white px-4 py-3 text-dark-900 placeholder:text-dark-500 focus:border-primary-500 focus:outline-none dark:border-dark-800 dark:bg-dark-900 dark:text-white dark:placeholder:text-dark-400"
        >
      </div>

      <!-- Studies per site -->
      <dl class="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div v-for="site in siteCounts" :key="site.site" class="flex flex-col-reverse rounded-xl border border-dark-200 bg-white p-4 dark:border-dark-800 dark:bg-dark-900">
          <dt class="text-sm">
            <a
              :href="site.href"
              target="_blank"
              rel="noopener noreferrer"
              class="font-medium text-primary-700 underline decoration-primary-300 underline-offset-4 hover:decoration-primary-700 dark:text-primary-400 dark:decoration-primary-800"
            >{{ site.label }}</a>
          </dt>
          <dd class="text-2xl font-bold text-dark-900 dark:text-white">{{ site.count }}</dd>
        </div>
      </dl>

      <!-- Study cards -->
      <p v-if="found.length === 0" class="py-10 text-center text-dark-600 dark:text-dark-400">
        No study with that text here. Try the other tab or a shorter word.
      </p>
      <div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <article
          v-for="study in visible"
          :key="study.accession"
          class="flex flex-col rounded-2xl border border-dark-200 bg-white p-6 dark:border-dark-800 dark:bg-dark-900"
        >
          <div class="mb-3 flex items-center gap-2 text-xs font-medium">
            <span class="rounded-md bg-primary-100 px-2 py-1 text-primary-700 dark:bg-primary-900 dark:text-primary-300">{{ study.accession }}</span>
            <span class="rounded-md bg-dark-100 px-2 py-1 text-dark-600 dark:bg-dark-800 dark:text-dark-300">{{ study.organism }}</span>
          </div>
          <h3 class="mb-4 line-clamp-3 flex-1 font-semibold text-dark-900 dark:text-white" :title="study.title">
            {{ study.title }}
          </h3>
          <SiteLinks :links="[...study.links, { label: 'GEO', href: study.geo }]" />
        </article>
      </div>

      <div v-if="found.length > firstCount" class="mt-8 flex justify-center">
        <button
          type="button"
          class="rounded-xl bg-dark-100 px-6 py-3 font-medium text-dark-700 transition-all hover:bg-dark-200 dark:bg-dark-800 dark:text-dark-200 dark:hover:bg-dark-700"
          @click="showAll = !showAll"
        >
          {{ showAll ? 'Show fewer' : `Show all ${found.length}` }}
        </button>
      </div>

      <RelatedDestinations
        title="Related Destinations"
        intro="Visit related pages for more context on datasets and benchmark results."
        :destinations="routeDestinations"
      />

    </div>
  </div>
</template>

<script setup lang="ts">
import { getRouteDestinations } from '~/utils/publicGraph'
import { countBySite, studies, totals } from '~/utils/publicIndex'

// Page metadata
useSeoMeta({
  title: 'Browse Datasets',
  description: 'Public single-cell ATAC-seq and RNA-seq studies of the benchmark papers, each with links to the sites that describe it'
})

const activeTab = ref<'ATAC' | 'RNA'>('ATAC')
const query = ref('')
const showAll = ref(false)
const firstCount = 9
const routeDestinations = getRouteDestinations('datasets')

// Tab icon components
const AtacIcon = defineComponent({
  render() {
    return h('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('path', { d: 'M10.5 20.5 10 18a2 2 0 0 1 2-2h.5' }),
      h('path', { d: 'M20.5 10.5 18 10a2 2 0 0 1-2 2v.5' }),
      h('circle', { cx: '12', cy: '12', r: '2' })
    ])
  }
})

const RnaIcon = defineComponent({
  render() {
    return h('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('path', { d: 'M18.36 6.64a9 9 0 1 1-12.73 0' }),
      h('line', { x1: '12', x2: '12', y1: '2', y2: '12' })
    ])
  }
})

const byKind = {
  ATAC: studies.filter((study) => study.kind.includes('ATAC')),
  RNA: studies.filter((study) => study.kind.includes('RNA'))
}

const tabs = [
  { id: 'ATAC' as const, label: 'scATAC-seq', total: byKind.ATAC.length, icon: AtacIcon },
  { id: 'RNA' as const, label: 'scRNA-seq', total: byKind.RNA.length, icon: RnaIcon }
]

const siteCounts = computed(() => countBySite(byKind[activeTab.value]))

const found = computed(() => {
  const words = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return byKind[activeTab.value].filter((study) => {
    const text = `${study.accession} ${study.title} ${study.organism}`.toLowerCase()
    return words.every((word) => text.includes(word))
  })
})

const visible = computed(() => showAll.value ? found.value : found.value.slice(0, firstCount))
</script>
