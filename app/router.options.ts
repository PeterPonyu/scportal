import type { RouterConfig } from '@nuxt/schema'
import { START_LOCATION } from 'vue-router'

const bare = (path: string) => path.replace(/\/$/, '')

export default {
  scrollBehavior(to, from, saved) {
    // a filter or a letter in a search changes only the query, and the page stays where it is
    if (bare(to.path) === bare(from.path)) return to.hash && to.hash !== from.hash ? { el: to.hash, top: 12 } : false
    const place = saved ?? (to.hash ? { el: to.hash, top: 12 } : { left: 0, top: 0 })
    if (from === START_LOCATION) return place
    const nuxt = useNuxtApp()
    return new Promise((resolve) => { nuxt.hooks.hookOnce('page:loading:end', () => { requestAnimationFrame(() => resolve(place)) }) })
  }
} satisfies RouterConfig
