<script setup lang="ts">
import { resolveTokens } from '~/utils/tokens'

definePageMeta({ layout: 'reference' })

const route = useRoute()
const slug = String(route.params.library)
const { data: index } = await useReferenceIndex()
const lib = computed(() => index.value?.libraries.find(l => l.slug === slug))
if (!lib.value) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })

const { data: overview } = await useAsyncData(`library-overview-${slug}`, async () => {
  const page = await queryCollection('libraries').path(`/libraries/${slug}`).first()
  return page ? resolveTokens(page) : null
})

usePageMeta({
  title: `${lib.value.name} keywords`,
  description: overview.value?.description ?? `Keywords of DocTest.${lib.value.name}.`,
})
</script>

<template>
  <article v-if="lib && index" class="reference-page" data-pagefind-body>
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <ol>
        <li><NuxtLink to="/keywords">Keywords</NuxtLink></li>
        <li aria-current="page">
          {{ lib.name }}
        </li>
      </ol>
    </nav>
    <p class="eyebrow">
      Library · DocTest {{ index.version }}
    </p>
    <h1>{{ lib.name }}</h1>
    <ContentRenderer v-if="overview" :value="overview" class="prose overview" />

    <h2 id="importing">
      Importing
    </h2>
    <CodePlate :code="`Library    ${lib.importName}`" language="robot-repl" :line-numbers="false">
      <pre class="shiki"><code><span class="line">Library    {{ lib.importName }}</span></code></pre>
    </CodePlate>
    <template v-if="lib.init && lib.init.args.length">
      <ArgumentTable :args="lib.init.args" :caption="`Import arguments of ${lib.name}`" />
      <DocSegments :segments="lib.init.segments" />
    </template>
    <p v-else>
      This library takes no import arguments.
    </p>

    <h2 id="keywords">
      Keywords
    </h2>
    <ul class="keyword-list">
      <li v-for="kw in lib.keywords" :key="kw.path">
        <NuxtLink :to="kw.path">
          {{ kw.name }}
        </NuxtLink>
        <!-- eslint-disable-next-line vue/no-v-html -->
        <span v-html="kw.shortdocHtml" />
      </li>
    </ul>

    <template v-if="lib.shared.length">
      <h2 id="shared">
        Shared with {{ lib.shared[0].owner }}
      </h2>
      <p>
        {{ lib.name }} also includes these keywords. They are documented once,
        on the {{ lib.shared[0].owner }} pages.
      </p>
      <ul class="keyword-list">
        <li v-for="kw in lib.shared" :key="kw.path">
          <NuxtLink :to="kw.path">
            {{ kw.name }}
          </NuxtLink>
          <!-- eslint-disable-next-line vue/no-v-html -->
          <span v-html="kw.shortdocHtml" />
        </li>
      </ul>
    </template>

    <template v-if="lib.archive.length">
      <h2 id="older-versions">
        Older versions
      </h2>
      <ArchiveList :library="lib.name" :versions="lib.archive" />
    </template>

    <h2 id="library-documentation">
      Library documentation
    </h2>
    <DocSegments :segments="lib.segments" />
  </article>
</template>
