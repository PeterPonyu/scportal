#!/usr/bin/env node
// Makes the two small files behind the page of simulated data sets from the files of the iAODE explorer:
//   node scripts/build_simulated_runs.mjs <folder with chunk_0.json, chunk_1.json, ...>
// The folder is explorer/data/chunks/ of the iAODE site (in its source: sc-continuity-explorer/public/data/chunks).
// data/simulated-runs.json: shapes, continuity levels and the six metric values of every run, rounded to four digits.
// public/simulated-runs.bin: the first two principal components of every second cell, one byte per coordinate,
// ordered by shape, continuity and cell; each run is scaled to its own box.
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const METRICS = ['manifold_dimensionality', 'spectral_decay', 'participation_ratio', 'anisotropy', 'trajectory_directionality', 'noise_resilience']
const STEP = 2

const [folder] = process.argv.slice(2)
if (!folder) throw new Error('Give the folder with the chunk files.')
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

const names = (await readdir(folder)).filter((name) => /^chunk_\d+\.json$/.test(name)).sort((a, b) => parseInt(a.slice(6)) - parseInt(b.slice(6)))
const runs = (await Promise.all(names.map(async (name) => JSON.parse(await readFile(resolve(folder, name), 'utf8'))))).flat()

const shapeOf = ({ trajectory_type: type, n_branches, n_cycles, n_clusters, target_trajectory: target }) =>
  type === 'linear' ? { id: 'linear', type, name: 'Line' }
    : type === 'branching' ? { id: `branching-${n_branches}`, type, name: `${n_branches} branches` }
      : type === 'cyclic' ? { id: `cyclic-${n_cycles}`, type, name: `Cycle, ${n_cycles} turns` }
        : { id: `discrete-${target}-${n_clusters}`, type, target, name: `${n_clusters} groups to ${{ linear: 'a line', branching: 'branches', cyclic: 'a cycle' }[target]}` }

const order = ['linear', 'branching', 'cyclic', 'discrete'], targets = ['linear', 'branching', 'cyclic']
const shapes = new Map()
for (const run of runs) {
  const shape = shapeOf(run.parameters)
  if (!shapes.has(shape.id)) shapes.set(shape.id, { ...shape, runs: [] })
  shapes.get(shape.id).runs.push(run)
}
const sorted = [...shapes.values()].sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type)
  || targets.indexOf(a.target ?? '') - targets.indexOf(b.target ?? '') || a.id.localeCompare(b.id, 'en', { numeric: true }))

const cells = Math.ceil(runs[0].embeddings.pca.length / STEP)
const bytes = []
const round = (value) => Math.round(value * 1e4) / 1e4
const table = sorted.map(({ runs: row, ...shape }) => {
  row.sort((a, b) => a.parameters.continuity - b.parameters.continuity)
  for (const run of row) {
    const points = run.embeddings.pca.filter((_, index) => index % STEP === 0)
    if (points.length !== cells) throw new Error(`${run.id} has ${points.length} cells`)
    const [xs, ys] = [0, 1].map((axis) => points.map((point) => point[axis]))
    const middle = [xs, ys].map((list) => (Math.min(...list) + Math.max(...list)) / 2)
    const reach = Math.max(...[xs, ys].map((list) => (Math.max(...list) - Math.min(...list)) / 2))
    for (const point of points) bytes.push(...[0, 1].map((axis) => Math.round(127.5 + 127.5 * (point[axis] - middle[axis]) / reach)))
  }
  return {
    ...shape,
    continuity: row.map((run) => round(run.parameters.continuity)),
    metrics: Object.fromEntries(METRICS.map((metric) => [metric, row.map((run) => round(run.metrics[metric]))])),
  }
})

const lines = table.map((shape) => `    ${JSON.stringify(shape)}`).join(',\n')
await writeFile(resolve(root, 'data/simulated-runs.json'), `{\n  "cells": ${runs[0].embeddings.pca.length},\n  "dimensions": ${runs[0].parameters.n_dims},\n  "drawn": ${cells},\n  "shapes": [\n${lines}\n  ]\n}\n`)
await writeFile(resolve(root, 'public/simulated-runs.bin'), Uint8Array.from(bytes))
console.log(`${table.length} shapes, ${runs.length} runs, ${cells} cells drawn per run, ${bytes.length} bytes`)
