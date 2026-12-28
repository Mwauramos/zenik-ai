# Pumba release review · 28 December 2026

**Recommendation** — Suitable for demonstration with the limitations below. Keep real incoming calls and business scheduling offline. No service was deployed.

## Evaluation
The source catalogue is a snapshot of 31 ZENIK.AI projects. The user messages in this evaluation are authored test scripts, with expected labels assigned during development and no independent review. No callers or real audio were sampled. The two test sets use the same catalogue and related intents. The second set was written after development changes, then scored once before any replay. It is a challenge set, not independent evidence of generalization.

| Final outcome | Phase 5 on development | Phase 6 on development | Phase 6 new scripts |
|---|---:|---:|---:|
| Project | 18/20 | 20/20 | 11/16 |
| Follow-up | 8/8 | 8/8 | 6/6 |
| Clarification | 4/4 | 4/4 | 4/4 |
| Unsupported request declined | 4/8 | 8/8 | 4/8 |
| Action | 7/8 | 8/8 | 6/6 |
| Total | 41/48 | 48/48 | 31/40 |

The scorer runs the JavaScript send function with catalogue search, browser controls stubbed, and a fresh state per script. A project decision requires the expected catalogue index and links from that record. Other decisions use fixed response types. Scoring covers the final route, not the quality of every word or intermediate turn, successful external navigation, speech recognition, or action completion. See evidence/challenge.json and the interactive case study for all nine misses. In particular, broad words such as model or retail can cause irrelevant matches. The next review should use independent labels, new paraphrases and unrelated questions with similar vocabulary.

Development changes added a negative-intent check, out-of-scope filters and phrase normalization. The model fixture now uses an unmatched scan request because a former prompt routes directly. The baseline was recorded against the previous release and retained. To reproduce that baseline, unpack Pumba-Phase5.zip into a sibling directory named phase5 and run node evaluate.cjs ../phase5 cases.json. The new scripts do not tune the model. Use python verify.py for a clean rebuild, test and per-case replay. The workflow checks reproducibility, not a minimum production accuracy. Hosted CI is unverified.

## Performance and review
- Node v24.24.0, 50 timed passes through 40 dialogues after one warmup pass. Median 0.0155 ms and p95 0.045 ms per scripted dialogue in a stub environment. This excludes DOM rendering, networking, speech, the model and phone services.
- The loopback calendar returned 200 successful sequential availability responses after five warmups, using a new HTTP connection per request and an empty temporary database. Median 0.801 ms and p95 0.983 ms. Run python bench.py for a new environment-specific sample.
- One of eight simultaneous requests for a single slot succeeded in the database test. The hosted-on-loopback browser test used a temporary database and verified topic carryover, confirmation, calendar text and cancellation. No real invitations were sent.
- Qt WebEngine simulation checked the static page at 320, 390 and 1280 pixels in light and dark. The evidence log shows viewport width, scroll width, theme and error count. The test used speech fixtures. The HTML preview and the launcher are distinct builds.

## Deployment and privacy
To stage the static demo on an HTTPS host, copy only the contents of public/ to a new isolated directory. Keep index.html beside case-study.html. Preserve exact HTML bytes and disable automatic script rewriting. Smoke test the case study link, RAG disambiguation, a temporary appointment, browser refresh and microphone-denial fallback. Roll back by restoring the prior static directory. No hosted deployment workflow is enabled.

Static JavaScript has no fetch calls to either local endpoint. A content policy allows the embedded script by hash. Bookings disappear on page refresh. Audio may still be sent to browser speech providers. Links, downloads and email drafts are user-controlled. The static preview retains the portfolio contact address. Never enter confidential data.

The Python launcher is single-operator only. It checks host and origin for mutations and stores local bookings. There is no user authentication, role separation, automatic retention policy or live calendar sync. Never expose this server to the internet. The optional local inference service can see unmatched questions and recent project IDs if enabled. No real model ran in this review. Code and inventory checks do not constitute an independent security audit.

The Twilio adapter is separate. See TELEPHONE.md for protected staging and transfer controls. No number was provisioned, no call occurred and no live signature, transfer or speech services were tested.

## Speech evidence still required
Use Test my microphone with consenting speakers on their own devices. Read the 12 public prompts, save the session JSON and retain failures. Do not collect names or audio. Run python speech_report.py session1.json session2.json on distinct exports from this build. It pools edits over recognized reference words and separates correct routes per recognized prompt from correct routes per attempt. Different files may represent the same speaker. The tool trusts app-generated counts and cannot validate pronunciation, identity or locale. No word error rate, accent performance, or telephone latency has been estimated yet.
