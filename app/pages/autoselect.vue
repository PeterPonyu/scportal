<template>
  <div class="f-wrap" data-kind="choice">
    <div class="f-head-block s-head">
      <h1>AutoSelect: ranking methods by your criteria</h1>
      <p class="f-lead">An interactive demo with three example methods. Choose a goal and weigh the criteria to see the ranking.</p>
    </div>

    <div class="f-stage">
      <ChoiceDemo />
      <p class="f-cap">Example scores. A longer bar is a better score, a thicker bar has more weight. The first method is on the left; methods that do not fit the goal are gray.</p>
    </div>

    <section class="s-block f-two is-even">
      <div class="f-text">
        <h2>How the ranking is computed</h2>
        <p>Scores lie between 0 and 1; higher is better. For run time, the fastest method gets 1 and a method that takes twice as long gets 0.5. The number next to a method is the weighted mean of its six scores.</p>
      </div>
      <div class="f-text">
        <h2>Reading the ranking</h2>
        <p>The ranking follows the weights: A leads on the map and on run time, B on continuity, C on direction.</p>
      </div>
    </section>

    <section class="s-block" data-kind="methods" aria-labelledby="published">
      <h2 id="published">Published methods</h2>
      <p class="f-text s-intro">Papers, code and packages of 13 methods, by topic.</p>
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

usePage('AutoSelect: ranking single-cell methods by criteria', 'Interactive demo with example scores: choose a goal, weigh the criteria and see the ranking. With 13 published methods by topic.')
</script>
