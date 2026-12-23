<template>
  <section class="space-y-4 px-3 pb-3" aria-label="Published methods">
    <p class="max-w-3xl text-sm leading-6 text-dark-600 dark:text-dark-400">
      Methods for single-cell analysis with their articles and code. This list is separate from the ranking above,
      which uses synthetic data.
    </p>
    <ul class="grid gap-3 md:grid-cols-2">
      <li
        v-for="row in rows"
        :key="row.method.id"
        class="rounded-2xl border border-dark-200 bg-white/80 p-4 dark:border-dark-800 dark:bg-dark-900/70"
      >
        <p class="font-mono text-base font-semibold text-dark-900 dark:text-white">{{ row.method.id }}</p>
        <p class="mt-1 text-xs text-dark-600 dark:text-dark-400">{{ row.method.topic }}</p>
        <nav class="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs" :aria-label="`${row.method.id} links`">
          <a
            :href="row.method.paper_url"
            target="_blank"
            rel="noopener noreferrer"
            class="text-primary-700 underline decoration-primary-400 underline-offset-4 dark:text-primary-300"
          >Paper</a>
          <a
            :href="row.method.source_repo"
            target="_blank"
            rel="noopener noreferrer"
            class="text-primary-700 underline decoration-primary-400 underline-offset-4 dark:text-primary-300"
          >Code</a>
          <a
            v-for="site in row.sites"
            :key="site.id"
            :href="site.canonical_url"
            target="_blank"
            rel="noopener noreferrer"
            class="text-primary-700 underline decoration-primary-400 underline-offset-4 dark:text-primary-300"
          >{{ site.name }}</a>
        </nav>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { publishedMethods, resolveMethodSites } from '../../utils/publishedMethods'

const rows = publishedMethods.map((method) => ({
  method,
  sites: resolveMethodSites(method),
}))
</script>
