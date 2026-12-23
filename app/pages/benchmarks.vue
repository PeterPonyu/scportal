<template>
  <div class="min-h-screen">
    <!-- Header -->
    <div class="relative overflow-hidden border-b border-dark-800 bg-dark-900 py-12 sm:py-16">
      <div class="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/70 to-transparent" />
      <div class="pointer-events-none absolute -left-24 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-emerald-600/10 blur-3xl" />
      <div class="container relative mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center gap-2 text-dark-300 text-sm mb-4">
          <NuxtLink to="/" class="hover:text-white transition-colors">Home</NuxtLink>
          <span class="text-dark-400">/</span>
          <span class="text-white">Benchmarks</span>
        </div>
        <h1 class="text-4xl md:text-5xl font-bold text-white mb-4">
          Evaluation Metrics
        </h1>
        <p class="text-dark-300 max-w-2xl text-lg">
          The {{ totals.metrics }} metrics of the benchmark sites, and the {{ models.length }} models that LAIOR compares on 66 datasets.
        </p>
      </div>
    </div>

    <!-- Content -->
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <!-- Stats Overview -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
        <div v-for="stat in stats" :key="stat.label" class="p-6 rounded-2xl border border-dark-200 dark:border-dark-800 bg-white dark:bg-dark-900 text-center">
          <div class="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            {{ stat.value }}
          </div>
          <div class="text-sm text-dark-600 dark:text-dark-400 mt-1">{{ stat.label }}</div>
        </div>
      </div>

      <!-- External Link Notice -->
      <a
        href="https://peterponyu.github.io/liora-ui"
        target="_blank"
        rel="noopener noreferrer"
        class="group mb-8 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 block cursor-pointer transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/10 hover:border-emerald-300 dark:hover:border-emerald-600"
      >
        <div class="flex items-start gap-3">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-emerald-700 dark:text-emerald-400 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4" />
            <path d="M12 8h.01" />
          </svg>
          <div>
            <h3 class="font-medium text-emerald-900 dark:text-emerald-100">Full LAIOR Dashboard</h3>
            <p class="text-sm text-emerald-700 dark:text-emerald-300 mt-1">
              For interactive charts, detailed comparisons, and full filtering capabilities,
              visit the LAIOR Dashboard. Note: this portal documents the evaluation metrics used;
              full benchmark results are available on the LAIOR Dashboard.
            </p>
            <span class="inline-flex items-center gap-2 mt-3 text-sm font-medium text-emerald-700 dark:text-emerald-400">
              Open Full Dashboard
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 transition-transform group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" x2="21" y1="14" y2="3" />
              </svg>
            </span>
          </div>
        </div>
      </a>

      <!-- Metrics and the sites that use them -->
      <div id="metrics" class="mb-12">
        <h2 class="mb-2 text-2xl font-bold text-dark-900 dark:text-white">Evaluation Metrics</h2>
        <p class="mb-6 text-dark-600 dark:text-dark-400">
          The benchmark sites use the same metrics. Each dot opens the page of that site.
        </p>
        <div class="overflow-x-auto rounded-2xl border border-dark-200 bg-white dark:border-dark-800 dark:bg-dark-900">
          <table class="w-full text-sm">
            <thead>
              <tr class="text-dark-600 dark:text-dark-400">
                <th scope="col" class="px-6 py-3 text-left font-medium">Metric</th>
                <th v-for="site in metricSites" :key="site.site" scope="col" class="whitespace-nowrap px-3 py-3 text-center font-medium">{{ site.label }}</th>
              </tr>
            </thead>
            <tbody v-for="family in metricFamilies" :key="family.name">
              <tr class="border-t border-dark-200 bg-dark-50 dark:border-dark-800 dark:bg-dark-950">
                <th scope="colgroup" :colspan="metricSites.length + 1" class="px-6 py-2 text-left font-semibold text-dark-900 dark:text-white">{{ family.name }}</th>
              </tr>
              <tr v-for="metric in family.metrics" :key="metric.id" class="border-t border-dark-100 dark:border-dark-800">
                <th scope="row" class="whitespace-nowrap px-6 py-1.5 text-left font-normal text-dark-700 dark:text-dark-200">{{ metric.name }}</th>
                <td v-for="site in metricSites" :key="site.site" class="px-3 py-1.5 text-center">
                  <a
                    v-if="hrefOf(metric, site.site)"
                    :href="hrefOf(metric, site.site)"
                    target="_blank"
                    rel="noopener noreferrer"
                    :aria-label="`${metric.name} on ${site.label}`"
                    :title="`${metric.name} on ${site.label}`"
                    class="inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors hover:bg-emerald-100 dark:hover:bg-emerald-950"
                  ><span class="h-2.5 w-2.5 rounded-full bg-emerald-600 dark:bg-emerald-400" /></a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Model Categories Overview -->
      <div class="mb-12">
        <h2 class="text-2xl font-bold text-dark-900 dark:text-white mb-6">Model Categories</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="category in modelCategories"
            :key="category.name"
            class="p-6 rounded-2xl border border-dark-200 dark:border-dark-800 bg-white dark:bg-dark-900"
          >
            <div class="flex items-center justify-between mb-4">
              <h3 class="font-semibold text-dark-900 dark:text-white">{{ category.name }}</h3>
              <span class="text-sm text-dark-500 dark:text-dark-400">{{ category.count }} {{ category.count === 1 ? 'model' : 'models' }}</span>
            </div>
            <p class="text-sm text-dark-600 dark:text-dark-400 mb-4">{{ category.description }}</p>
            <div class="flex flex-wrap gap-2">
              <a
                v-for="model in category.models"
                :key="model.slug"
                :href="model.href"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex px-2 py-1 text-xs font-medium rounded-md bg-dark-100 dark:bg-dark-800 text-dark-700 dark:text-dark-300 transition-colors hover:bg-emerald-100 hover:text-emerald-800 dark:hover:bg-emerald-950 dark:hover:text-emerald-300"
              >
                {{ model.name }}
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- Data Sources -->
      <div class="mb-12">
        <h2 class="text-2xl font-bold text-dark-900 dark:text-white mb-6">Benchmark Repositories</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="p-6 rounded-2xl border border-dark-200 dark:border-dark-800 bg-white dark:bg-dark-900">
            <h3 class="font-semibold text-dark-900 dark:text-white mb-2">LAIOR</h3>
            <p class="text-sm text-dark-600 dark:text-dark-400 mb-4">
              Benchmark dataset repository with 24 evaluation metrics across 66 datasets (48 scRNA-seq, 18 scATAC-seq) and 23 models.
            </p>
            <a
              href="https://peterponyu.github.io/liora-ui/"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-700"
            >
              View LAIOR Dashboard
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" x2="21" y1="14" y2="3" />
              </svg>
            </a>
          </div>
          <div class="p-6 rounded-2xl border border-dark-200 dark:border-dark-800 bg-white dark:bg-dark-900">
            <h3 class="font-semibold text-dark-900 dark:text-white mb-2">iAODE</h3>
            <p class="text-sm text-dark-600 dark:text-dark-400 mb-4">
              Benchmark dataset repository with 617 datasets from 113 studies (434 scATAC-seq, 183 scRNA-seq).
            </p>
            <a
              href="https://peterponyu.github.io/iAODE/"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 text-sm font-medium text-primary-700 dark:text-primary-400 hover:text-primary-700"
            >
              View iAODE Browser
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" x2="21" y1="14" y2="3" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      <RelatedDestinations
        title="Related Destinations"
        intro="Move from metric documentation into the public benchmark and dataset destinations that supply the surrounding context."
        :destinations="routeDestinations"
      />

      <!-- CTA -->
      <div class="mt-10 flex flex-wrap justify-center gap-4">
        <a
          href="https://peterponyu.github.io/liora-ui/"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-emerald-700 text-white font-medium transition-colors hover:bg-emerald-800"
        >
          LAIOR Dashboard
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" x2="21" y1="14" y2="3" />
          </svg>
        </a>
        <a
          href="https://peterponyu.github.io/iAODE/"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-2 px-8 py-4 rounded-xl border border-dark-300 text-dark-800 font-medium transition-colors hover:bg-dark-100 dark:border-dark-700 dark:text-dark-100 dark:hover:bg-dark-800"
        >
          iAODE Browser
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" x2="21" y1="14" y2="3" />
          </svg>
        </a>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { getRouteDestinations } from '~/utils/publicGraph'
import { metricFamilies, models, totals, type MetricRow } from '~/utils/publicIndex'

// Page metadata
useSeoMeta({
  title: 'Evaluation Metrics',
  description: 'Evaluation metrics for benchmarking single-cell analysis models'
})

const routeDestinations = getRouteDestinations('benchmarks')
const siteOrder = ['iaode', 'laior', 'mccvae', 'cards', 'atlas', 'gahib']

const metricSites = [...new Map(metricFamilies.flatMap((family) => family.metrics.flatMap((metric) => metric.links))
  .map((link) => [link.site, { site: link.site, label: link.label }])).values()]
  .sort((x, y) => siteOrder.indexOf(x.site) - siteOrder.indexOf(y.site))

const stats = [
  { value: totals.metrics, label: 'Metrics' },
  { value: metricSites.length, label: 'Sites that use them' },
  { value: models.length, label: 'LAIOR models' },
  { value: 66, label: 'LAIOR datasets' }
]

const hrefOf = (metric: MetricRow, site: string) => metric.links.find((link) => link.site === site)?.href

const modelCategories = [
  { id: 'predictive', name: 'Predictive Models', description: 'Encoders trained without reconstruction' },
  { id: 'generative', name: 'Generative Models', description: 'Encoders and decoders that reconstruct expression' },
  { id: 'atac-specific', name: 'scATAC-Specific', description: 'Models of chromatin accessibility' },
  { id: 'trajectory', name: 'Trajectory', description: 'Models that order cells along development' },
  { id: 'gaussian-geometric', name: 'Geometric', description: 'Gaussian mixtures in flat and hyperbolic space' },
  { id: 'disentanglement', name: 'Disentanglement', description: 'Regularized VAEs with separate factors' }
].map((category) => {
  const own = models.filter((model) => model.category === category.id)
  return { ...category, count: own.length, models: own }
})
</script>
