<template>
  <a v-if="link" class="s-dot" :href="link.href" :title="`${name}, ${link.label}`"><i class="f-well" :class="{ 'is-square': square }" aria-hidden="true" /><span>{{ link.label }}</span></a>
</template>

<script setup lang="ts">
import type { Link } from '~/utils/catalog'

// a filled well in the column of a site: the page of this record there
defineProps<{ link?: Link, name: string, square?: boolean }>()
</script>
