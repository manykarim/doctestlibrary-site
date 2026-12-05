import type { ReferenceIndex } from '~/utils/reference'

/**
 * Generated reference data for a page. Fetched from server/api/reference
 * while the page is prerendered; the browser gets it from the page payload.
 */
export function useReference<T>(path: string) {
  return useAsyncData(`reference:${path}`, () => $fetch<T>(`/api/reference/${path}`))
}

export function useReferenceIndex() {
  return useReference<ReferenceIndex>('index')
}
