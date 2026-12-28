<template>
  <button type="button" class="s-sort" @click="$emit('sort')"><slot /><svg viewBox="0 0 10 14" aria-hidden="true"><path d="M5 0 9.5 5.5h-9z" :opacity="state === 'descending' ? 0.25 : 1" /><path d="M5 14 .5 8.5h9z" :opacity="state === 'ascending' ? 0.25 : 1" /></svg></button>
</template>

<script setup lang="ts">
defineProps<{ state: 'ascending' | 'descending' | 'none' }>()
defineEmits<{ sort: [] }>()
</script>
