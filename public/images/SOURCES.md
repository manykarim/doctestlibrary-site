# Sources of the site's images

Every image under `public/` other than the generated figures
(`public/figures/`, see `figures/manifest.json`) needs an entry here, by its
path relative to `public/`. The build fails on an image without one.

| File | Origin |
|---|---|
| `favicon.svg` | The DocTest mark, drawn for this site (`app/components/DocTestMark.vue`). |
| `og.png` | Rendered by `scripts/build-og.mjs` from the mark and the site's fonts. |
| `downloads/label_reference.png` | Copy of the figure input of the same name (see `figures/inputs/SOURCES.md`), for the quick start. |
| `downloads/label_candidate.png` | Copy of the figure input of the same name, for the quick start. |
| `images/dashboard-run.png` | Screenshot of doctest-dashboard 0.37.0 showing the figure run (`scripts/browser/dashboard-shots.mjs`). |
| `images/dashboard-viewer.png` | Screenshot of the comparison viewer of doctest-dashboard 0.37.0, same run. |
| `images/dashboard-mask-editor.png` | Screenshot of the mask editor of doctest-dashboard 0.37.0, same run. |
