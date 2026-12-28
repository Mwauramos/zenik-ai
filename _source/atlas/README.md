# Atlas | Kenya Health Research Assistant

[**Live Demo**](https://mwauramos.github.io/zenik-ai/projects/atlas/demo/) · [Case Study](https://mwauramos.github.io/zenik-ai/projects/atlas/) · [Sample PDF](https://mwauramos.github.io/zenik-ai/projects/atlas/demo/Atlas-Evidence-Brief.pdf) · [Evaluation](VALIDATION.md)

Atlas helps a reviewer move from a literature query to an evidence table with traceable citations. The catalogue covers access to healthcare in Kenya. The live literature tab supports wider topics.

## Start

With Python 3 installed, open a terminal in the repository’s `_source/atlas` folder and run:

    python -m http.server 8000 --bind 127.0.0.1 --directory dist

On Windows, use py instead of python if needed. Open http://127.0.0.1:8000/ in a recent browser. Use HTTP on loopback or HTTPS for PDF modules. No API key, account or paid model is required to run the local workspace. Live providers can impose limits. A file:// launch can prevent module imports.

## Five workflows

1. Search the eight indexed summaries. Try "Nairobi congestion" or "pentavalent". Check the abstract and interpretation notes before adding a study. Results are ranked candidates.
2. In Online, search "Kenya immunisation travel time" in PubMed via Europe PMC or OpenAlex. Open a record to select numeric sentences. The query goes to the named provider. Search results may change. The provider links are an alternative when the API cannot respond. Each request asks for up to 12 records. This is not a systematic search.
3. In Extract, paste a public abstract or read the sample PDF. The local PDF.js module reads the text layer in a browser worker. The file limit is 20 MiB, 150 pages and two million extracted characters. No OCR, image analysis or dedicated table parser is included. Multi-column layouts can affect reading order. The pasted-text tool selects candidate sentences for inspection only. PDF and online excerpt buttons add a source locator to Brief.
4. In Verify, use a DOI or PMID. Unknown identifiers can be checked online against PubMed records via Europe PMC. Audit library checks eight IDs, normalized titles, DOIs and publication years. Numerical and wording checks compare with the displayed summary or external abstract, not a full paper. A matching number can still refer to the wrong population or outcome.
5. In Brief, select Compare vaccination studies when the brief is empty. Download CSV, Markdown or use your browser's print-to-PDF option. Check all quotations, denominators, study designs and rights before sharing. Review selections reset on reload. Clearing a PDF leaves selected excerpts in Brief until removed. Exports include the source filename for selected PDF excerpts.

## How it works

The browser fits a small multinomial naive Bayes topic classifier to five topic labels from eight studies, with equal priors and add-one smoothing. It combines label agreement with frequency-weighted keyword matching, a controlled vocabulary and field weights. This is a transparent small-data baseline. The optional Suggest terms control uses an already available on-device LanguageModel API. Suggestions are restricted to vocabulary from the catalogue and require a click to apply. Unavailable browsers continue with local search. No hosted language model is involved. A model never writes the cited findings. Synthesis uses curated study notes, four paired comparisons and user-selected excerpts. No automatic meta-analysis or clinical recommendation.

The curated records are paraphrases based on PubMed abstracts. See dist/records.js for titles, identifiers and locators. No publisher full texts, private source documents, API credentials or saved user sessions are distributed. Use permitted documents. Online providers receive search requests and normal network metadata. Local PDF content is never sent by this app. Review all exports before sharing.

## Reproduce

With Node 24, run node --test test.cjs. No dependency install is needed. Run node evaluate.cjs and node challenge.cjs to regenerate the JSON on stdout. The challenge compares the archived Phase 1 engine against the new engine. See VALIDATION.md for test design and limitations. The optional sample.py regenerates the sample report with Python and ReportLab.

PDF.js 5.6.205 is bundled in dist/pdfjs with its Apache 2.0 licence. The example report is an Atlas summary and contains links to the original studies. Its percentages describe different endpoints.
