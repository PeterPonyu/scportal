# SCPortal

One search over several public single-cell sites: which study, metric or method is shown where, and where its paper and code are.

**https://peterponyu.github.io/scportal/**

## Pages

| Page | What it does |
|------|--------------|
| [Start](https://peterponyu.github.io/scportal/) | Search over all records, with one mark for each of them |
| [Data sets](https://peterponyu.github.io/scportal/datasets/) | Table of the public studies, by tissue, organism, assay and site |
| [Simulated](https://peterponyu.github.io/scportal/explorer/) | 320 simulated runs, 16 shapes at 20 levels of continuity, with six metrics of the latent space |
| [Metrics](https://peterponyu.github.io/scportal/benchmarks/) | What each metric measures, which direction is better, and which site defines it |
| [Methods](https://peterponyu.github.io/scportal/models/) | The methods by kind, 13 of them with their own article and package |
| [Choose a method](https://peterponyu.github.io/scportal/autoselect/) | Demonstration with made-up scores: how the weights change an order; below it the published methods |
| [About](https://peterponyu.github.io/scportal/about/) | Sources, author, licence |

## Data

| File | Content |
|------|---------|
| `data/public-index.json` | Studies, metrics, methods and the sites that show them. The same records are at [/assets/chain/chain.json](https://peterponyu.github.io/assets/chain/chain.json) |
| `data/study-tissues.json` | Tissue and a short description of the sample for each study, written by hand from the GEO records |
| `data/metric-notes.json`, `data/method-notes.json`, `data/further-packages.json` | One sentence of explanation for each entry |
| `data/published-methods.json` | The 13 methods with article, journal, year and code |
| `data/simulated-runs.json`, `public/simulated-runs.bin` | Metric values and cells of the simulated runs, made from the files of the [iAODE explorer](https://peterponyu.github.io/iAODE/explorer/) by `scripts/build_simulated_runs.mjs` |
| `data/router/` | Invented methods, data sets and scores of the demonstration |
| `public-graph.manifest.json` | Addresses of the sites. The home page keeps a copy, so change it only when an address changes |

`app/core/` and `validation/` hold a ranking engine and its tests on the invented data. The demonstration uses its rules for which method suits which question.

## Development

Node 22 (22.22.2 or newer) is needed.

```bash
npm ci
npm run dev       # http://localhost:3000/scportal/
npm run check     # lint, tests, types, build, checks of the built pages
```

`npm run generate` writes the static site to `.output/public`. A push to `main` runs `npm run check` on GitHub and publishes the result.

The look comes from `public/family.css`, `public/theme.js` and `public/fonts/`, which all sites share; styles that only this site needs are in `app/assets/scportal.css`.

## Licence and contact

The code is under the [MIT licence](LICENSE), the fonts are under the [SIL Open Font License](public/fonts/OFL.txt). The studies and articles belong to their authors; please cite them.

Zeyu Fu, fuzeyu99@126.com, https://peterponyu.github.io/
