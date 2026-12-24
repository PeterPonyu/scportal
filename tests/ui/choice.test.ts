import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { criteria, examples, questions, rank } from '../../app/utils/choice.ts'

const start = criteria.map((criterion) => criterion.start)
const order = (list: ReturnType<typeof rank>) => [...list].sort((a, b) => a.place - b.place).map((method) => method.letter).join('')
const only = (id: string) => criteria.map((criterion) => Number(criterion.id === id))

describe('the demonstration of choosing a method', () => {
  it('orders the invented methods by the weighted mean of their example scores', () => {
    const list = rank('trajectory_reconstruction', true, 'synthetic_branch_time', start)
    assert.equal(order(list), 'BCA')
    assert.deepEqual(list.map((method) => method.total.toFixed(3)), ['0.815', '0.860', '0.835'])
  })
  it('follows the weights', () => {
    assert.equal(order(rank('trajectory_reconstruction', true, 'synthetic_branch_time', only('trajectory_directionality'))), 'CBA')
    assert.equal(order(rank('trajectory_reconstruction', true, 'synthetic_branch_time', only('intrinsic_geometry'))), 'ABC')
    const fast = rank('trajectory_reconstruction', true, 'synthetic_branch_time', only('runtime_minutes'))
    assert.deepEqual(fast.map((method) => method.scores.at(-1)!.text), ['15 min', '24 min', '42 min'])
    assert.equal(fast[0]!.total, 1)
  })
  it('puts a method that does not suit the question last, with the reason', () => {
    const without = rank('trajectory_reconstruction', false, 'synthetic_branch_time', only('trajectory_directionality'))
    assert.equal(order(without), 'BAC')
    assert.equal(without[2]!.reason, 'needs time points')
    assert.deepEqual(rank('fate_decision', false, 'synthetic_branch_time', start).map((method) => method.reason),
      ['does not fit the goal', 'does not fit the goal', 'needs time points'])
  })
  it('has scores for every example and question, and stays between 0 and 1', () => {
    for (const question of questions) for (const example of examples) for (const time of [true, false]) {
      const list = rank(question.id, time, example.id, start)
      assert.deepEqual(list.map((method) => method.place).sort(), [0, 1, 2])
      for (const method of list) {
        assert.ok(method.total > 0 && method.total <= 1)
        assert.ok(method.scores.every((score) => score.value > 0 && score.value <= 1))
      }
    }
    assert.ok(rank('fate_decision', true, 'synthetic_branch_time', criteria.map(() => 0)).every((method) => method.total === 0))
  })
})
