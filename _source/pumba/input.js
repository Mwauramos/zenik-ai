// No microphone access on page load. The level check never records or transcribes.
let probe=null,dictationTimer
function language(){return $('#language').value||'en-US'}
function speechIssue(e){
 const key=e&&(e.error||e.name)||e
 return ({
 decoder:'Local transcription failed. Try a shorter phrase or device dictation.',
 'not-allowed':'Allow microphone access in site settings and your system privacy settings, then retry.',
 NotAllowedError:'Microphone blocked. Allow this site and your browser in system microphone settings.',
 NotFoundError:'No microphone found. Connect or select an input device.',
 NotReadableError:'Microphone unavailable. Close other audio apps and check the default input.',
 'audio-capture':'Cannot open the microphone. Check your default input and run Check microphone.',
 'network':'Speech service unreachable. Try device dictation or a different browser.',
 'service-not-allowed':'This browser blocks speech recognition. Try device dictation.',
 'unsupported':'Speech recognition unavailable. Use device dictation below.',
 'language-not-supported':'Try a different English setting, then start again.',
 'no-speech':'No speech detected. Run Check microphone and speak after “Listening”.',
 'no-result':'No transcript received. Check the microphone or use device dictation.',
 'timeout':'Speech input timed out. Check microphone access and try again.'
 })[key]||'Speech recognition failed. Try device dictation or typing.'
}
function issue(e){
 $('#status').textContent=speechIssue(e)
 $('#fallback').open=true
}
function stopProbe(){
 const p=probe
 if(!p)return
 probe=null
 clearInterval(p.tick);clearTimeout(p.timer)
 if(p.stream)p.stream.getTracks().forEach(t=>t.stop())
 if(p.ctx)p.ctx.close().catch(()=>{})
 $('#level').hidden=true;$('#checkMic').textContent='Check microphone'
}
$('#checkMic').onclick=async()=>{
 const status=$('#status')
 if(probe){stopProbe();status.textContent='Microphone off';return}
 endCall();stop()
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
 status.textContent='Microphone access unavailable. Open this page directly in a browser over HTTPS.';return}
 const p=probe={peak:0}
 $('#checkMic').textContent='Stop check'
 status.textContent='Allow microphone access when prompted.'
 p.timer=setTimeout(()=>{if(probe===p){stopProbe();issue('timeout')}},30000)
 try{
 const ctx=p.ctx=new (window.AudioContext||window.webkitAudioContext)()
 await ctx.resume()
 if(probe!==p)return
 const stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false})
 if(probe!==p){stream.getTracks().forEach(t=>t.stop());return}
 p.stream=stream
 const analyser=ctx.createAnalyser(),source=p.source=ctx.createMediaStreamSource(stream)
 analyser.fftSize=1024;source.connect(analyser)
 const data=new Float32Array(analyser.fftSize),level=$('#level')
 level.value=0;level.hidden=false
 status.textContent='Speak now for 6 seconds. Watch the input level.'
 p.tick=setInterval(()=>{
 analyser.getFloatTimeDomainData(data)
 const rms=Math.sqrt(data.reduce((a,x)=>a+x*x,0)/data.length)
 level.value=Math.min(1,rms*10);p.peak=Math.max(p.peak,rms)
 },70)
 clearTimeout(p.timer)
 p.timer=setTimeout(()=>{
 if(probe!==p)return
 stopProbe()
 status.textContent=p.peak>.005?'Sound detected. Now try Dictate one message.':'Very little sound. Check mute, input volume and the selected microphone.'
 },6000)
 }catch(e){if(probe===p){stopProbe();issue(e)}}
}
$('#device').onclick=()=>{endCall();stop();$('#status').textContent='Use your keyboard microphone or Windows + H, then Send.';field.focus()}
function reviewSpeech(text,final=false){
 field.value=text.slice(0,400)
 $('#voiceResult').textContent=(final?'You said “':'Partial transcript · “')+field.value+'”'
 $('#status').textContent='Review your words, then press Send these words.'
 const button=$('#sendVoice')
 button.hidden=false
 button.onclick=()=>{if(!field.value.trim()){field.focus();return}button.hidden=true;send(field.value);$('#log').scrollIntoView({block:'nearest'})}
 field.oninput=()=>{button.hidden=true;$('#voiceResult').textContent=''}
}
$('#mic').onclick=()=>{
 const R=voiceEngine(),status=$('#status')
 if(rec){stop();status.textContent='Listening cancelled.';return}
 if(!R&&decoder)return
 if(!R){stop();issue('unsupported');return}
 if(!confirm(localReady?'Dictate one message with local Whisper? Review the words before sending.':'Your browser may process audio online. Avoid sensitive details. Start listening for one message?'))return
 stop()
 try{
 const r=rec=new R()
 r.processing=()=>{
  if(rec!==r)return
  finishing=true;finish.hidden=true;status.textContent='Transcribing locally…'
  clearTimeout(dictationTimer);dictationTimer=setTimeout(()=>fail('timeout'),45000)
 }
 let draft='',finishing=false
 $('#voiceResult').textContent=''
 const finish=$('#finishVoice')
 finish.hidden=false
 function flush(){
  if(rec!==r||finishing)return
  finishing=true;finish.hidden=true
  status.textContent='Waiting for words…'
  clearTimeout(dictationTimer);dictationTimer=setTimeout(()=>fail('no-result'),3500)
  try{r.stop()}catch{fail('no-result')}
 }
 finish.onclick=flush
 r.onspeechend=()=>{if(rec===r&&!finishing){clearTimeout(dictationTimer);dictationTimer=setTimeout(flush,900)}}
 r.lang=language();r.interimResults=true;r.continuous=false
 status.textContent='Starting microphone…';$('#mic').textContent='Cancel listening'
 r.onaudiostart=()=>{if(rec===r){status.textContent='Listening… Speak now.';$('#wave').classList.add('active')}}
 r.onspeechstart=()=>{if(rec===r)status.textContent='Speech detected…'}
 r.onresult=e=>{
 if(rec!==r)return
 const row=e.results[e.resultIndex||0],text=row&&row[0]&&row[0].transcript.trim()
 if(!text)return
 if(row.isFinal===false){draft=text;if(!finishing){clearTimeout(dictationTimer);dictationTimer=setTimeout(flush,2600)}status.textContent='Hearing “'+text.slice(0,65)+'”';return}
 stop();reviewSpeech(text,true)
 }
 function fail(e){if(rec===r){stop();if(draft)reviewSpeech(draft);else issue(e)}}
 r.onerror=fail;r.onend=()=>fail('no-result')
 dictationTimer=setTimeout(flush,14000)
 r.start()
 }catch(e){stop();issue(e)}
}
