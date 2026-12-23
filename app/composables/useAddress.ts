// Keeps a few choices of a page in its address (?q=liver&organism=Human), so that a view can be shared.
// Choices that have their starting value stay out of the address.
export function useAddress<T extends Record<string, string>>(start: T) {
  const route = useRoute()
  const router = useRouter()
  const state = reactive({ ...start }) as T
  const page = () => `${route.path.replace(/\/+$/, '')}/`
  let timer: ReturnType<typeof setTimeout> | undefined
  // the query that this page last read or wrote; only another one is read, or a letter typed in between would be lost
  let known = ''

  const read = () => {
    known = JSON.stringify(route.query)
    for (const key of Object.keys(start) as (keyof T & string)[]) {
      const value = route.query[key]
      const next = (typeof value === 'string' ? value : start[key]) as T[typeof key]
      if (state[key] !== next) state[key] = next
    }
  }
  const write = () => {
    const query = Object.fromEntries(Object.entries(state).filter(([key, value]) => value !== start[key]))
    if (JSON.stringify(query) === known) return
    known = JSON.stringify(query)
    router.replace({ path: page(), query, hash: route.hash })
  }

  // the page file is made without a query, so the address is read after the page has come to life
  onMounted(() => {
    read()
    const here = page()
    watch(() => route.query, (query) => { if (page() === here && JSON.stringify(query) !== known) read() })
    watch(state, () => { clearTimeout(timer); timer = setTimeout(write, 300) })
  })
  onBeforeUnmount(() => clearTimeout(timer))
  return state
}
