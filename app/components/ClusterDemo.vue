<template>
  <div class="cd">
    <svg class="cd-cells" viewBox="-5.7 -5.5 11.4 9.6" role="img" :aria-label="`${size} simulated cells in three groups, ${apart} apart, ${wrong} percent with another label.`">
      <path v-for="(cell, at) in cells" :key="at" :d="shapes[cell.label]" :class="`c${cell.cluster}`" :transform="`translate(${cell.x.toFixed(3)} ${cell.y.toFixed(3)})`" />
    </svg>
    <div class="cd-side">
      <div class="cd-set">
        <label for="apart">Distance between the groups</label><output for="apart" class="f-num">{{ apart.toFixed(1) }}</output>
        <input id="apart" v-model.number="apart" class="f-slider" type="range" min="0" max="6" step="0.1">
        <label for="wrong">Cells with another label</label><output for="wrong" class="f-num">{{ wrong }}%</output>
        <input id="wrong" v-model.number="wrong" class="f-slider" type="range" min="0" max="60" step="2">
      </div>
      <p class="cd-ends" aria-hidden="true"><span>worse</span><span>better</span></p>
      <ul>
        <li v-for="score in scores" :key="score.id">
          <a class="f-link" :href="`#${score.id}`">{{ score.name }}</a>
          <span class="cd-track" aria-hidden="true"><i :style="{ width: `${score.good * 100}%` }" /></span>
          <b class="f-num">{{ score.text }}</b>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ari, calinskiHarabasz, cluster, daviesBouldin, nmi, silhouette, type Point } from '~/utils/clusterScores'

const size = 150, groups = 3
const apart = ref(4.2), wrong = ref(10)

// the same simulated cells every time: normal noise around three corners
let seed = 20
const chance = () => {
  seed = (seed + 0x6D2B79F5) | 0
  let value = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
  return ((value ^ (value >>> 14)) >>> 0) / 4294967296
}
const normal = () => Math.sqrt(-2 * Math.log(1 - chance())) * Math.cos(2 * Math.PI * chance())
const noise = Array.from({ length: size }, () => [normal(), normal()].map((value) => Math.max(-2.3, Math.min(2.3, value))))
const order = Array.from({ length: size }, (_, at) => ({ at, by: chance() })).sort((a, b) => a.by - b.by).map(({ at }) => at)
const corners = [-90, 30, 150].map((angle) => [Math.cos(angle * Math.PI / 180), Math.sin(angle * Math.PI / 180)] as const)

const points = computed<Point[]>(() => noise.map(([x, y], at) => {
  const corner = corners[at % groups]!, out = apart.value / Math.sqrt(3)
  return [corner[0] * out + x! * 0.82, corner[1] * out + y! * 0.82]
}))
const labels = computed(() => {
  const list = Array.from({ length: size }, (_, at) => at % groups)
  order.slice(0, Math.round(size * wrong.value / 100)).forEach((at, turn) => { list[at] = (list[at]! + 1 + turn % 2) % groups })
  return list
})
const clusters = computed(() => cluster(points.value, corners.map((corner) => [corner[0], corner[1]])))
const cells = computed(() => points.value.map(([x, y], at) => ({ x, y, label: labels.value[at]!, cluster: clusters.value[at]! })))
const shapes = ['M-.17 0a.17.17 0 1 0 .34 0a.17.17 0 1 0-.34 0', 'M-.155-.155h.31v.31h-.31z', 'M0-.21.2.15h-.4z']

const between = (value: number, worst: number, best: number) => Math.max(0.01, Math.min(1, (value - worst) / (best - worst)))
const scores = computed(() => {
  const asw = silhouette(points.value, clusters.value), dav = daviesBouldin(points.value, clusters.value), cal = calinskiHarabasz(points.value, clusters.value)
  const shared = nmi(clusters.value, labels.value), rand = ari(clusters.value, labels.value)
  return [
    { id: 'asw', name: 'ASW', text: asw.toFixed(2), good: between(asw, 0, 1) },
    { id: 'dav', name: 'DAV', text: dav.toFixed(2), good: between(dav, 1.2, 0) },
    { id: 'cal', name: 'CAL', text: cal.toFixed(0), good: between(cal, 0, 700) },
    { id: 'nmi', name: 'NMI', text: shared.toFixed(2), good: between(shared, 0, 1) },
    { id: 'ari', name: 'ARI', text: rand.toFixed(2), good: between(rand, 0, 1) }
  ]
})
</script>
