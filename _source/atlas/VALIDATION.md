# Atlas | Validation and failure analysis

## Retrieval

| Measure | Phase 1 | Current |
|---|---:|---:|
| Known study queries, intended paper first | 14/16 | 16/16 |
| Known unrelated queries, empty results | 3/4 | 4/4 |
| Fresh study queries, intended paper first | 29/32 | 30/32 |
| Fresh unrelated queries, empty results | 6/12 | 8/12 |

The original 20 cases informed development. The 44 additional queries were written after implementing the new ranking rules, using four prompts per paper and 12 unrelated prompts. Both engines ran on the same eight publications. An expected match requires the target PMID at rank one. An unrelated query passes only if no paper is returned. No independent human reviewer or external test corpus was available. The new split tests phrasing on the same collection and is not an independent estimate of generalisation. It evaluates document routing, not medical correctness or generated answers.

The two missed study prompts were "immunising sites for children" and "public ED services in Kenya". Neither target was in the top three. The four unrelated prompts that produced results concerned private banking, subscription prices, public transport fares and congestion in ports. A matched word can dominate an unrelated topic. The search screen identifies suggestions as keyword matches. Empty results and overmatching remain possible. Inspect evidence/challenge.json for all 44 outcomes, results.json for regression cases and evidence/phase1.json for historical outcomes.

## Browser observations

During preview both providers returned 12 results for Kenya immunisation travel time. An OpenAlex abstract sentence reached the comparison table with its locator. External PMID 43039463 matched in Europe PMC. All eight local records matched live metadata on the four fields in Verify. No claim-level human verification occurred. Numeric checks flagged a substituted 91% on PMID 32933501. An optional on-device generative model was unavailable, so only its fallback was observed.

The two-page Atlas evidence brief yielded text on both pages. The second page returned the two numerical findings separately and a chosen passage retained its page number. Early testing exposed heading and reference contamination. Layout segmentation and URL filtering corrected those errors on this sample. Scans and other PDF layouts were not benchmarked. The sample is a derived report, not an independently annotated extraction dataset. Both CSV and Markdown downloads started in the browser. Print output varies with browser settings.

## Scope

The ten Node test groups cover both replay sets, malformed or withdrawn records, duplicate URLs, inverted index reconstruction, claim and identifier checks, synthesis references, sentence extraction, request construction, CSV safety and topic classification. Provider parsing includes fixtures. No hosted CI, paid model, accuracy guarantee, independent clinical assessment or external peer review is claimed.

## Search regression replay

[Current replay](evidence/replay.json) ranks all 32 known studies' queries correctly across eight records and declines 12/12 unrelated searches. The search now expands ED, clarifies childhood vaccine sites and rejects selected out-of-scope terms. Rules were developed after inspecting these queries. This is regression evidence only. Lexical exclusions can suppress valid mixed-topic searches. External provider search is separate. Run node --test test.cjs to replay both historical and current versions.
