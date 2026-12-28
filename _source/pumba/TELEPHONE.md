# Inbound telephone adapter · staging guide

The generated pumba-phone.js is a separate Twilio Function for incoming Programmable Voice calls. It is inactive in the desktop app. The provider runtime supplies Twilio.twiml.VoiceResponse. The local browser launcher must stay on loopback. Never publish that server or its Admin endpoint.

## Staging requirements
Use an authorized voice-enabled test number and an isolated Twilio Functions service. Calls and speech services may incur provider fees. No credentials belong in the ZIP. Use the service's protected visibility with signature checks. The handler relies on this platform control and should never be served as a public unsigned function.

1. Build with python build.py if changing the catalogue or dialogue. Use the generated pumba-phone.js as a Protected function at the exact path /voice. The file includes the public catalogue and routing logic. The other project files are unnecessary on the provider.
2. Set INBOUND_NUMBER to the receiving test number including the leading plus sign and country code. Omit ENABLE_TRANSFER and AGENT_NUMBER for initial tests. Configure the receiving number's incoming voice callback to the protected function using HTTP POST. Verify provider visibility and reject unsigned requests before using real calls.
3. With a consenting tester, check keypad 2 at the first prompt, then 1, 2, 3, 0, and 9. This path should stay keypad-only. In a separate call use 1 at the first prompt for speech, then try “RAG”, “second”, “tell me more”, and “goodbye”. Verify en-KE support and recognition on the actual provider account. Check no-input behaviour, costs, retention settings and redaction of provider logs.
4. Only for a supervised transfer trial, set AGENT_NUMBER to one authorized and staffed destination in international format. Set ENABLE_TRANSFER to yes. Caller 0 followed by 1 at the confirmation prompt permits the configured transfer. The destination is never read from caller speech. Ring timeout is 18 seconds and connection limit is 300 seconds. Test rejection, busy and no-answer results. Remove ENABLE_TRANSFER to disable. Restore the previous number configuration after staging.

## Scope
The menu limits the interaction to 12 steps. The callback carries numeric project IDs, mode and step only. Each invocation starts with new dialogue state. The handler has no unrestricted outbound dial API. No appointment is written from a call. No caller recording is requested. Provider speech processing and service logs are external. Verify consent, retention, country restrictions, costs, abuse controls, fallback number and operator coverage before any production use.

## Evidence
node phone.cjs uses a local interface fixture, without the Twilio SDK, network, account or real phone calls. It checks handler decisions including all 31 project titles, menus, retry, topic selection and transfer paths. The fixture does not check serialized provider XML, signatures, actual recognition, speech quality, call completion, or billing. The provider runtime has not been tested.

For live QA record only counts and elapsed times with permission. Separate successful connections, recognized turns, correct routes, requests for a person, successful transfers and dropped calls. Measure time from end of caller speech to first audible answer separately. Browser timing measures a narrower interval.

## Provider references
- https://www.twilio.com/docs/serverless/functions-assets/visibility
- https://www.twilio.com/docs/serverless/functions-assets/functions/invocation
- https://www.twilio.com/docs/voice/twiml/gather
- https://www.twilio.com/docs/voice/twiml/dial
