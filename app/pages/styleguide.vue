<script setup lang="ts">
import tokensCss from '~/assets/css/tokens.css?raw'

usePageMeta({
  title: 'Style guide',
  description: 'Every design token and component of the DocTest documentation site, in each state, for review.',
})

// Token names from the light block, grouped by the comment above them.
const css = tokensCss.slice(tokensCss.indexOf(':root {'), tokensCss.indexOf('@media'))
const groups: { title: string, names: string[] }[] = []
for (const line of css.split('\n')) {
  const heading = line.match(/^\s*\/\*\s*([^*:]+?)(?::.*)?\s*\*\/\s*$/)
  if (heading) groups.push({ title: heading[1].trim(), names: [] })
  const token = line.match(/^\s*--([\w-]+)\s*:\s*#/)
  if (token && groups.length) groups.at(-1)!.names.push(token[1])
}
const colorGroups = groups.filter(g => g.names.length)

const { data: plates } = await useAsyncData('sample-plates', () => queryCollection('samples').path('/samples/plates').first())
const { data: components } = await useAsyncData('sample-components', () => queryCollection('samples').path('/samples/components').first())
const { data: figures } = await useAsyncData('sample-figures', () => queryCollection('samples').path('/samples/figures').first())
</script>

<template>
  <div class="styleguide">
    <p class="eyebrow">Style guide</p>
    <h1>Tokens and components</h1>
    <p>
      Every color, face and component of the site. Switch the theme to check
      both. This page is the review surface for design changes.
    </p>

    <section v-for="group in colorGroups" :key="group.title">
      <h2>{{ group.title }}</h2>
      <ul class="swatches">
        <li v-for="name in group.names" :key="name">
          <span class="swatch" :style="{ background: `var(--${name})` }" />
          <code>--{{ name }}</code>
        </li>
      </ul>
    </section>

    <section>
      <h2>Code and terminal</h2>
      <p>Rendered from <code>content/samples/plates.md</code>, highlighted at build time.</p>
      <ContentRenderer v-if="plates" :value="plates" />
    </section>

    <section>
      <h2>Content components</h2>
      <p>Rendered from <code>content/samples/components.md</code>.</p>
      <ContentRenderer v-if="components" :value="components" />
      <p><Verified version="0.37.0" /></p>
    </section>

    <section>
      <h2>Comparison figures</h2>
      <p>Rendered from <code>content/samples/figures.md</code>; data from <code>figures/manifest.json</code>.</p>
      <ContentRenderer v-if="figures" :value="figures" />
    </section>

    <section>
      <h2>Theme toggle</h2>
      <p>Shown only with JavaScript; it switches the theme and remembers the choice.</p>
      <ThemeToggle />
    </section>

    <section>
      <h2>Mark</h2>
      <div class="mark-row">
        <div class="mark-tile">
          <DocTestMark :size="96" title="DocTest" />
        </div>
        <div class="mark-tile">
          <DocTestMark :size="48" />
        </div>
        <div class="mark-tile">
          <DocTestMark :size="24" />
        </div>
        <div class="mark-tile">
          <img src="/favicon.svg" width="32" height="32" alt="Favicon">
        </div>
      </div>
    </section>

    <section>
      <h2>Type</h2>
      <p class="type-sample display">
        Space Grotesk — headings, labels, buttons
      </p>
      <p class="type-sample text">
        Inter — running text. DocTest compares a reference with a candidate
        and reports the regions that differ.
      </p>
      <p class="type-sample mono">
        JetBrains Mono — Compare Images    reference.png    candidate.png
      </p>
      <h1>Heading 1</h1>
      <h2>Heading 2</h2>
      <h3>Heading 3</h3>
      <p>
        Body text with a <a href="#top">link</a> and <code>inline_code</code>.
      </p>
    </section>

    <slot />
  </div>
</template>

<style scoped>
.styleguide {
  padding-bottom: var(--space-8);
}

.swatches {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: var(--space-3);
  list-style: none;
  padding: 0;
}

.swatches li {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.swatch {
  width: 40px;
  height: 40px;
  flex: none;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius);
}

.mark-row { display: flex; flex-wrap: wrap; gap: var(--space-4); align-items: end; }
.mark-tile { padding: var(--space-4); background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius); }

.type-sample.display { font-family: var(--font-display); font-size: 1.6rem; }
.type-sample.text { font-family: var(--font-text); }
.type-sample.mono { font-family: var(--font-mono); }
</style>
