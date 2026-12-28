import data from '../../data/example-scores.json' with { type: 'json' }

// The demonstration on /autoselect/: three example methods with example scores, and an order that follows the weights.

export const questions = [
  { id: 'latent_representation', name: 'Cell map' },
  { id: 'trajectory_reconstruction', name: 'Trajectory order' },
  { id: 'fate_decision', name: 'Cell fate' },
  { id: 'lineage_contribution', name: 'Lineage contribution' },
] as const

export const examples = [
  { id: 'synthetic_linear_small', name: 'small, one path' },
  { id: 'synthetic_branch_time', name: 'branching path' },
  { id: 'synthetic_large_sparse', name: 'large and sparse' },
] as const

export const criteria = [
  { id: 'intrinsic_geometry', name: 'Latent geometry', start: 4 },
  { id: 'continuity_preservation', name: 'Continuity', start: 5 },
  { id: 'trajectory_directionality', name: 'Trajectory direction', start: 6 },
  { id: 'seed_stability', name: 'Stability across runs', start: 2 },
  { id: 'marker_consistency', name: 'Marker consistency', start: 2 },
  { id: 'runtime_minutes', name: 'Run time', start: 1 },
] as const

export const invented = [
  { id: 'geometry_vae', letter: 'A', type: 'geometric VAE' },
  { id: 'graph_contrastive', letter: 'B', type: 'graph contrast' },
  { id: 'neural_ode', letter: 'C', type: 'neural ODE' },
] as const

export type Ranked = { id: string, letter: string, type: string, scores: { value: number, text: string }[], total: number, place: number, reason: string }

type Example = keyof typeof data.scores
type Method = keyof typeof data.methods

export function rank(question: string, time: boolean, dataset: string, weights: number[]): Ranked[] {
  const example = data.scores[dataset as Example]
  const fastest = Math.min(...invented.map((method) => example[method.id].runtime_minutes))
  const sum = weights.reduce((total, weight) => total + weight, 0)

  const list = invented.map((method) => {
    const { goals, needsTimePoints } = data.methods[method.id as Method]
    const scores = criteria.map((criterion) => {
      const value = example[method.id][criterion.id]
      return criterion.id === 'runtime_minutes' ? { value: fastest / value, text: `${value} min` } : { value, text: value.toFixed(2) }
    })
    return {
      ...method, scores, place: 0,
      total: sum ? scores.reduce((total, score, at) => total + score.value * weights[at]!, 0) / sum : 0,
      reason: !goals.includes(question) ? 'does not fit the goal' : needsTimePoints && !time ? 'needs time points' : '',
    }
  })
  const order = [...list].sort((a, b) => Number(!!a.reason) - Number(!!b.reason) || b.total - a.total)
  return list.map((method) => ({ ...method, place: order.indexOf(method) }))
}
