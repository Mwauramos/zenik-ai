# Kenya Health Facility Atlas

[Live demo](https://mwauramos.github.io/zenik-ai/projects/kenya-facilities/) · [Case study](https://mwauramos.github.io/zenik-ai/projects/kenya-facilities/#study) · [County data](../../projects/kenya-facilities/counties.csv) · [GeoJSON](../../projects/kenya-facilities/counties.geojson) · [Validation](../../projects/kenya-facilities/validation.json)

Where did registered facilities report weekend opening in 2020? Of 12,394 Kenyan registry entries, 3,744 reported weekend hours. In Mombasa, the share was 155/308 (50.3%), compared with 110/348 (31.6%) in Kilifi. Use the county selector, choose a second county and switch layers. CSV and GeoJSON contain the same 47 aggregate records.

## Reproduce

Keep the portfolio directory structure. Use Python 3.12 with the GDAL command-line tools ogr2ogr and ogrinfo including SQLite spatial support (tested with GDAL 3.10.3). From this directory run the following commands in a virtual environment.

```sh
python -m pip install -r requirements.txt
python pipeline.py
python -m unittest -v
python -m http.server 8000 --directory ../..
```

Open http://localhost:8000/projects/kenya-facilities/. The first run fetches two commit-pinned files and verifies SHA-256. To run offline place the matching snapshots in raw/registry.csv and raw/counties.gpkg. Subsequent runs reuse checked inputs. Run the build before the tests. The tests compare all 47 aggregates with raw records, check invalid inputs, geometry validity, evaluation fold sizes and deterministic rebuilds. Toolchain changes can affect byte-level tests. Serve only reviewed static outputs in production.

## Analysis

I read the register as strings, checked for full duplicates, and retained 46 rows carrying the literal missing code None. The remaining 12,348 codes are distinct. Identity across uncoded entries cannot be verified. I matched county names after removing punctuation and mapped Tharaka to Tharaka Nithi. No facility locations were inferred. I simplified polygons at 0.012 degrees and rounded for display. Independent simplification can introduce small seams. Do not use the output to settle boundaries or compute precise areas.

County shares divide Yes flags for Open_weekends and Open_whole_day, or Ministry of Health in Owner type, by all entries. Whole-day and weekend flags do not establish continuous service. National figures pool entries. Colour ranges vary by layer. These data cannot establish current service availability or population access.

## Spatial validation

I clustered 47 unsimplified WGS84 county centroids into five blocks with K-means (30 starts, seed 42). Longitude and latitude are a local approximation for grouping near the equator. Each block was held out once. This limits county overlap but does not ensure independence across boundaries. Fold sizes range from 545 to 5,516 rows.

A one-hot logistic regression used owner type, facility category and KEPH level only. Missing categories form their own level. Each encoder and model was fitted inside its training fold. Unknown categories at evaluation were ignored. Each baseline predicts the training share of weekend flags. Pooled out-of-fold Brier score was 0.16816 versus 0.21131 for the baseline. Pooled ROC AUC was 0.768. The baseline is constant within each fold but varies between folds. Scores describe register labels on this snapshot, not future hours. No individual predictions are published.

## Attribution

- [Kenya Ministry of Health, Kenya Master Health Facility List, 2020](https://open.africa/dataset/kenya-master-health-facility-list-2020), Creative Commons Attribution, via [MrLoU1s/afya-atlas CSV mirror](https://github.com/MrLoU1s/afya-atlas/blob/132e2b76c9a107fd2568fcd06e7b0031087a18b0/data/raw/kmhfl-facilities-2020.csv). County aggregates derived from the mirrored register. The mirror identifies the May 2020 snapshot. Source currency beyond that date is unknown.
- [geoBoundaries](https://www.geoboundaries.org/) gbOpen KEN ADM1 via [cached county GeoPackage](https://github.com/Mwauramos/geospatial-disease-burden/blob/f578dff9b9a4324b7591bd05742e9d47a4646097/data/kenya_counties.gpkg), simplified and joined here. The cache does not document an exact boundary release date. The earlier project's simulated disease records are excluded.

## Spatial delivery

[Download the Cloud Optimized GeoTIFF](../../projects/kenya-facilities/county-weekend.tif). Every 1 km EPSG:6933 cell inherits its county's percentage of May 2020 register entries flagged for weekends. NoData is −9999. Simplified borders and cell centres make this a display layer only. It cannot locate facilities or measure service access. Use the county CSV for analysis.

[Pipeline](spatial/pipeline.py) and [isolated database tests](spatial/test_refresh.py) run in the [workflow](../../.github/workflows/geospatial.yml). The temporary PostGIS database tests repeated refreshes and rollback. No live database is exposed.
