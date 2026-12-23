<template>
  <div class="f-wrap" data-kind="choice">
    <div class="f-head-block s-head">
      <h1>Which method fits my question?</h1>
      <p class="f-lead">A demonstration with three invented methods and made-up scores. Say what you want to know and what counts for you, and see how the order changes.</p>
    </div>

    <div class="f-stage">
      <ChoiceDemo />
      <p class="f-cap">Made-up example scores, not results. A longer bar is a better score, a thicker one counts more. The best method stands on the left; one that does not suit the question stands on the right, in gray.</p>
    </div>

    <section class="s-block f-two is-even">
      <div class="f-text">
        <h2>How the order is made</h2>
        <p>All scores lie between 0 and 1, and 1 is best. For the run time, the fastest method gets 1 and one that takes twice as long gets 0.5. The number next to a method is the mean of its six scores, weighted by your sliders.</p>
      </div>
      <div class="f-text">
        <h2>What it shows</h2>
        <p>There is no best method as such. Method A has the best map and is the fastest, B keeps the continuity, C finds the direction. When you compare real methods, decide first what counts, then look at the scores.</p>
      </div>
    </section>

    <section class="s-block" data-kind="methods" aria-labelledby="published">
      <h2 id="published">Published methods</h2>
      <p class="f-text s-intro">These 13 are real. They are sorted by topic, without a ranking; each article reports how its method compares with others.</p>
      <div class="f-tablebox">
        <table class="f-table is-stack s-topics">
          <thead><tr><th>Topic</th><th>Method</th><th>Journal</th><th>Paper and code</th></tr></thead>
          <tbody v-for="topic in topics" :key="topic.name">
            <tr v-for="(method, at) in topic.methods" :key="method.id">
              <th v-if="!at" scope="rowgroup" :rowspan="topic.methods.length">{{ topic.name }}</th>
              <td class="is-id"><NuxtLink :to="`/models/#${slug(method.id)}`">{{ method.id }}</NuxtLink></td>
              <td class="is-main">{{ method.journal }}, {{ method.year }}</td>
              <td><p class="s-links"><a v-for="link in [...method.records, ...method.links]" :key="link.href" class="f-link" :data-kind="link.kind" :href="link.href" :aria-label="`${link.label}, ${method.id}`">{{ link.label }}</a></p></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { slug, topics } from '~/utils/catalog'

usePage('AutoSelect: which single-cell method fits my question?', 'A demonstration with three invented methods and made-up scores: say what counts for you and see the order change. Below it, the 13 published methods by topic.')
</script>
