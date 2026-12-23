<template>
  <div class="ru">
    <div class="ru-sheet" @pointerleave="look = null">
      <template v-for="(one, row) in shapes" :key="one.id">
        <p v-if="row === 0 || row === 7" class="ru-title"><b>{{ row ? 'Groups that grow together' : 'Paths' }}</b>, continuity from {{ one.continuity[0] }} on the left to {{ one.continuity.at(-1) }} on the right</p>
        <span class="ru-name" :class="{ 'is-on': row === shown.row }">{{ one.name }}</span>
        <div class="ru-line" @pointermove="onMove($event, row)" @click="onPick($event, row)">
          <canvas :ref="(canvas) => { sheet[row] = canvas as HTMLCanvasElement }" aria-hidden="true" />
          <i v-if="row === shown.row" :style="{ left: `${shown.level * 5}%` }" />
        </div>
      </template>
    </div>

    <div class="ru-one">
      <canvas ref="large" class="ru-large" role="img" :aria-label="`${shape.name}, continuity ${continuity}: ${cells} cells on the first two principal components. ${shapeText(shape)}`" />
      <div class="ru-set">
        <select v-model.number="picked.row" class="f-select" aria-label="Shape">
          <option v-for="(one, row) in shapes" :key="one.id" :value="row">{{ one.name }}</option>
        </select>
        <label for="level">Continuity</label>
        <input id="level" v-model.number="picked.level" class="f-slider" type="range" min="0" max="19" :aria-valuetext="continuity">
        <output for="level" class="f-num">{{ continuity }}</output>
      </div>
      <div class="ru-lines">
        <template v-for="{ key, metric } in simulatedMetrics" :key="key">
          <NuxtLink class="f-link" data-kind="metrics" :to="`/benchmarks/#${metric.id}`">{{ metric.name }}</NuxtLink>
          <div class="ru-plot" aria-hidden="true">
            <svg viewBox="0 0 19 1" preserveAspectRatio="none"><path :d="line(shape.metrics[key]!)" /></svg>
            <i :style="{ left: `${shown.level / 19 * 100}%`, top: `${(1 - shape.metrics[key]![shown.level]!) * 100}%` }" />
          </div>
          <b class="f-num">{{ shape.metrics[key]![shown.level]!.toFixed(2) }}</b>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { shapes, shapeText, simulatedMetrics, simulation } from '~/utils/catalog'

const cells = simulation.drawn, levels = 20
const picked = defineModel<{ row: number, level: number }>({ required: true })

// the run under the pointer, or else the one that was picked
const look = ref<{ row: number, level: number } | null>(null)
const shown = computed(() => look.value ?? picked.value)
const shape = computed(() => shapes[shown.value.row]!)
const continuity = computed(() => shape.value.continuity[shown.value.level]!.toFixed(3))
const line = (values: number[]) => values.map((value, position) => `${position ? 'L' : 'M'}${position} ${(1 - value).toFixed(4)}`).join('')

const levelAt = (event: MouseEvent) => {
  const box = (event.currentTarget as HTMLElement).getBoundingClientRect()
  return Math.max(0, Math.min(levels - 1, Math.floor((event.clientX - box.left) / box.width * levels)))
}
const onMove = (event: PointerEvent, row: number) => { if (event.pointerType === 'mouse') look.value = { row, level: levelAt(event) } }
const onPick = (event: MouseEvent, row: number) => {
  picked.value = { row, level: levelAt(event) }
  look.value = null
}

/* ---- drawing */
const sheet: (HTMLCanvasElement | null)[] = []
const large = ref<HTMLCanvasElement>()
let points: Uint8Array | undefined, drawn: Float32Array | undefined, frame = 0

// the place of a cell along the path, from green over blue to violet
function colors(): string[] {
  const style = getComputedStyle(document.documentElement)
  const stops = ['--sim', '--data', '--method'].map((name) => [1, 3, 5].map((at) => parseInt(style.getPropertyValue(name).trim().slice(at, at + 2), 16)))
  return Array.from({ length: cells }, (_, cell) => {
    const place = cell / (cells - 1) * 2, from = stops[Math.min(1, Math.floor(place))]!, to = stops[Math.min(1, Math.floor(place)) + 1]!, part = place - Math.min(1, Math.floor(place))
    return `rgb(${from.map((value, channel) => Math.round(value + (to[channel]! - value) * part)).join(' ')})`
  })
}
const size = (canvas: HTMLCanvasElement) => {
  const width = Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio)), height = Math.round(canvas.clientHeight * Math.min(2, devicePixelRatio))
  if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height })
  const pen = canvas.getContext('2d')!
  pen.clearRect(0, 0, width, height)
  return { pen, width, height }
}

function paintSheet() {
  if (!points) return
  const color = colors()
  sheet.forEach((canvas, row) => {
    if (!canvas?.clientWidth) return
    const { pen, width } = size(canvas), box = width / levels, inner = box * 0.84, dot = Math.max(1, box * 0.055)
    for (let level = 0; level < levels; level++) {
      const start = (row * levels + level) * cells * 2, left = level * box + box * 0.08
      for (let cell = 0; cell < cells; cell++) {
        pen.fillStyle = color[cell]!
        pen.fillRect(left + points![start + cell * 2]! / 255 * inner - dot / 2, box * 0.92 - points![start + cell * 2 + 1]! / 255 * inner - dot / 2, dot, dot)
      }
    }
  })
}

function paintLarge() {
  if (!large.value || !drawn) return
  const color = colors(), { pen, width } = size(large.value), inner = width * 0.86, dot = width * 0.0125
  pen.globalAlpha = 0.85
  for (let cell = 0; cell < cells; cell++) {
    pen.fillStyle = color[cell]!
    pen.beginPath()
    pen.arc(width * 0.07 + drawn[cell * 2]! / 255 * inner, width * 0.93 - drawn[cell * 2 + 1]! / 255 * inner, dot, 0, 7)
    pen.fill()
  }
}

// the cells walk to their places in the next run
function go() {
  if (!points) return
  const start = (shown.value.row * levels + shown.value.level) * cells * 2, target = points.subarray(start, start + cells * 2)
  cancelAnimationFrame(frame)
  if (!drawn || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    drawn = Float32Array.from(target)
    paintLarge()
    return
  }
  const step = () => {
    let far = 0
    for (let at = 0; at < target.length; at++) {
      const way = target[at]! - drawn![at]!
      drawn![at] = Math.abs(way) < 0.4 ? target[at]! : drawn![at]! + way * 0.24
      far = Math.max(far, Math.abs(way))
    }
    paintLarge()
    if (far >= 0.4) frame = requestAnimationFrame(step)
  }
  step()
}
const paint = () => { paintSheet(); paintLarge() }

onMounted(async () => {
  points = new Uint8Array(await (await fetch('/scportal/simulated-runs.bin')).arrayBuffer())
  paintSheet()
  go()
  const watcher = new ResizeObserver(paint)
  watcher.observe(large.value!)
  onBeforeUnmount(() => { watcher.disconnect(); cancelAnimationFrame(frame) })
})
useRepaint(paint)
watch(() => [shown.value.row, shown.value.level], go)
</script>
