<template>
  <div class="f-wrap" data-public-chain>
    <div class="f-head-block s-head">
      <h1>Find a study, a metric or a method</h1>
      <p class="f-lead">One search over the public records behind these single-cell sites. Each result links to every page that shows it, and to GEO, the paper, the code.</p>
    </div>

    <div ref="stage" class="f-stage s-find" :class="{ 'is-asked': found.length }" role="search">
      <div class="f-search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
        <input id="q" ref="field" v-model="address.q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="Tissue, GEO number, method …" aria-label="Search studies, simulated runs, metrics, methods and packages" @focus="onField" @keydown.esc="address.q = ''" @keydown.enter="($event.target as HTMLInputElement).blur()">
        <button v-if="address.q" class="s-clear" type="button" aria-label="Clear the search" @click="clear"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button>
      </div>
      <p class="s-say">
        <template v-if="asked && !found.length">Nothing fits <b>{{ address.q.trim() }}</b>. Try a tissue, a GEO number, or the name of a metric or method, such as</template>
        <template v-else>Try</template>
        <button v-for="example in examples" :key="example.text" type="button" class="f-link" :data-kind="example.kind" @click="address.q = example.text">{{ example.text }}</button>
      </p>
      <p class="s-hidden" role="status">{{ asked ? summary : '' }}</p>
      <HoldingsPlate :lit="lit" :pointed="pointed" :query="address.q" @pick="pick" />
    </div>

    <template v-if="asked">
      <section v-for="group in found" :key="group.kind" class="s-group" :data-kind="group.kind" :aria-labelledby="`g-${group.kind}`">
        <div class="s-group-head">
          <h2 :id="`g-${group.kind}`"><span class="f-num">{{ amount(group) }}</span> {{ noun(group) }}</h2>
          <NuxtLink v-if="tables[group.kind]" class="f-link" :to="`${tables[group.kind]!.to}?q=${encodeURIComponent(address.q.trim())}`">{{ tables[group.kind]!.label }}</NuxtLink>
        </div>
        <ul class="s-rows">
          <EntryRow v-for="entry in group.entries.slice(0, open.has(group.kind) ? undefined : first)" :key="entry.id" :entry="entry" :query="address.q" @point="pointed = $event" />
        </ul>
        <button v-if="group.entries.length > first && !open.has(group.kind)" type="button" class="f-btn is-quiet" @click="open.add(group.kind)">Show {{ group.entries.length - first }} more</button>
      </section>
    </template>

    <section v-else class="s-steps" aria-labelledby="steps">
      <h2 id="steps">From the data to the code</h2>
      <ol>
        <li v-for="step in list" :key="step.id" :data-kind="step.id">
          <h3><NuxtLink :to="step.to">{{ step.name }}</NuxtLink></h3>
          <p>{{ step.text }}</p>
          <p class="s-links"><a v-for="link in step.links" :key="link.href" class="f-link" :href="link.href">{{ link.label }}</a></p>
        </li>
      </ol>
    </section>
  </div>
</template>

<script setup lang="ts">
import { search, steps, studies, type Entry, type Found, type Kind } from '~/utils/catalog'

usePage('SCPortal: find single-cell studies, metrics and methods', 'One search over 214 public RNA and ATAC studies, 320 simulated runs, 26 metrics, 67 methods and their packages, with every page that shows them.')

const first = 10
const examples: { text: string, kind: Kind }[] = [
  { text: 'liver', kind: 'data' }, { text: 'GSE1155', kind: 'data' }, { text: 'ATAC', kind: 'data' },
  { text: 'branching', kind: 'simulated' }, { text: 'silhouette', kind: 'metrics' }, { text: 'ODE', kind: 'methods' }
]
const tables: Partial<Record<Kind, { to: string, label: string }>> = {
  data: { to: '/datasets/', label: 'Filter and sort in the table' },
  metrics: { to: '/benchmarks/', label: 'See them among all metrics' },
  methods: { to: '/models/', label: 'See them among all methods' }
}

const address = useAddress({ q: '' })
const stage = ref<HTMLElement>()
const field = ref<HTMLInputElement>()
const pointed = ref<string | null>(null)
const open = reactive(new Set<Kind>())

const found = computed(() => search(address.q))
const asked = computed(() => /[\p{L}\p{N}]/u.test(address.q))
const lit = computed(() => asked.value ? new Set(found.value.flatMap((group) => group.entries.map((entry) => entry.id))) : null)
watch(() => address.q, () => { open.clear(); pointed.value = null })

const amount = (group: Found) => group.kind === 'simulated' ? group.entries.reduce((sum, entry) => sum + entry.marks, 0) : group.entries.length
const nouns: Record<Kind, [string, string]> = {
  data: ['study', 'studies'], simulated: ['simulated run', 'simulated runs'], metrics: ['metric', 'metrics'], methods: ['method', 'methods'], code: ['further package', 'further packages']
}
const noun = (group: Found) => nouns[group.kind][amount(group) === 1 ? 0 : 1]
const summary = computed(() => found.value.map((group) => `${amount(group)} ${noun(group)}`).join(', ') || 'Nothing found')

// on a phone the field goes to the top of the screen, so that results fit between it and the keyboard
function onField() {
  if (!matchMedia('(max-width:560px)').matches) return
  const behavior = matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'
  setTimeout(() => stage.value?.scrollIntoView({ block: 'start', behavior }), 150)
}
function clear() {
  address.q = ''
  field.value?.focus()
}
function pick(entry: Entry) {
  address.q = entry.kind === 'simulated' ? entry.id.split('-')[0]! : entry.name
}

const onSite = (site?: string) => studies.filter((study) => study.links.some((link) => link.site === site)).length
const words: Record<string, { to: string, text: string }> = {
  data: { to: '/datasets/', text: 'Public RNA and ATAC studies from GEO, by tissue and organism, with the number that each site uses.' },
  simulated: { to: '/explorer/', text: 'Cells whose continuity is known because it was set. They show how each latent-space metric reacts.' },
  metrics: { to: '/benchmarks/', text: 'What each score measures, which direction is better, and where it is defined.' },
  methods: { to: '/models/', text: 'The 13 methods of the papers, and the methods, graph encoders and cell graphs they are compared with.' },
  choice: { to: '/autoselect/', text: 'A demonstration with made-up scores: say what counts for you and watch the order change.' },
  code: { to: '/models/', text: 'The results are in the papers. Each of the 13 methods is a package; three of the four further packages have a preprint.' }
}
const list = steps.map((step) => ({
  ...step, ...words[step.id]!,
  links: step.links.map((link) => {
    const count = step.id === 'data' ? onSite(link.site) : 0
    return { ...link, label: count ? `${link.label} ${count}` : link.label }
  })
}))
</script>
