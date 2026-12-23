<template>
  <ul class="flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
    <li v-for="link in links" :key="link.href">
      <a
        :href="link.href"
        target="_blank"
        rel="noopener noreferrer"
        class="font-medium text-primary-700 underline decoration-primary-300 underline-offset-4 transition-colors hover:decoration-primary-700 dark:text-primary-400 dark:decoration-primary-800 dark:hover:decoration-primary-400"
      >{{ link.label }}</a>
    </li>
  </ul>
</template>

<script setup lang="ts">
defineProps<{ links: { label: string, href: string }[] }>()
</script>
