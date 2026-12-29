# Weekend opening across Kenya

[Interactive study and R Shiny launch](https://mwauramos.github.io/zenik-ai/projects/weekend-study/) · [Quarto report](https://mwauramos.github.io/zenik-ai/projects/weekend-study/report.html) · [Two-page PDF](https://mwauramos.github.io/zenik-ai/projects/weekend-study/report.pdf)

This study extends the [facility atlas](../kenya-facilities/) to test a spatial question. Do counties sharing a border show more similar weekend flags than randomly reassigned county shares? Click a point in the study, or launch the R app to compare two definitions of adjacency and two registry fields.

## Evidence

The primary global Moran’s I was 0.243 with one-sided Monte Carlo p = 0.0054. Nine additional point contacts changed I to 0.240. Local conditional tests found no county below the 5% Benjamini–Hochberg threshold. No present-day access claims follow from this result. The Shiny all-day view is descriptive. Inferential results refer only to weekend flags.

- [Global results](global.csv) include the 2.5% and 97.5% null quantiles. Pearson residuals from a quasi-binomial ownership model provide an exploratory diagnostic. The residual p-value assumes exchangeability and is not a formal adjusted test.
- [Local results](local.csv) contain proportions, the equally weighted neighbour mean, degree, local statistic, simulated two-sided p and BH-adjusted q. Each county's contribution uses the sample standard deviation. The local null fixes its share and samples adjacent values without replacement.
- [R server checks and Quarto build](https://github.com/Mwauramos/zenik-ai/actions/runs/52339278591). The [validation workflow](../../.github/workflows/weekend-study.yml) compares county inputs with the atlas, reruns the analysis, checks published estimates, tests all four Shiny control combinations and renders the report. Plotting and click selection now use the same percentage units. [Session details](session.txt).

## Reproduce

From this folder, use R 4.3.3 or a compatible release with shiny, knitr and rmarkdown, plus Quarto (tested with 1.11.10).

```sh
Rscript analysis.R
Rscript tests.R
quarto render report.qmd
Rscript -e 'shiny::runApp(".")'
```

The first command uses base R and seed 20261228. Run the Shiny command separately to serve the dashboard interactively. The included inputs are sufficient. To regenerate edges.csv, obtain the hash-verified GeoPackage with the preceding Python atlas pipeline and run python graph.py with GDAL 3.10.3. Dimension 1 denotes shared borders and 0 denotes point-only contacts.

For the web edition, install lz-string 1.4.4 in Node and run node share.cjs. The code and aggregate inputs are compressed into a Shinylive URL fragment. The host provides the webR runtime. Initial loading needs an internet connection. Run python print.py with lxml, Pillow and ReportLab for the PDF derived from the rendered Quarto HTML. Keep the existing directory structure and serve the portfolio root for theme support.

## Data

The 47 county rows are copied from the [atlas aggregates](../../projects/kenya-facilities/counties.csv). Adapted from the [Kenya Ministry of Health register via openAFRICA](https://open.africa/dataset/kenya-master-health-facility-list-2020) and [geoBoundaries](https://www.geoboundaries.org/) Kenya ADM1, with source snapshots and attribution in the [pipeline notes](../kenya-facilities/README.md). No patient records. Boundary vintage is uncertain. Counts represent registry entries, including 46 without a code.

## Spatial regression

[Rendered analysis](../../projects/weekend-study/spatial-model.html) · [Model estimates](../../projects/weekend-study/spatial-model.csv). Run Quarto on spatial-model.qmd from this directory for the complete regression report. The portfolio version uses the rendered report body with a lightweight responsive stylesheet. Source and checks are in spatial-error.R and the weekend-study workflow. This is an ecological analysis of register flags in May 2020.
