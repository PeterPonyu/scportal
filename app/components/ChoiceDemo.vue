<template>
  <div class="ch">
    <div class="ch-ask">
      <div role="group" aria-labelledby="ask-1"><p id="ask-1">I want to know</p>
        <div class="f-seg"><button v-for="one in questions" :key="one.id" type="button" :aria-pressed="address.goal === one.id" @click="address.goal = one.id">{{ one.name }}</button></div>
      </div>
      <div role="group" aria-labelledby="ask-2"><p id="ask-2">I have time points</p>
        <div class="f-seg"><button type="button" :aria-pressed="address.time === 'yes'" @click="address.time = 'yes'">Yes</button><button type="button" :aria-pressed="address.time === 'no'" @click="address.time = 'no'">No</button></div>
      </div>
      <div><label for="ask-3">My data look like</label>
        <select id="ask-3" v-model="address.data" class="f-select"><option v-for="one in examples" :key="one.id" :value="one.id">{{ one.name }}</option></select>
      </div>
    </div>

    <div class="ch-row ch-head">
      <p class="ch-how"><b>What counts for you?</b> <button type="button" class="f-link" @click="address.w = same">All the same</button> <button type="button" class="f-link" @click="address.w = start">Reset</button></p>
      <div class="ch-rail">
        <p v-for="method in list" :key="method.id" class="ch-cell" :class="{ 'is-first': method.place === 0 && !method.reason, 'is-out': method.reason }" :style="{ '--at': method.place }">
          <b>Method {{ method.letter }}</b> <b v-if="!method.reason" class="ch-total f-num">{{ method.total.toFixed(3) }}</b><span>{{ method.reason || method.type }}</span>
        </p>
      </div>
    </div>
    <div v-for="(criterion, row) in criteria" :key="criterion.id" class="ch-row">
      <div class="ch-weight">
        <label :for="criterion.id">{{ criterion.name }}</label>
        <input :id="criterion.id" class="f-slider" type="range" min="0" max="10" :value="weights[row]" :aria-valuetext="`weight ${weights[row]} of 10`" @input="weigh(row, ($event.target as HTMLInputElement).value)">
      </div>
      <div class="ch-rail">
        <p v-for="method in list" :key="method.id" class="ch-cell ch-bar" :class="{ 'is-first': method.place === 0 && !method.reason, 'is-out': method.reason }" :style="{ '--at': method.place }">
          <span class="s-hidden">Method {{ method.letter }}: </span><i aria-hidden="true" :style="{ width: `${method.scores[row]!.value * 100}%`, height: `${2 + weights[row]! * 2.6}px` }" /><span class="f-num">{{ method.scores[row]!.text }}</span>
        </p>
      </div>
    </div>
    <p class="s-hidden" role="status">{{ words }}</p>
  </div>
</template>

<script setup lang="ts">
import { criteria, examples, questions, rank } from '~/utils/choice'

const start = criteria.map((criterion) => criterion.start).join('-'), same = criteria.map(() => 5).join('-')
const address = useAddress({ goal: 'trajectory_reconstruction', time: 'yes', data: 'synthetic_branch_time', w: start })

const weights = computed(() => {
  const list = address.w.split('-').map(Number)
  return criteria.map((criterion, at) => Number.isFinite(list[at]) ? Math.max(0, Math.min(10, list[at]!)) : criterion.start)
})
const weigh = (row: number, value: string) => { address.w = weights.value.map((weight, at) => at === row ? Number(value) : weight).join('-') }
const known = (list: readonly { id: string }[], id: string, other: string) => list.some((one) => one.id === id) ? id : other
const list = computed(() => rank(known(questions, address.goal, questions[1].id), address.time !== 'no', known(examples, address.data, examples[1].id), weights.value))
const words = computed(() => [...list.value].sort((a, b) => a.place - b.place).map((method) => `Method ${method.letter} ${method.reason || method.total.toFixed(3)}`).join(', '))
</script>
