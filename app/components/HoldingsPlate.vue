<template>
  <div>
    <div class="pl" :class="{ 'is-asked': lit }" @pointerleave="at = null">
      <div v-for="block in blocks" :key="block.kind" class="pl-block" :class="[`is-${block.kind}`, { 'is-empty': lit && !block.hits }]" :data-kind="block.kind">
        <NuxtLink class="pl-name" :to="block.to"><b class="f-num">{{ lit ? block.hits : block.marks.length }}</b> {{ (lit ? block.hits : block.marks.length) === 1 ? block.one : block.many }}</NuxtLink>
        <div
          class="pl-marks" role="listbox" tabindex="0" :aria-label="`${block.marks.length} ${block.many}, one mark each. Arrow keys move, Enter searches for the mark.`"
          :aria-activedescendant="at?.block === block.kind ? `m-${block.kind}-${at.index}` : undefined"
          @keydown="onKey($event, block)" @focus="onFocus(block)" @blur="at = null" @click="onClick" @pointerover="onOver"
        >
          <i
            v-for="mark in block.marks" :id="`m-${block.kind}-${mark.index}`" :key="mark.index" role="option" :data-mark="`${block.kind}-${mark.index}`"
            :aria-label="at?.block === block.kind && at.index === mark.index ? `${mark.entry.name}, ${mark.facts}` : undefined"
            :aria-selected="at?.block === block.kind && at.index === mark.index"
            :class="{ a: mark.entry.atac, o: mark.open, off: lit && !lit.has(mark.entry.id), on: at?.block === block.kind && at.index === mark.index || pointed === mark.entry.id }"
            :style="{ '--o': mark.shade }"
          />
        </div>
      </div>
    </div>
    <p class="f-cap pl-cap">
      <template v-if="current"><b>{{ current.entry.name }}</b> {{ current.facts }}. {{ current.entry.text }}</template>
      <template v-else-if="lit">The marks in full color fit the search. Round marks are RNA studies, square ones ATAC.</template>
      <template v-else>One mark for each record; pick one to read about it. Round marks are RNA studies, square ones ATAC. The stronger the color, the more sites show it; the 13 methods of the papers have the full color. Open marks are packages without an article.</template>
    </p>
  </div>
</template>

<script setup lang="ts">
import { entries, shapes, type Entry, type Kind } from '~/utils/catalog'

const props = defineProps<{ lit: Set<string> | null, pointed: string | null, query: string }>()
const emit = defineEmits<{ pick: [entry: Entry] }>()

type Mark = { entry: Entry, index: number, shade: number, facts: string, open?: boolean }
type Block = { kind: Kind, one: string, many: string, to: string, marks: Mark[], hits: number }

const of = (kind: Kind) => entries.filter((entry) => entry.kind === kind)
const single = (list: Entry[]): Mark[] => list.map((entry, index) => ({ entry, index, shade: entry.shade, facts: entry.facts, open: entry.open }))
const papers = of('methods').filter((entry) => entry.links.some((link) => link.label === 'Paper'))
const runs = new Map(of('simulated').map((entry) => [entry.id, entry]))
const plates = [
  { kind: 'data', one: 'study', many: 'studies', to: '/datasets/', marks: single(of('data')) },
  { kind: 'simulated', one: 'simulated run', many: 'simulated runs', to: '/explorer/', marks: shapes.flatMap((shape) => shape.continuity.map((level) => ({ shape, level }))).map(({ shape, level }, index) => ({ entry: runs.get(shape.id)!, index, shade: 0.6, facts: `A run with continuity ${level}` })) },
  { kind: 'metrics', one: 'metric', many: 'metrics', to: '/benchmarks/', marks: single(of('metrics')) },
  { kind: 'methods', one: 'method', many: 'methods', to: '/models/', marks: single(of('methods')) },
  { kind: 'code', one: 'package', many: 'packages', to: '/models/#packages', marks: single([...papers, ...of('code')]) }
] satisfies Omit<Block, 'hits'>[]

const blocks = computed<Block[]>(() => plates.map((block) => ({
  ...block,
  to: props.lit && block.kind !== 'code' && block.kind !== 'simulated' ? `${block.to}?q=${encodeURIComponent(props.query.trim())}` : block.to,
  hits: props.lit ? block.marks.filter((mark) => props.lit!.has(mark.entry.id)).length : 0
})))

// the mark under the pointer or the keyboard
const at = ref<{ block: Kind, index: number } | null>(null)
const current = computed(() => at.value && plates.find((block) => block.kind === at.value!.block)!.marks[at.value.index])

function whichOf(mark: HTMLElement) {
  const [block, index] = mark.dataset.mark!.split('-') as [Kind, string]
  return { block, index: Number(index) }
}
const markOf = (event: Event) => (event.target as HTMLElement).closest<HTMLElement>('[data-mark]')
function onOver(event: PointerEvent) {
  const mark = event.pointerType === 'mouse' ? markOf(event) : null
  if (mark) at.value = whichOf(mark)
}
function onClick(event: Event) {
  const mark = markOf(event)
  if (!mark) return
  const { block, index } = whichOf(mark)
  emit('pick', plates.find((entry) => entry.kind === block)!.marks[index]!.entry)
}
function onFocus(block: Block) {
  if (at.value?.block !== block.kind && document.activeElement?.matches(':focus-visible')) at.value = { block: block.kind, index: 0 }
}
function onKey(event: KeyboardEvent, block: Block) {
  const index = at.value?.block === block.kind ? at.value.index : 0
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    emit('pick', block.marks[index]!.entry)
    return
  }
  const row = getComputedStyle(event.currentTarget as HTMLElement).gridTemplateColumns.split(' ').length
  const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: row, ArrowUp: -row, Home: -1e9, End: 1e9 }[event.key]
  if (step === undefined) return
  event.preventDefault()
  at.value = { block: block.kind, index: Math.max(0, Math.min(block.marks.length - 1, index + step)) }
}
</script>
