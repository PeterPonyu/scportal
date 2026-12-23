// Title and description of a page, for the browser, for search engines and for shared links.
export function usePage(title: string, description: string) {
  useSeoMeta({ title, description, ogTitle: title, ogDescription: description })
}
