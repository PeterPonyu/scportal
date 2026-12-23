<template>
  <span class="s-better"><svg v-if="turn !== undefined" viewBox="0 0 16 16" aria-hidden="true" :style="{ transform: `rotate(${turn}deg)` }"><path d="M8 14V3M3.5 7.5 8 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="2.4" /></svg><span>{{ word }}<span v-if="turn !== undefined" class="s-word">&nbsp;is better</span></span></span>
</template>

<script setup lang="ts">
import type { Better } from '~/utils/catalog'

const props = defineProps<{ better: Better }>()
const turn = computed(() => ({ higher: 0, lower: 180, depends: undefined, differs: undefined, none: undefined }[props.better]))
const word = computed(() => ({ higher: 'higher', lower: 'lower', depends: 'depends', differs: 'differs', none: 'no direction' }[props.better]))
</script>
