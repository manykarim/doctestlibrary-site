/**
 * Head tags every page carries, the error page included: canonical URL,
 * Open Graph basics, and `noindex` while the site is a preview.
 */
export function useSiteHead() {
  const { siteUrl, siteName, launched } = useRuntimeConfig().public
  const route = useRoute()

  // GitHub Pages serves /docs/ for /docs, so the trailing-slash form is canonical.
  const pageUrl = computed(() => `${siteUrl}${route.path.endsWith('/') ? route.path : `${route.path}/`}`)

  useHead({
    link: [{ rel: 'canonical', href: pageUrl }],
    meta: launched ? [] : [{ name: 'robots', content: 'noindex' }],
  })
  useSeoMeta({
    ogUrl: pageUrl,
    ogSiteName: siteName,
    ogType: 'website',
    ogImage: `${siteUrl}/og.png`,
  })
  return { launched }
}
