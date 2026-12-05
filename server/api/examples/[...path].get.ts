/* Highlighted example files for guides, read while pages are prerendered. */
export default defineEventHandler(async (event) => {
  const path = getRouterParam(event, 'path') ?? ''
  if (!/^[\w/.-]+$/.test(path) || path.includes('..')) throw createError({ statusCode: 400, statusMessage: 'Bad example path' })
  const data = await useStorage('assets:examples').getItem(`${path.replaceAll('/', ':')}.json`)
  if (!data) throw createError({ statusCode: 404, statusMessage: `No example ${path}` })
  return data
})
