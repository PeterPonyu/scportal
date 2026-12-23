<template>
  <span><template v-for="(part, position) in cut(text, query ?? '')" :key="position"><mark v-if="part.hit">{{ part.text }}</mark><template v-for="(piece, at) in part.text.split(whole)" v-else :key="at"><span v-if="at % 2" class="s-whole">{{ piece }}</span><template v-else>{{ piece }}</template></template></template></span>
</template>

<script setup lang="ts">
import { cut } from '~/utils/catalog'

// marks the words of a search; the names below stay in one line
defineProps<{ text: string, query?: string }>()
const whole = /(t-SNE|k-NN|\w*(?:RNA|ATAC)-seq)/i
</script>
