<template>
  <header class="f-head">
    <div class="f-wrap">
      <NuxtLink class="f-brand" to="/"><img src="/favicon.svg" alt="" width="30" height="30">SCPortal</NuxtLink>
      <nav ref="nav" class="f-nav" aria-label="Site">
        <NuxtLink v-for="page in pages" :key="page.to" :to="page.to" :data-kind="page.kind">{{ page.label }}</NuxtLink>
      </nav>
      <button class="f-theme" type="button" data-theme-toggle aria-label="Light or dark">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" /></svg>
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
const pages = [
  { to: '/datasets/', label: 'Data sets', kind: 'data' },
  { to: '/explorer/', label: 'Simulated', kind: 'simulated' },
  { to: '/benchmarks/', label: 'Metrics', kind: 'metrics' },
  { to: '/models/', label: 'Methods', kind: 'methods' },
  { to: '/autoselect/', label: 'Choose a method', kind: 'choice' },
  { to: '/about/', label: 'About' }
]

// on a phone the row of links scrolls sideways: bring the present page into sight
const nav = ref<HTMLElement>()
const route = useRoute()
async function showCurrent() {
  await nextTick()
  const row = nav.value, link = row?.querySelector('[aria-current]')
  if (!row || !link) return
  const a = row.getBoundingClientRect(), b = link.getBoundingClientRect()
  row.scrollLeft += b.left + b.width / 2 - a.left - a.width / 2
}
onMounted(showCurrent)
watch(() => route.path, showCurrent)
</script>
