<template>
  <section class="py-12 sm:py-16 bg-white dark:bg-dark-950" data-public-chain>
    <div class="container mx-auto px-4 sm:px-6 lg:px-8">
      <div class="rounded-3xl border border-dark-200 bg-gradient-to-br from-white via-primary-50/40 to-accent-50/40 p-6 shadow-sm dark:border-dark-800 dark:from-dark-900 dark:via-primary-950/20 dark:to-accent-950/20 md:p-8">
        <p class="text-xs font-semibold uppercase tracking-[0.22em] text-primary-700 dark:text-primary-300">
          How the sites connect
        </p>
        <h2 class="mt-3 text-3xl font-semibold tracking-tight text-dark-900 dark:text-white">
          From the data to the code in six steps
        </h2>
        <p class="mt-3 max-w-3xl text-sm leading-6 text-dark-600 dark:text-dark-400">
          {{ chainText }}
          <a
            :href="resourcesUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="font-medium text-primary-700 underline decoration-primary-300 underline-offset-4 hover:decoration-primary-700 dark:text-primary-400 dark:decoration-primary-800 dark:hover:decoration-primary-400"
          >Search the whole index</a>
        </p>

        <ol class="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <li
            v-for="(step, position) in steps"
            :key="step.id"
            class="rounded-2xl border border-dark-200 bg-white p-5 dark:border-dark-800 dark:bg-dark-900"
          >
            <div class="flex items-center gap-3">
              <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-700 dark:bg-primary-950 dark:text-primary-300">{{ position + 1 }}</span>
              <h3 class="text-lg font-semibold text-dark-900 dark:text-white">{{ step.name }}</h3>
              <span v-if="counts[step.id]" class="ml-auto text-lg font-semibold text-dark-500 dark:text-dark-400">{{ counts[step.id] }}</span>
            </div>
            <p class="mb-4 mt-3 text-sm leading-6 text-dark-600 dark:text-dark-400">{{ step.about }}.</p>
            <SiteLinks :links="step.links" />
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { resourcesUrl } from '~/utils/publicGraph'
import { chainText, steps, totals } from '~/utils/publicIndex'

const counts: Record<string, number> = {
  data: totals.studies,
  simulated: totals.simulated,
  metrics: totals.metrics,
  methods: totals.methods,
}
</script>
