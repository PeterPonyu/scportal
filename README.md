# SCPortal

Search and browse single-cell data sets, metrics and methods, with links to their pages, papers and code.

**https://peterponyu.github.io/scportal/**

## Pages

| Page | What it does |
|------|--------------|
| [Start](https://peterponyu.github.io/scportal/) | Search over all records |
| [Data sets](https://peterponyu.github.io/scportal/datasets/) | 214 public studies by tissue, organism, assay and site |
| [Simulated](https://peterponyu.github.io/scportal/explorer/) | 320 simulated trajectories in 16 shapes, with six latent-space metrics |
| [Metrics](https://peterponyu.github.io/scportal/benchmarks/) | Definition, direction and range of 26 metrics |
| [Methods](https://peterponyu.github.io/scportal/models/) | 13 published methods, and the baselines they are compared with |
| [Choose a method](https://peterponyu.github.io/scportal/autoselect/) | Interactive demo of criteria and rankings, with example scores |
| [About](https://peterponyu.github.io/scportal/about/) | Contents, author, licence |

## Data

| File | Content |
|------|---------|
| `data/public-index.json` | Studies, metrics, methods and their pages. Also at [/assets/chain/chain.json](https://peterponyu.github.io/assets/chain/chain.json) |
| `data/study-tissues.json` | Tissue and sample of each study |
| `data/metric-notes.json`, `data/method-notes.json`, `data/further-packages.json` | Short definition of each entry |
| `data/published-methods.json` | The 13 methods with article, journal, year and code |
| `data/simulated-runs.json`, `public/simulated-runs.bin` | Cells and metric values of the simulated trajectories, built by `scripts/build_simulated_runs.mjs` |
| `data/router/` | Example methods, data sets and scores of the demo |
| `public-graph.manifest.json` | Addresses of the sites; the homepage keeps a copy |

`app/core/` and `validation/` hold the ranking engine and its tests.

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

The code is under the [MIT licence](LICENSE), the fonts are under the [SIL Open Font License](public/fonts/OFL.txt). Please cite the articles of the studies and methods you use.

Zeyu Fu, fuzeyu99@126.com, https://peterponyu.github.io/
