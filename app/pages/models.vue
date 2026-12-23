<template>
  <div class="f-wrap" data-kind="methods">
    <div class="f-head-block s-head">
      <h1>{{ ownMethods.length }} methods, and {{ baselines.length }} to compare them with</h1>
      <p class="f-lead">Each of the {{ ownMethods.length }} has an article, a package and its code. The benchmark sites compare them with other methods, graph encoders and cell graphs.</p>
    </div>

    <div class="f-stage">
      <div class="f-filter s-first">
        <div class="f-search">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
          <input v-model="address.q" type="search" autocomplete="off" spellcheck="false" placeholder="Name or idea, such as graph" aria-label="Search the methods">
        </div>
        <div class="f-seg" role="group" aria-label="Compared on">
          <button v-for="one in places" :key="one.id" type="button" :aria-pressed="address.site === one.id" @click="address.site = one.id">{{ one.name }}</button>
        </div>
      </div>
      <MethodMap :fits="fits" :picked="address.group" :site="address.site" @group="address.group = address.group === $event ? '' : $event" @open="open" />
    </div>

    <p class="s-count s-sum" role="status"><span><b class="f-num">{{ methods }}</b> {{ methods === 1 ? 'method' : 'methods' }}<template v-if="further.length">, <b class="f-num">{{ further.length }}</b> {{ further.length === 1 ? 'package' : 'packages' }} without an article</template></span> <button v-if="address.q || address.group || address.site" type="button" class="f-link" @click="address.q = address.group = address.site = ''">Show all</button></p>

    <section v-if="own.length" aria-labelledby="own">
      <h2 id="own">Methods with an article</h2>
      <div class="f-tablebox">
        <table class="f-table is-stack s-own">
          <thead><tr><th>Method</th><th>Article</th><th>Paper and code</th></tr></thead>
          <tbody v-for="topic in own" :key="topic.name">
            <tr class="is-group"><th colspan="3" scope="rowgroup">{{ topic.name }}</th></tr>
            <tr v-for="method in topic.methods" :id="slug(method.id)" :key="method.id">
              <td class="is-id"><i class="f-well" aria-hidden="true" /><MarkedText :text="method.id" :query="address.q" /></td>
              <td class="is-main"><MarkedText :text="method.title" :query="address.q" /><br><span class="s-facts">{{ method.journal }}, {{ method.year }}</span></td>
              <td><p class="s-links"><a v-for="link in [...method.records, ...method.links]" :key="link.href" class="f-link" :data-kind="link.kind" :href="link.href" :aria-label="`${link.label}, ${method.id}`">{{ link.label }}</a></p></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section v-if="further.length" class="s-block" data-kind="code" aria-labelledby="packages">
      <h2 id="packages">Packages without an article</h2>
      <div class="f-tablebox">
        <table class="f-table is-stack s-own">
          <thead class="s-hidden"><tr><th>Package</th><th>What it does</th><th>Site</th></tr></thead>
          <tbody>
            <tr v-for="entry in further" :key="entry.id">
              <td class="is-id"><i class="f-well is-open" aria-hidden="true" /><MarkedText :text="entry.name" :query="address.q" /></td>
              <td class="is-main"><MarkedText :text="entry.note" :query="address.q" /></td>
              <td><p class="s-links"><a v-for="link in entry.links" :key="link.href" class="f-link" :href="link.href" :aria-label="`${link.label}, ${entry.name}`">{{ link.label }}</a></p></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section v-if="groups.length" class="s-block" aria-labelledby="others">
      <h2 id="others">What they are compared with</h2>
      <div class="f-tablebox">
        <table class="f-table is-stack s-others">
          <thead>
            <tr>
              <th rowspan="2">Method</th><th rowspan="2">What it does</th>
              <th v-for="site in methodSites.filter((one) => one.id !== 'atlas')" :key="site.id" :colspan="site.id === 'cards' ? 2 : 1" :rowspan="site.id === 'cards' ? 1 : 2" class="is-site">{{ site.id === 'cards' ? 'scCCVGBen' : site.short }}</th>
            </tr>
            <tr><th class="is-site">cards</th><th class="is-site">atlas</th></tr>
          </thead>
          <tbody v-for="group in groups" :key="group.name">
            <tr class="is-group"><th :colspan="2 + methodSites.length" scope="rowgroup">{{ group.name }}</th></tr>
            <tr v-for="method in group.methods" :id="slug(method.id)" :key="method.id">
              <td class="is-id"><MarkedText :text="method.id" :query="address.q" /></td>
              <td class="is-main"><MarkedText :text="method.title ? `${method.title}. ${method.note}` : method.note" :query="address.q" /></td>
              <td v-for="site in methodSites" :key="site.id" class="is-site"><SiteWell :link="method.links.find((link) => link.site === site.id)" :name="method.id" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="f-cap">A well in the column of a site leads to the method there.</p>
    </section>
    <p v-if="!methods && !further.length" class="s-none">Nothing fits. Try another word, or show all.</p>
  </div>
</template>

<script setup lang="ts">
import { baselines, furtherPackages, methodGroups, methodSites, ownGroup, ownMethods, search, sites, slug, topics, type Link } from '~/utils/catalog'

usePage('Methods: 13 with an article, and 54 to compare them with', 'The 13 single-cell methods with their papers, packages and code, and the 54 methods, graph encoders and cell graphs that the benchmark sites compare.')

const address = useAddress({ q: '', group: '', site: '' })
const places = [{ id: '', name: 'All sites' }, ...['laior', 'mccvae', 'cards', 'gahib'].map((id) => ({ id, name: id === 'cards' ? 'scCCVGBen' : sites[id]!.short }))]

const asked = computed(() => /[\p{L}\p{N}]/u.test(address.q)
  ? new Set(search(address.q).filter((group) => group.kind === 'methods' || group.kind === 'code').flatMap((group) => group.entries.map((entry) => entry.id)))
  : null)
const fit = (id: string, group: string, links: Link[]) => (!asked.value || asked.value.has(id))
  && (!address.group || address.group === group) && (!address.site || links.some((link) => link.site === address.site))

const own = computed(() => topics.map((topic) => ({ ...topic, methods: topic.methods.filter((method) => fit(method.id, ownGroup, method.links)) })).filter((topic) => topic.methods.length))
const further = computed(() => furtherPackages.filter((entry) => fit(entry.id, '', [])))
const groups = computed(() => methodGroups.map((group) => ({ ...group, methods: group.methods.filter((method) => fit(method.id, group.name, method.links)) })).filter((group) => group.methods.length))
const fits = computed(() => new Set([...own.value, ...groups.value].flatMap((group) => group.methods.map((method) => method.id))))
const methods = computed(() => fits.value.size)

// a name on the map leads to its row, also when the filters have hidden that row
async function open(id: string) {
  if (fits.value.has(id)) return
  address.q = address.group = address.site = ''
  await nextTick()
  document.getElementById(slug(id))?.scrollIntoView()
}
</script>
