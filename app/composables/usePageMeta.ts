/**
 * Title, description and their Open Graph twins for one page. Every page
 * calls this; the output check fails on a page without title or description.
 */
export function usePageMeta(meta: { title: string, description: string }) {
  const { siteName } = useRuntimeConfig().public
  const title = meta.title === siteName ? siteName : `${meta.title} · ${siteName}`
  useSeoMeta({
    title,
    description: meta.description,
    ogTitle: title,
    ogDescription: meta.description,
  })
}
