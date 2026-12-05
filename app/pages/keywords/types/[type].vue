<script setup lang="ts">
import type { TypePage } from '~/utils/reference'

definePageMeta({ layout: 'reference' })

const route = useRoute()
const slug = String(route.params.type)
if (!/^[a-z0-9-]+$/.test(slug)) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
const { data: type, error } = await useReference<TypePage>(`types/${slug}`)
if (error.value || !type.value) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })

usePageMeta({
  title: `${type.value.name} type`,
  description: `The ${type.value.name} argument type of the DocTest Robot Framework libraries: accepted values and the keywords that use it.`,
})
</script>

<template>
  <article v-if="type" class="reference-page" data-pagefind-body>
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <ol>
        <li><NuxtLink to="/keywords">Keywords</NuxtLink></li>
        <li>Types</li>
        <li aria-current="page">
          {{ type.name }}
        </li>
      </ol>
    </nav>
    <p class="eyebrow">
      Argument type · {{ type.kind }}
    </p>
    <h1>{{ type.name }}</h1>

    <template v-if="type.members.length">
      <h2 id="members">
        Members
      </h2>
      <DocTable>
        <table>
          <thead>
            <tr><th scope="col">Name</th><th scope="col">Value</th></tr>
          </thead>
          <tbody>
            <tr v-for="m in type.members" :key="m.name">
              <td><code>{{ m.name }}</code></td>
              <td><code>{{ m.value }}</code></td>
            </tr>
          </tbody>
        </table>
      </DocTable>
    </template>

    <h2 id="documentation">
      Documentation
    </h2>
    <DocSegments :segments="type.segments" />

    <h2 id="used-by">
      Used by
    </h2>
    <ul class="keyword-list">
      <li v-for="u in type.usages" :key="u.path">
        <NuxtLink :to="u.path">
          {{ u.keyword }}
        </NuxtLink>
        <span>{{ u.library }}</span>
      </li>
    </ul>
  </article>
</template>
