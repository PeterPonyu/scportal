import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { ari, calinskiHarabasz, cluster, daviesBouldin, nmi, silhouette, type Point } from '../../app/utils/clusterScores.ts'

const close = (value: number, expected: number) => assert.ok(Math.abs(value - expected) < 1e-9, `${value} is not ${expected}`)

// two pairs of points, 4 apart, 1 wide: easy to check by hand
const points: Point[] = [[0, 0], [0, 1], [4, 0], [4, 1]]
const clusters = [0, 0, 1, 1]

describe('the cluster scores of the demonstration', () => {
  it('silhouette', () => {
    const outside = (4 + Math.sqrt(17)) / 2
    close(silhouette(points, clusters), (outside - 1) / outside)
  })
  it('Davies-Bouldin', () => close(daviesBouldin(points, clusters), (0.5 + 0.5) / 4))
  it('Calinski-Harabasz', () => close(calinskiHarabasz(points, clusters), 16 / (1 / 2)))
  it('NMI and ARI', () => {
    close(nmi([0, 0, 1, 1], [1, 1, 0, 0]), 1)
    close(ari([0, 0, 1, 1], [1, 1, 0, 0]), 1)
    close(nmi([0, 0, 1, 1], [0, 1, 0, 1]), 0)
    close(ari([0, 0, 1, 1], [0, 1, 0, 1]), -0.5)
    // a usual example of the scikit-learn documentation
    close(ari([0, 0, 1, 1], [0, 0, 1, 2]), 4 / 7)
  })
  it('k-means finds the two pairs', () => assert.deepEqual(cluster(points, [[1, 0], [3, 0]]), clusters))
})
