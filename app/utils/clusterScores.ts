// The five cluster scores of the demonstration on /benchmarks/, in their usual definitions,
// for points in the plane. Clusters and labels are whole numbers from 0.

export type Point = readonly [number, number]

const far = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)
const split = (points: Point[], clusters: number[]) => {
  const groups: Point[][] = []
  points.forEach((point, at) => (groups[clusters[at]!] ??= []).push(point))
  return groups.filter(Boolean)
}
const middle = (points: Point[]): Point => [sum(points.map((point) => point[0])) / points.length, sum(points.map((point) => point[1])) / points.length]

// k-means from given starting centers
export function cluster(points: Point[], centers: Point[], rounds = 12): number[] {
  let found: number[] = []
  let at = centers
  for (let round = 0; round < rounds; round++) {
    found = points.map((point) => at.reduce((best, center, index) => far(point, center) < far(point, at[best]!) ? index : best, 0))
    at = at.map((center, index) => {
      const own = points.filter((_, cell) => found[cell] === index)
      return own.length ? middle(own) : center
    })
  }
  return found
}

// closer to the own cluster than to the nearest other one? -1 to 1
export function silhouette(points: Point[], clusters: number[]): number {
  const names = [...new Set(clusters)]
  return sum(points.map((point, cell) => {
    const mean = (name: number, others: number) => sum(points.map((other, at) => clusters[at] === name ? far(point, other) : 0)) / others
    const size = (name: number) => clusters.filter((one) => one === name).length
    const own = clusters[cell]!
    if (size(own) === 1) return 0
    const inside = mean(own, size(own) - 1), outside = Math.min(...names.filter((name) => name !== own).map((name) => mean(name, size(name))))
    return (outside - inside) / Math.max(inside, outside)
  })) / points.length
}

// width of the clusters against the distance to the most similar one, from 0 up
export function daviesBouldin(points: Point[], clusters: number[]): number {
  const groups = split(points, clusters), centers = groups.map(middle)
  const width = groups.map((group, at) => sum(group.map((point) => far(point, centers[at]!))) / group.length)
  return sum(centers.map((center, at) => Math.max(...centers.map((other, to) => at === to ? 0 : (width[at]! + width[to]!) / far(center, other))))) / groups.length
}

// spread between the clusters against the spread inside them, from 0 up
export function calinskiHarabasz(points: Point[], clusters: number[]): number {
  const groups = split(points, clusters), all = middle(points)
  const between = sum(groups.map((group) => group.length * far(middle(group), all) ** 2))
  const inside = sum(groups.map((group) => sum(group.map((point) => far(point, middle(group)) ** 2))))
  return between / (groups.length - 1) / (inside / (points.length - groups.length))
}

const table = (a: number[], b: number[]) => {
  const cells = new Map<string, number>(), rows = new Map<number, number>(), columns = new Map<number, number>()
  a.forEach((row, at) => {
    const column = b[at]!, cell = `${row},${column}`
    cells.set(cell, (cells.get(cell) ?? 0) + 1)
    rows.set(row, (rows.get(row) ?? 0) + 1)
    columns.set(column, (columns.get(column) ?? 0) + 1)
  })
  return { cells, rows, columns }
}

// shared information of two groupings, over the mean of their entropies: 0 to 1
export function nmi(a: number[], b: number[]): number {
  const { cells, rows, columns } = table(a, b), total = a.length
  const entropy = (counts: Map<number, number>) => -sum([...counts.values()].map((count) => count / total * Math.log(count / total)))
  const shared = sum([...cells].map(([cell, count]) => {
    const [row, column] = cell.split(',').map(Number)
    return count / total * Math.log(count * total / (rows.get(row!)! * columns.get(column!)!))
  }))
  const mean = (entropy(rows) + entropy(columns)) / 2
  return mean ? Math.max(0, shared / mean) : 1
}

// pairs of cells that two groupings treat alike, corrected for chance: 0 at chance, 1 when they agree
export function ari(a: number[], b: number[]): number {
  const { cells, rows, columns } = table(a, b), pairs = (count: number) => count * (count - 1) / 2
  const both = sum([...cells.values()].map(pairs)), left = sum([...rows.values()].map(pairs)), right = sum([...columns.values()].map(pairs))
  const chance = left * right / pairs(a.length), most = (left + right) / 2
  return most === chance ? 1 : (both - chance) / (most - chance)
}
