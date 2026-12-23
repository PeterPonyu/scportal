import methodData from '../../data/router/methods.json' with { type: 'json' }
import datasetData from '../../data/router/datasets.json' with { type: 'json' }
import observations from '../../data/router/observations.synthetic.json' with { type: 'json' }
import { filterCompatibleMethods } from '../core/router/constraints.ts'
import type { MethodCapability, TaskProfile } from '../core/router/types.ts'

// The demonstration on /autoselect/: three invented methods, made-up scores, and an order that follows the weights.

export const questions = [
  { id: 'latent_representation', name: 'A map of the cells' },
  { id: 'trajectory_reconstruction', name: 'The order along a path' },
  { id: 'fate_decision', name: 'Where a cell will go' },
  { id: 'lineage_contribution', name: 'Which lineage it serves' },
] as const

export const examples = [
  { id: 'synthetic_linear_small', name: 'few cells on one path' },
  { id: 'synthetic_branch_time', name: 'a path that forks' },
  { id: 'synthetic_large_sparse', name: 'many cells, few counts' },
] as const

export const criteria = [
  { id: 'intrinsic_geometry', name: 'Shape of the map', start: 4 },
  { id: 'continuity_preservation', name: 'Continuity', start: 5 },
  { id: 'trajectory_directionality', name: 'Direction of the path', start: 6 },
  { id: 'seed_stability', name: 'Same result every time', start: 2 },
  { id: 'marker_consistency', name: 'Fits the marker genes', start: 2 },
  { id: 'runtime_minutes', name: 'Short run time', start: 1 },
] as const

export const invented = [
  { id: 'geometry_vae', letter: 'A', type: 'geometric VAE' },
  { id: 'graph_contrastive', letter: 'B', type: 'graph contrast' },
  { id: 'neural_ode', letter: 'C', type: 'neural ODE' },
] as const

export type Ranked = { id: string, letter: string, type: string, scores: { value: number, text: string }[], total: number, place: number, reason: string }

const raw = (dataset: string, metric: string, method: string) =>
  observations.find((entry) => entry.datasetId === dataset && entry.metricId === metric && entry.methodId === method)!.rawValue

export function rank(question: string, time: boolean, dataset: string, weights: number[]): Ranked[] {
  const example = datasetData.find((entry) => entry.id === dataset)!
  const profile = {
    id: 'demonstration', modality: 'scrna', scale: example.scale, goals: [question], topology: example.topology,
    priors: { time }, perturbation: example.perturbation, maxResourceTier: 3,
  } as unknown as TaskProfile
  // the example methods are marked as not installable; here they only have to suit the question
  const methods = methodData.map((method) => ({ ...method, executable: true })) as unknown as MethodCapability[]
  const reasons = new Map(filterCompatibleMethods(profile, methods).excluded.map((entry) => [entry.methodId, entry.reasons]))
  const fastest = Math.min(...invented.map((method) => raw(dataset, 'runtime_minutes', method.id)))
  const sum = weights.reduce((total, weight) => total + weight, 0)

  const list = invented.map((method) => {
    const why = reasons.get(method.id) ?? []
    const scores = criteria.map((criterion) => {
      const value = raw(dataset, criterion.id, method.id)
      return criterion.id === 'runtime_minutes' ? { value: fastest / value, text: `${value} min` } : { value, text: value.toFixed(2) }
    })
    return {
      ...method, scores, place: 0,
      total: sum ? scores.reduce((total, score, at) => total + score.value * weights[at]!, 0) / sum : 0,
      reason: why.includes('UNSUPPORTED_GOAL') ? 'does not answer this' : why.length ? 'needs time points' : '',
    }
  })
  const order = [...list].sort((a, b) => Number(!!a.reason) - Number(!!b.reason) || b.total - a.total)
  return list.map((method) => ({ ...method, place: order.indexOf(method) }))
}
