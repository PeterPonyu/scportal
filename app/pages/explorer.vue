<template>
  <div class="f-wrap" data-kind="simulated">
    <div class="f-head-block s-head">
      <h1>{{ simulation.runs }} simulated runs with a known continuity</h1>
      <p class="f-lead">Each small picture is a simulated data set of {{ simulation.cells }} cells. From left to right the cells follow a more and more continuous path. Pick a run to see its cells, and what six metrics of a latent space say about it.</p>
    </div>

    <div class="f-stage">
      <RunExplorer v-model="picked" />
      <p class="f-cap">First two principal components of {{ simulation.drawn }} cells of each run, every run scaled to its own box. Color: the place of a cell along the path. The metrics run from 0 at the bottom to 1 at the top. Cells and values are those of the <a class="f-link" href="https://peterponyu.github.io/iAODE/explorer/explorer/">iAODE explorer</a>.</p>
    </div>

    <section class="s-block f-two is-even">
      <div class="f-text">
        <h2>What was simulated</h2>
        <p>Every run has {{ simulation.cells }} cells with {{ simulation.dimensions }} latent dimensions. Continuity is set by hand, so it is known; a metric that is meant to see continuity should follow it.</p>
        <p>Seven shapes are paths: one line, a line that splits into 2, 3 or 4 branches, and a cycle with 2, 3 or 4 turns. Their continuity goes from 0.85 to 0.99.</p>
        <p>Nine shapes begin as 8, 10 or 12 separate groups and grow together into a line, branches or a cycle, with a continuity from 0 to 1.</p>
      </div>
      <div class="f-text">
        <h2>What the metrics see</h2>
        <p>All six metrics rise with continuity in every shape, but not at the same pace. Noise resilience stays low for a long time and then jumps; participation ratio is already high for separate groups.</p>
        <p>So a value means little on its own. Compare methods on the same data set, and look at more than one metric.</p>
        <p>The same six metrics are used on real data by <a data-kind="metrics" href="https://peterponyu.github.io/liora-ui/metrics/">LAIOR Benchmarks</a>, the <a data-kind="metrics" href="https://peterponyu.github.io/MCCVAE/metrics/">MCCVAE portal</a> and the <a data-kind="metrics" href="https://peterponyu.github.io/scCCVGBen/metrics/">scCCVGBen atlas</a>. <NuxtLink data-kind="metrics" to="/benchmarks/">What each metric measures</NuxtLink></p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { shapes, simulation } from '~/utils/catalog'

usePage('Simulated runs: what continuity does to cells and metrics', '320 simulated single-cell data sets with a known continuity, in 16 shapes. See the cells of each run and how six latent-space metrics score it.')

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
