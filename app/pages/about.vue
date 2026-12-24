<template>
  <div class="f-wrap">
    <div class="f-head-block s-head">
      <h1>About SCPortal</h1>
      <p class="f-lead">SCPortal is the shared index of the single-cell data sets, metrics and methods on these sites.</p>
    </div>
    <div class="s-about">
      <section class="f-text" data-kind="data">
        <h2>Contents</h2>
        <p><NuxtLink to="/datasets/">{{ studies.length }} studies</NuxtLink>, one for each GEO series, with title, tissue and sample.</p>
        <p data-kind="simulated"><NuxtLink to="/explorer/">{{ simulation.runs }} simulated trajectories</NuxtLink> from the iAODE explorer.</p>
        <p data-kind="methods"><NuxtLink data-kind="metrics" to="/benchmarks/">{{ metrics.length }} metrics</NuxtLink> and <NuxtLink to="/models/">{{ ownMethods.length + baselines.length }} methods</NuxtLink>, each with a short definition and links to the sites that use it.</p>
        <p>All records in one file: <a href="https://peterponyu.github.io/assets/chain/chain.json">chain.json</a>. Corrections are welcome <a href="https://github.com/PeterPonyu/scportal/issues">on GitHub</a>.</p>
        <h2 data-kind="code">Licence</h2>
        <p data-kind="code">Code: <a href="https://github.com/PeterPonyu/scportal/blob/main/LICENSE">MIT licence</a>. Fonts: Atkinson Hyperlegible and Geist Mono, SIL Open Font License.</p>
      </section>
      <section class="f-text" data-kind="code">
        <h2>Author and citation</h2>
        <p><a href="https://peterponyu.github.io/">Zeyu Fu</a>, <a href="mailto:fuzeyu99@126.com">fuzeyu99@126.com</a></p>
        <p>Please cite the article of the method or study you use: see the <NuxtLink data-kind="methods" to="/models/">methods</NuxtLink> and the <NuxtLink data-kind="data" to="/datasets/">studies</NuxtLink>.</p>
        <h2>Source</h2>
        <p>A static site built with <a href="https://nuxt.com/">Nuxt</a>; <a href="https://github.com/PeterPonyu/scportal">code and data</a> on GitHub.</p>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { baselines, metrics, ownMethods, simulation, studies } from '~/utils/catalog'

usePage('About SCPortal', 'Contents, author, citation and licence of SCPortal.')
</script>
