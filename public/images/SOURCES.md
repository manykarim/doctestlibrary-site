# Sources of the site's images

Every image under `public/` other than the generated figures
(`public/figures/`, see `figures/manifest.json`) needs an entry here, by its
path relative to `public/`. The build fails on an image without one.

| File | Origin |
|---|---|
| `favicon.svg` | The DocTest mark, drawn for this site (`app/components/DocTestMark.vue`). |
| `og.png` | Rendered by `scripts/build-og.mjs` from the mark and the site's fonts. |
