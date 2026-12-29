# Pumba · AI Voice Receptionist
A portfolio receptionist for Amos Mwaura. The public demo reads a snapshot of the 27 current portfolio cards. Links and descriptions come from the homepage.

[**Live Demo**](https://mwauramos.github.io/zenik-ai/projects/pumba/) · [Case Study](https://mwauramos.github.io/zenik-ai/projects/pumba/case-study.html) · [Test the microphone](https://mwauramos.github.io/zenik-ai/projects/pumba/#lab) · [Results and limitations](RELEASE.md)

The historical evaluation used the 31-card catalogue from commit `0cefefc1d929c5036abbc2447fab81c16a2a4bc8`. On 40 scripted text conversations, 34 reached the expected final route, up from 22 with Phase 6. The same developer wrote the tests and rules. Six misses are documented. No human speech or telephone accuracy has been measured. The code includes provider adapters and a temporary scheduling demonstration.

[Microphone trial and deployment guide](TRIAL.md) · [Start the voice test](https://mwauramos.github.io/zenik-ai/projects/pumba/#lab)

## Rebuild the public catalogue

From this folder in a full checkout run `python publish_catalogue.py` with Python 3.12 and Node 22. It reads the homepage and generates the public demo and case study in `../../projects/pumba/`. It checks exact titles, repository follow-ups, topic requests, the 12 scripted microphone prompts, the export format and the static script hash. These are regression checks, not measured human speech performance.

Use `python speech_report.py session.json` for a local export. The prompt set and titles are versioned in `current-trial.json`. Do not pool sessions across versions. Keep audio and exports private.

The separate `python verify.py` command rebuilds the original local and telephone demos and checks the frozen catalogue scores. The original `public/` directory is a replay fixture. Deploy the current files in `projects/pumba/` from the portfolio root.

## Speaking to Pumba

For on-device transcription, choose **Enable local voice** and wait for Whisper ready. The optional worker downloads Transformers.js 2.17.2 and Whisper Tiny English from jsDelivr and Hugging Face. It transcribes short microphone clips on the device. Spoken replies may use an online voice. Use HTTPS or launch.py for worker access. The separate guided speech trial still tests browser recognition.

Choose Start voice conversation, wait for Listening and say “Retail sales”. A final transcript goes to chat automatically. If the browser keeps listening, choose Finish speaking. If only a partial transcript arrives, review it and select Send these words. With no transcript, use device dictation in the message box. Check microphone only measures sound and does not answer questions.

## Run

From the zenik-ai repository root, enter `_source/pumba`. Use Python 3.12 and Node 24. Only the two generated pages, public/transcribe.js and a screenshot belong in projects/pumba/. The check.yml.example file is a template for standalone use.

Run `python verify.py` to rebuild the demo, run tests and check all 128 text outcomes. Open public/case-study.html to inspect each new case and launch the demo.
Open Pumba-Receptionist.html for the catalogue and temporary calendar. For the local model option, extract everything, open PowerShell in the package folder, and run **py launch.py** (Python 3.9+). The browser opens a loopback address. Ctrl+C stops the server. Only the Python standard library is required.

Try this sequence
1. Type RAG, then the second one, then Where is the demo?
2. Type invoice OCR, then Can I see the code?
3. Type Compare them. Select a title and type Contact Amos.
4. Review the mail draft if you choose to open it. Start over clears the chat, topic memory and voice lab. It cannot retract a draft already opened in another app.

The handoff prepares a message with a project title and fixed greeting only. No transcript is attached. Nothing is sent automatically. Booking requests stay in a demonstration calendar. No phone provider is connected. The chat stays in page memory. Three distinct project IDs supply recent context. Comparisons display the two saved descriptions side by side in reading order. Other questions can miss or misroute. Catalogue links may change.

## Voice conversation
Start with **Start voice conversation** in a speech-enabled browser. The app asks before automatically sending recognized words. Speak when Listening appears. Try “RAG”, then “second”, then “tell me more”. Use **Interrupt and speak** to stop playback and listen immediately. Say “goodbye” while listening or press End conversation. The conversation is turn-based, with manual interruption. It stops at ten inputs, three minutes, hidden tabs, navigation, recognition errors or a handoff. For manual transcript review use Dictate one message instead. Browser support varies. Use text if speech is unavailable.

Voice session timing measures the mean interval from final transcript receipt to browser speech-start events. It excludes recognition time, does not measure phone-network delays and is unavailable if the engine omits the start event. The appointment button and contact draft stay under user control. The generated telephone adapter is separate. See TELEPHONE.md.

## Local appointments
1. Ask for Invoice OCR and then Book a meeting. Click Open local calendar. Alternatively, go straight to Appointments.
2. Choose a topic, date and time. Review the displayed request and select Request appointment. This holds the slot immediately.
3. Open Admin. Confirm or decline the request. Save .ics is available for upcoming confirmed appointments. The downloaded file is a local demo event. No invite or email is sent.
4. Cancel to release the slot. If you imported a calendar file, remove that copy separately. Rescheduling requires cancellation and a new request. Refresh to pick up another tab’s changes.

The preview uses tab memory only. The Python launcher serves the app on 127.0.0.1 and saves requests in ~/.pumba-receptionist/appointments.sqlite3 under your user profile. It stores random references, project indexes, slot times and status. Both views belong to a single local operator. There are no accounts, visitor identity checks, remote calendar sync or automated notifications. Do not expose this as a shared booking service. Start over resets conversation counters and chat while keeping appointments. Use the same catalogue order for existing records.

This illustrative policy uses East Africa Time, a 14-day window starting today, Monday through Friday starts at 09, 10, 11, 14, 15 and 16, 30 minutes each and one hour of advance notice. Holidays and personal calendar conflicts are not checked. Pending requests expire at their start time on refresh. Counts show active pending requests, future confirmations, all cancellations and available starts. The conversation counters measure session messages and responses including draft offers, never email delivery.

## Optional Ollama
Use a running local Ollama service and an already installed local text model with structured output. Check the local model name with ollama list. Default example is qwen2.5:3b. To override it, run py launch.py --model MODEL_NAME with the installed tag. Select Catalogue + Ollama. Try “extract line amounts from a scan”. Only unmatched questions invoke the model. The server calls http://127.0.0.1:11434/api/chat with the current question, up to three recent project IDs, and public titles and descriptions. No audio or full conversation is passed. Use a verified local model and avoid sensitive content. No automatic download, remote API key or external provider is configured.

The model proposes zero to three IDs. The server rejects malformed output and out-of-range IDs. The app ignores stale responses after reset. It uses stored descriptions and links. The model cannot invent a new URL, initiate handoff or send email. A valid ID can still be a poor match. On service failure the existing catalogue remains usable. This is constrained model-assisted routing, without free-form answer generation.

## Speech and evaluation
Use Check microphone to verify the input level locally. Dictation and conversation default to English (US), with Kenyan and UK English available. Voice Lab keeps its fixed en-KE setting for comparable trials. If the service fails, focus the message box and use keyboard voice typing. Voice capture and read-aloud may use browser-provider servers. Test my microphone offers 12 scripted prompts. The Voice Lab always uses isolated catalogue routing, even with Ollama selected. The JSON export omits transcripts and audio. Word error rate divides token edits by total reference words across recognized prompts. Failed attempts are tracked separately. Timings include speaking. No real accent or speech-quality claims.

## Verification
Run python build.py after source changes. Run node check.cjs, node dialogue.cjs, node integration.cjs, node calendar.cjs, node voice.cjs, node phone.cjs and python -m unittest. Tests use Node 18+ and Python. The server tests run with a stub provider on a loopback port. The optional command py verify_model.py MODEL_NAME checks three scripted requests against a real service and prints JSON. It probes the model directly, not end-to-end accuracy.

Local review passed six Node scripts and 21 Python tests, including 31 exact titles, 12 scripted prompts, contextual links, comparisons, draft preparation, response validation, model failure and stale response handling. The local Qt WebEngine review at 320, 390 and 1280 pixels in both themes used simulated recognition and included dialogue, permission errors and reset. The model provider was simulated. Real Ollama inference, voice hardware, actual mail client opening, external link availability, and live phone transfers remain unverified. Only the static demo is intended for public hosting.

The SQLite race test admitted one of eight simultaneous requests. Local browser integration verified project context, a pending request, confirmation, calendar text generation and cancellation against a temporary database. The calendar export check mapped 09:00 Nairobi to 06:00 UTC. Calendar client import is untested.

## Speech replay

The browser worker made 149 edits over 1,150 reference words, with 20 exact clips of 73. This measures recorded English reading by one speaker, excluding microphone capture, room noise, project vocabulary, routed intents and live interruptions. The browser speech recognition service is a separate path.

Install pyarrow, soundfile and playwright, set CHROME_BIN to Chromium and run `python speech_replay.py PRIVATE_DIR`. Use the [LibriSpeech sample](https://huggingface.co/datasets/hf-internal-testing/librispeech_asr_dummy) clean validation parquet as speech.parquet (LibriSpeech, Panayotov et al., CC BY 4.0). In the same private directory mirror the Transformers.js 2.17.2 dist JS and WASM files and place the [Whisper tiny.en](https://huggingface.co/Xenova/whisper-tiny.en) configuration, tokenizer and quantized ONNX files under whisper/ with upstream paths. Compare file hashes against [the run](evidence/librispeech.json). Playwright routes worker requests to local files. The script lowercases, removes apostrophes and tokenises ASCII words and numbers before computing word edit distance. No clips or transcripts are shipped.

## Virtual microphone integration

[Three virtual input checks](evidence/capture.json) use LibriSpeech sample rows 23, 24 and 27. Run `python capture_replay.py PRIVATE_DIR` with the speech replay cache, Chromium, PyArrow, Playwright and FFmpeg. The test sends a temporary WAV to Chromium's virtual audio input. It checks the real microphone API path, audio gate, local Whisper worker, editable transcript and explicit Send action. All three clips reached the chat after confirmation. The comparison ignores punctuation, case and spacing. This functional sample overlaps the original replay. It measures neither physical recording quality nor real multi-turn reception.

Run `python check_fallback.py` to simulate network failure, missing transcript and denied permission. The first two offer an optional on-device retry. Denied permission shows settings guidance. Cancelling a download leaves the microphone off.

## Guided trial with local recognition

The [guided microphone trial](https://mwauramos.github.io/zenik-ai/projects/pumba/#lab) can now run with browser recognition or on-device Whisper. The method is locked after the first attempt. Save results and clear the trial before changing methods. See [trial instructions](TRIAL.md). Exports omit recordings and transcripts.

The current generator uses catalogue-lab.js while the original lab.js preserves the historical release. Run `python capture_replay.py PRIVATE_DIR --trial` to test a virtual microphone, local recognition, method locking, export validation and reset. This is one replay of a public reading sample, not a measure of project routing accuracy. Voluntary human trials are pending.
