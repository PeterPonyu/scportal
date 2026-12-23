<template>
  <li class="s-row" :data-kind="entry.kind" @pointerenter="$emit('point', entry.id)" @pointerleave="$emit('point', null)">
    <i class="f-well" :class="{ 'is-square': entry.atac, 'is-open': entry.open }" :data-kind="entry.atac ? 'simulated' : undefined" aria-hidden="true" />
    <h3><MarkedText :text="entry.name" :query="query" /></h3>
    <div>
      <p><MarkedText :text="entry.text" :query="query" /></p>
      <p class="s-facts"><MarkedText :text="entry.facts" :query="query" /></p>
    </div>
    <p class="s-links">
      <template v-for="link in entry.links" :key="link.href + link.label">
        <NuxtLink v-if="link.href.startsWith('/')" class="f-link" :to="link.href" :aria-label="`${link.label}, ${entry.name}`">{{ link.label }}</NuxtLink>
        <a v-else class="f-link" :href="link.href" :data-kind="link.kind" :aria-label="`${link.label}, ${entry.name}`">{{ link.label }}</a>
      </template>
    </p>
  </li>
</template>

<script setup lang="ts">
import type { Entry } from '~/utils/catalog'

defineProps<{ entry: Entry, query: string }>()
defineEmits<{ point: [id: string | null] }>()
</script>
