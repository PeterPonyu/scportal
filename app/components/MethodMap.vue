<template>
  <div class="mm" @pointerleave="at = null">
    <div v-for="(column, position) in columns" :key="position" class="mm-column">
      <div v-for="group in column" :key="group.name" class="mm-group" :class="{ 'is-own': group.own }">
        <button type="button" class="mm-name" :aria-pressed="picked === group.name" @click="$emit('group', group.name)">{{ group.name }} <b class="f-num">{{ count(group) }}</b></button>
        <ul>
          <li v-for="method in group.methods" :key="method.id">
            <a :href="`#${slug(method.id)}`" :class="{ off: !fits.has(method.id) }" @click="$emit('open', method.id)" @pointerenter="at = method" @focus="at = method" @blur="at = null"><i class="f-well" aria-hidden="true" />{{ method.id }}</a>
          </li>
        </ul>
        <span class="mm-marks" aria-hidden="true"><i v-for="method in group.methods" :key="method.id" class="f-well" :class="{ off: !fits.has(method.id) }" /></span>
      </div>
    </div>
  </div>
  <p class="f-cap mm-cap">
    <template v-if="at"><b>{{ at.id }}</b> {{ at.title && `${at.title}.` }} {{ at.note }}<template v-if="places(at)"> On {{ places(at) }}.</template></template>
    <template v-else-if="site">The methods in full color are on this site. The kinds of methods are buttons too; they shorten the lists below.</template>
    <template v-else>Pick a site to see which methods it compares, or a kind of method to shorten the lists below.<span class="s-names"> A name leads to its row.</span></template>
  </p>
</template>

<script setup lang="ts">
import { methodGroups, ownGroup, ownMethods, slug } from '~/utils/catalog'

const props = defineProps<{ fits: Set<string>, picked: string, site: string }>()
defineEmits<{ group: [name: string], open: [id: string] }>()

type Item = { id: string, title: string, note: string, links: { label: string, site?: string }[] }
type Group = { name: string, own?: boolean, methods: Item[] }

const own: Group = { name: ownGroup, own: true, methods: ownMethods.map((method) => ({ id: method.id, title: method.title, note: `${method.journal}, ${method.year}.`, links: method.links.filter((link) => link.label !== 'Site') })) }
const named = (...names: string[]): Group[] => names.map((name) => methodGroups.find((group) => group.name === name)!)
const columns: Group[][] = [[own], named('Classical', 'For ATAC'), named('Regularized VAE', 'Geometric VAE', 'Cell graph'), named('Deep model'), named('Graph encoder')]

const count = (group: Group) => group.methods.filter((method) => props.fits.has(method.id)).length
const places = (method: Item) => method.links.map((link) => link.label).join(', ')
const at = ref<Item | null>(null)
</script>
