// Calls a drawing function when the colors of the page change: light or dark, by the button or by the system.
export function useRepaint(paint: () => void) {
  onMounted(() => {
    const system = matchMedia('(prefers-color-scheme: dark)')
    const watcher = new MutationObserver(paint)
    watcher.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    system.addEventListener('change', paint)
    onBeforeUnmount(() => {
      watcher.disconnect()
      system.removeEventListener('change', paint)
    })
  })
}
