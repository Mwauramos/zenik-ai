# Guided microphone trial

[Open the 12 prompts](https://mwauramos.github.io/zenik-ai/projects/pumba/#lab). Participation is voluntary. Speak only the displayed prompts and keep results private.

1. Choose browser recognition or on-device Whisper in the trial panel. Browser recognition requests Kenyan English and may send audio to the browser provider. For local recognition choose **Use on-device Whisper** then **Load Whisper on this device**. Allow the model download and wait for Ready.
2. Tap **Record one prompt** and read the sentence once. Retry failed prompts without resetting. Each attempt counts, including cancellation. Stop at any time by closing the panel.
3. **Save results** downloads an anonymous JSON session. It contains timing, counts and route labels. Audio and transcript text are excluded. Save before clearing. A new method requires a separate session. Clear test before handing the device to another participant.
4. Run `python speech_report.py file1.json file2.json` locally on exports from the same build and recognition method. Configuration changes, mixed methods and repeated session IDs are rejected. Only the most complete export of each session should be used. A session is not a unique speaker.

Version 5 distinguishes browser recognition from local English Whisper. Version 4 is read as browser recognition. Avoid drawing conclusions about accents or noise from scripted replays. The historical instructions below refer to the original browser-only release.

## Historical Phase 8 trial

No live speaker measurements have been collected. This is a scripted usability check. Each speaker should participate voluntarily on their own device. Do not record personal information. The browser may send sound to its speech service. The receptionist has no audio upload endpoint.

1. Open the static demo at index.html#lab on a secure host or run python -m http.server 8080 --bind 127.0.0.1 --directory public and visit http://127.0.0.1:8080/#lab on the same machine. A downloaded HTML file may have limited microphone permissions.
2. Read the displayed sentence once per tap. English (Kenya) is requested, but the recogniser determines actual support. The browser asks for permission. You can cancel at any time.
3. Keep failures, retry the same sentence when necessary and use Save results after all 12 prompts or if blocked. If no recognition interface exists, select Log unsupported browser then Save results. The session stays in memory until you reset or leave. Never send recordings.
4. Keep the latest JSON for each trial. A session ID distinguishes exports, not people. Clear test before starting a new trial. Run python speech_report.py file1.json file2.json locally. It rejects repeated IDs and v3 sessions. Use legacy_v3.py separately for prior files.
5. Report attempts and recognition failures alongside correct routes per attempt. Word error rate uses summed word edits divided by reference words across recognised prompts. The median capture time includes reading, browser processing and possible permission delays. It is not telephone latency. A zero denominator is undefined. Counts cannot be independently verified from the private transcript-free files.

Review failed attempts and per-prompt recognition across devices before making claims about speakers or accents. A single successful trial only demonstrates that device and session.

## Deployment preparation

Run python stage.py with Node 24 and Python 3.12 to verify the build and create Pumba-Static-Phase8.zip. Serve only the two extracted HTML files at the same HTTPS location. Open case-study.html and follow its demo link. Test the microphone in the deployed browser, try a typed question, and check that bookings vanish on refresh. Never serve the repository, local launcher, database or telephone adapter. No hosting account, phone number or provider is connected by this archive.
