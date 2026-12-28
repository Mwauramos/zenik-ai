# Phase 8 · Browser trial and static release candidate

See [TRIAL.md](TRIAL.md) for testing and hosting. No measured human audio, hosted CI, real phone call or publication. The text engine is unchanged from Phase 7.

The simulated browser-to-Python export test injects 12 known phrases plus unsupported, permission-denied and empty events. The expected accounting is 12 recognised, 15 attempts and 0.80 correct per attempt. These are fixed test inputs only. Six Qt WebEngine checks covered light and dark layouts at 320, 390 and 1280 pixels using simulated events. The new export includes a random per-session ID, not a speaker ID. Use speech_report.py for v4 files.

# Phase 7 · Pumba routing review

This release is a local demonstration. Open public/case-study.html for the results and public/index.html for the interactive receptionist. No calls, emails or real bookings were made.

| Final decision | Phase 6 | Phase 7 |
|---|---:|---:|
| Project | 10/16 | 13/16 |
| Follow-up | 4/4 | 4/4 |
| Clarification | 1/2 | 1/2 |
| Outside scope | 2/12 | 10/12 |
| Action or refusal | 5/6 | 6/6 |
| Total | 22/40 | 34/40 |

The 40 scripts in review.json were authored before the Phase 7 code changes. The developer knew their contents. Treat these as regression evidence only. The project catalogue is real, the prompts are scripted, and there was no independent label review. See evidence/review-before.json and evidence/p7-review.json. Run node evaluate.cjs ../pumba6 review.json with an unpacked Phase 6 sibling to repeat the comparison. The engine uses deterministic catalogue rules with no model or audio. No independent measurement of user success is available.

All 48 development and 40 previously scored challenge scripts now pass. These earlier cases informed the changes. Historical results remain in PHASE6.md and the original evidence files. The six new misses are listed in the case study. Broad filters can reject legitimate questions, and related terms can still trigger irrelevant projects. Next, test natural requests with consenting speakers and independent labels before expanding the rule set.

Run python verify.py from the project directory. Static UI checks cover 320, 390 and 1280 pixel widths in light and dark mode with speech fixtures. Hosting, real telephony, speaker performance and model inference remain unverified. Keep the Python launcher on loopback.
 
Static JavaScript has no fetch calls to either local endpoint. A content policy allows the embedded script by hash. Bookings disappear on page refresh. Audio may still be sent to browser speech providers. Links, downloads and email drafts are user-controlled. The static preview retains the portfolio contact address. Never enter confidential data.

The Python launcher is single-operator only. It checks host and origin for mutations and stores local bookings. There is no user authentication, role separation, automatic retention policy or live calendar sync. Never expose this server to the internet. The optional local inference service can see unmatched questions and recent project IDs if enabled. No real model ran in this review. Code and inventory checks do not constitute an independent security audit.

The Twilio adapter is separate. See TELEPHONE.md for protected staging and transfer controls. No number was provisioned, no call occurred and no live signature, transfer or speech services were tested.

## Speech evidence still required
Use Test my microphone with consenting speakers on their own devices. Read the 12 public prompts, save the session JSON and retain failures. Do not collect names or audio. Run python speech_report.py session1.json session2.json on distinct exports from this build. It pools edits over recognized reference words and separates correct routes per recognized prompt from correct routes per attempt. Different files may represent the same speaker. The tool trusts app-generated counts and cannot validate pronunciation, identity or locale. No word error rate, accent performance, or telephone latency has been estimated yet.
