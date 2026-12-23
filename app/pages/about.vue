<template>
  <div class="f-wrap">
    <div class="f-head-block s-head">
      <h1>About SCPortal</h1>
      <p class="f-lead">Several small sites describe single-cell studies, metrics and methods, each for its own paper. SCPortal knows which site shows what, so you can start from a tissue, an accession number or a name.</p>
    </div>
    <div class="s-about">
      <section class="f-text" data-kind="data">
        <h2>What it lists</h2>
        <p><NuxtLink to="/datasets/">{{ studies.length }} studies</NuxtLink>, one for each GEO series that at least one site uses. The title comes from GEO. The tissue and the short description of the sample were added by hand; if they disagree with the GEO record, the record is right.</p>
        <p data-kind="simulated"><NuxtLink to="/explorer/">{{ simulation.runs }} simulated runs</NuxtLink> from the iAODE explorer, drawn again from the same cells.</p>
        <p data-kind="methods"><NuxtLink data-kind="metrics" to="/benchmarks/">{{ metrics.length }} metrics</NuxtLink> and <NuxtLink to="/models/">{{ ownMethods.length + baselines.length }} methods</NuxtLink>, each with a sentence that says what it does. The definitions and the results are on the linked sites and in the papers.</p>
        <p>All sites share one list of these records, <a href="https://peterponyu.github.io/assets/chain/chain.json">chain.json</a>. A mistake in it is best reported <a href="https://github.com/PeterPonyu/scportal/issues">on GitHub</a>.</p>
        <h2 data-kind="code">Licence</h2>
        <p data-kind="code">The code is free to use under the <a href="https://github.com/PeterPonyu/scportal/blob/main/LICENSE">MIT licence</a>. The fonts, Atkinson Hyperlegible and Geist Mono, are under the SIL Open Font License. Studies and articles belong to their authors.</p>
      </section>
      <section class="f-text" data-kind="code">
        <h2>Who made it</h2>
        <p><a href="https://peterponyu.github.io/">Zeyu Fu</a>, who also develops the {{ ownMethods.length }} methods and their packages. Write to <a href="mailto:fuzeyu99@126.com">fuzeyu99@126.com</a>.</p>
        <p>If a method or a study helped you, cite its own article: the <NuxtLink data-kind="methods" to="/models/">list of methods</NuxtLink> links to the papers, and the <NuxtLink data-kind="data" to="/datasets/">table of studies</NuxtLink> to GEO and PubMed.</p>
        <h2>How it is built</h2>
        <p>With <a href="https://nuxt.com/">Nuxt</a>, as plain files. The search runs in your browser, and what you type stays there. The <a href="https://github.com/PeterPonyu/scportal">code and the data</a> are on GitHub.</p>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { baselines, metrics, ownMethods, simulation, studies } from '~/utils/catalog'

usePage('About SCPortal', 'What SCPortal lists, where the records come from, who made it, how it is built, and its licence.')
</script>
