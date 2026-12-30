# ZENIK.AI · Amos Mwaura

[**Open the portfolio**](https://mwauramos.github.io/zenik-ai/) · [Browse projects](https://mwauramos.github.io/zenik-ai/#projects) · [CV (PDF)](https://mwauramos.github.io/zenik-ai/Amos-Mwaura-CV.pdf)

This repository hosts my data science and applied AI portfolio. The catalogue links to live applications, research reports and reproducible code. The projects below include their source here.

| Interactive project | Try it | Source |
| --- | --- | --- |
| [Kenya Health Facility Atlas](https://mwauramos.github.io/zenik-ai/projects/kenya-facilities/) | Explore 12,394 register entries and inspect the spatial analysis. | [Python and GIS](_source/kenya-facilities/) |
| [Weekend opening](https://mwauramos.github.io/zenik-ai/projects/weekend-study/) | Compare county neighbourhood definitions and read the [statistical report](https://mwauramos.github.io/zenik-ai/projects/weekend-study/report.html). | [R and Shiny](_source/weekend-study/) |
| [Atlas research assistant](https://mwauramos.github.io/zenik-ai/projects/atlas/demo/) | Search eight Kenyan studies and trace a research brief to the papers. | [Retrieval and tests](_source/atlas/) |
| [Pumba](https://mwauramos.github.io/zenik-ai/projects/pumba/) | Ask about a project by text or voice. Speech recognition depends on the browser. | [Conversation logic and trials](_source/pumba/) |

## More demos

[Retail analytics](https://mwauramos.github.io/zenik-ai/projects/retail-sales/companion.html) · [AI evaluation](https://mwauramos.github.io/zenik-ai/projects/ai-evaluation-observability-platform/demo/) · [Document search](https://zenik-document-intelligence.streamlit.app/) · [Invoice OCR](https://mwauramos.github.io/invoice-document-intelligence/)

## Run locally

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [localhost:8000](http://localhost:8000/). External apps and hosted reports still require an internet connection.

The [portfolio workflow](.github/workflows/portfolio.yml) checks project evidence, the review worksheet, Pumba’s catalogue and Atlas tests. Run the core checks with Python 3 and Node.js 22.

```sh
python3 _source/verify_portfolio.py
node --test _source/review.test.cjs
(cd _source/atlas && node --test test.cjs)
(cd _source/pumba && python3 -m unittest test_trial)
```
