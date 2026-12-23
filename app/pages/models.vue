<template>
  <div class="min-h-screen">
    <!-- Header -->
    <div class="relative overflow-hidden border-b border-dark-800 bg-dark-900 py-12 sm:py-16">
      <div class="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-purple-500/70 to-transparent" />
      <div class="pointer-events-none absolute -left-24 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-purple-600/10 blur-3xl" />
      <div class="container relative mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center gap-2 text-dark-300 text-sm mb-4">
          <NuxtLink to="/" class="hover:text-white transition-colors">Home</NuxtLink>
          <span class="text-dark-400">/</span>
          <span class="text-white">Models</span>
        </div>
        <h1 class="text-4xl md:text-5xl font-bold text-white mb-4">
          Model Catalog
        </h1>
        <p class="text-dark-300 max-w-2xl text-lg">
          Review 23 single-cell analysis models across 6 categories, then open the benchmark details you need.
        </p>
      </div>
    </div>

    <!-- Content -->
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <!-- Filter Tabs -->
      <div class="flex flex-wrap gap-2 mb-8">
        <button
          v-for="category in categories"
          :key="category.id"
          type="button"
          @click="activeCategory = category.id"
          class="px-4 py-2 rounded-lg text-sm font-medium transition-all"
          :class="activeCategory === category.id
            ? 'bg-purple-600 text-white'
            : 'bg-dark-100 dark:bg-dark-800 text-dark-600 dark:text-dark-300 hover:bg-dark-200 dark:hover:bg-dark-700'"
        >
          {{ category.name }}
        </button>
      </div>

      <!-- Model Cards Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        <article
          v-for="model in filteredModels"
          :key="model.slug"
          class="flex flex-col rounded-2xl border border-dark-200 dark:border-dark-800 bg-white dark:bg-dark-900 p-6"
        >
          <div class="flex items-start justify-between gap-3 mb-3">
            <h3 class="text-lg font-semibold text-dark-900 dark:text-white">{{ model.name }}</h3>
            <span class="inline-flex shrink-0 px-2 py-1 text-xs font-medium rounded-md bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300">
              {{ categoryName(model.category) }}
            </span>
          </div>
          <p class="text-sm font-medium text-dark-700 dark:text-dark-300 mb-1">{{ model.title }}</p>
          <p class="text-sm text-dark-600 dark:text-dark-400 mb-4 flex-1">
            {{ model.description }}
          </p>
          <SiteLinks :links="[{ label: 'LAIOR Benchmarks', href: model.href }, ...model.links]" />
        </article>
      </div>

      <RelatedDestinations
        title="Related Destinations"
        intro="Visit related pages for benchmark details and dataset context."
        :destinations="routeDestinations"
      />

      <!-- CTA -->
      <div class="mt-10 flex flex-wrap justify-center gap-4">
        <a
          href="https://peterponyu.github.io/liora-ui/models/"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-purple-700 text-white font-medium transition-colors hover:bg-purple-800"
        >
          LAIOR Model Documentation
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
          iAODE Dataset Browser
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
import { models } from '~/utils/publicIndex'

// Page metadata
useSeoMeta({
  title: 'Model Catalog',
  description: 'Documentation of 23 single-cell analysis models from the LAIOR benchmark with evaluation metrics'
})

const routeDestinations = getRouteDestinations('models')

const activeCategory = ref('all')

const categories = [
  { id: 'all', name: 'All Models' },
  { id: 'predictive', name: 'Predictive' },
  { id: 'generative', name: 'Generative' },
  { id: 'atac-specific', name: 'scATAC' },
  { id: 'trajectory', name: 'Trajectory' },
  { id: 'gaussian-geometric', name: 'Geometric' },
  { id: 'disentanglement', name: 'Disentanglement' }
]

const categoryName = (id: string) => categories.find((category) => category.id === id)?.name ?? id

const filteredModels = computed(() => activeCategory.value === 'all'
  ? models
  : models.filter((model) => model.category === activeCategory.value))
</script>
