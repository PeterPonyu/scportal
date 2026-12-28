<template>
  <div class="f-wrap" data-kind="simulated">
    <div class="f-head-block s-head">
      <h1>{{ simulation.runs }} simulated trajectories</h1>
      <p class="f-lead">Each picture is a simulated data set of {{ simulation.cells }} cells, with continuity rising from left to right. Select one to see its cells and six latent-space metrics.</p>
    </div>

    <div class="f-stage">
      <RunExplorer v-model="picked" />
      <p class="f-cap">First two principal components of {{ simulation.drawn }} cells, each data set scaled to its own box. Color: position along the path. Metrics run from 0 (bottom) to 1 (top). Data: <a class="f-link" href="https://peterponyu.github.io/iAODE/explorer/">iAODE explorer</a>.</p>
    </div>

    <section class="s-block f-two is-even">
      <div class="f-text">
        <h2>Simulation design</h2>
        <p>Each data set has {{ simulation.cells }} cells, {{ simulation.dimensions }} latent dimensions and a set continuity.</p>
        <p>Seven shapes are paths: a line, a line with 2, 3 or 4 branches, and a cycle with 2, 3 or 4 turns. Continuity: 0.85 to 0.99.</p>
        <p>Nine shapes start as 8, 10 or 12 separate groups that merge into a line, branches or a cycle. Continuity: 0 to 1.</p>
      </div>
      <div class="f-text">
        <h2>Metric response</h2>
        <p>All six metrics rise with continuity in every shape, at different rates. Noise resilience stays low and then rises steeply; participation ratio is already high for separate groups.</p>
        <p>Values are best compared between methods on the same data set.</p>
        <p>The same metrics on public data: <a data-kind="metrics" href="https://peterponyu.github.io/liora-ui/metrics/">LAIOR Benchmarks</a>, <a data-kind="metrics" href="https://peterponyu.github.io/MCCVAE/metrics/">MCCVAE portal</a>, <a data-kind="metrics" href="https://peterponyu.github.io/scCCVGBen/metrics/">scCCVGBen atlas</a>. <NuxtLink data-kind="metrics" to="/benchmarks/">Metric definitions</NuxtLink></p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { shapes, simulation } from '~/utils/catalog'

usePage('Simulated trajectories and metric response', '320 simulated single-cell data sets in 16 shapes, from separate clusters to continuous paths, with six latent-space metrics.')

const start = { shape: 'branching-3', level: '13' }
const address = useAddress(start)
const picked = computed({
  get: () => ({
    row: Math.max(0, shapes.findIndex((shape) => shape.id === address.shape)),
    level: Math.max(0, Math.min(19, Math.round(Number(address.level)) || 0))
  }),
  set: (value) => { address.shape = shapes[value.row]!.id; address.level = String(value.level) }
})
</script>
