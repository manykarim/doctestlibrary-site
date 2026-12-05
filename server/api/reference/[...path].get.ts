/*
 * Serves the generated keyword reference to pages while they are prerendered.
 * The deployed site is static: pages carry their data in the prerendered
 * payload, and this route is never requested from the browser.
 */
export default defineEventHandler(async (event) => {
  const path = getRouterParam(event, 'path') ?? ''
  if (!/^[\w/-]+$/.test(path)) throw createError({ statusCode: 400, statusMessage: 'Bad reference path' })
  const data = await useStorage('assets:reference').getItem(`${path.replaceAll('/', ':')}.json`)
  if (!data) throw createError({ statusCode: 404, statusMessage: `No reference data for ${path}` })
  return data
})
