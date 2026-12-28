// Browser calls are explicitly started, half-duplex and bounded.
let session=null
const callBtn=$('#talk'),interrupt=$('#interrupt'),voiceInfo=$('#voiceInfo')
function displayCall(s,phase){
 if(session!==s)return
 s.phase=phase
 $('#status').textContent=phase
 interrupt.disabled=phase!=='Speaking';interrupt.hidden=interrupt.disabled
 $('#wave').classList.toggle('active',phase==='Speaking'||phase==='Listening')
}
function endCall(reason='Conversation ended'){
 const s=session
 if(!s)return
 $('#finishVoice').hidden=true;session=null;turn++;clearTimeout(s.deadline);clearTimeout(s.timer)
 if(s.r)try{s.r.abort()}catch{}
 synth.cancel()
 callBtn.textContent='Start voice conversation';interrupt.hidden=true
 $('#wave').classList.remove('active')
 for(const b of s.controls)b.disabled=false
 $('#status').textContent=reason
 const mean=s.times.length?Math.round(s.times.reduce((a,b)=>a+b,0)/s.times.length)+' ms':'—'
 voiceInfo.textContent=reason+' · '+s.n+' inputs · '+s.cut+' interruptions · Mean transcript to speech start '+mean
}
function guard(s,ms,callback){
 clearTimeout(s.timer)
 s.timer=setTimeout(()=>{if(session===s)callback()},ms)
}
function speakTurn(s,text,start=null){
 if(session!==s)return
 displayCall(s,'Speaking')
 const utter=new SpeechSynthesisUtterance(text)
 s.utter=utter;utter.lang='en-KE'
 if(start!==null)$('#voiceResult').textContent='You said “'+s.last+'” · '+text.slice(0,165)+(text.length>165?'… See chat for the full reply.':'')
 utter.onstart=()=>{
  if(session!==s||s.utter!==utter)return
  if(start!==null)s.times.push(performance.now()-start)
  guard(s,60000,()=>endCall('Speech timed out. See the reply in chat.'))
 }
 utter.onend=()=>{if(session===s&&s.utter===utter){s.utter=null;listenTurn(s)}}
 utter.onerror=()=>{if(session===s&&s.utter===utter)endCall('Speech output failed. Use text chat.')}
 guard(s,8000,()=>endCall('Audio playback did not start. Use chat below.'))
 try{synth.speak(utter)}catch{endCall('Speech output unavailable')}
}
function listenTurn(s){
 if(session!==s)return
 if(s.n>=10){endCall('Ten-turn limit reached');return}
 displayCall(s,'Starting microphone…')
 try{
 const r=s.r=new s.R()
 r.lang=language();r.continuous=false;r.interimResults=true
 let partial='',finishing=false
 const active=()=>session===s&&s.r===r
 const finish=$('#finishVoice')
 finish.hidden=false;finish.textContent='Finish speaking'
 function fail(e){
  if(!active())return
  const draft=partial
  endCall('Voice session ended')
  if(draft){
   reviewSpeech(draft)
   return
  }
  $('#voiceResult').textContent=r.local?'No words received. Check the input level and try again.':'No words received. Try Enable local voice above or use device dictation.'
  issue(e)
 }
 function finishInput(){
  if(!active()||finishing)return
  finishing=true;finish.hidden=true
  displayCall(s,'Waiting for words…')
  guard(s,3500,()=>fail('no-result'))
  try{r.stop()}catch{fail('no-result')}
 }
 finish.onclick=finishInput
 r.processing=()=>{
  if(!active())return
  finishing=true;finish.hidden=true
  displayCall(s,'Transcribing locally…')
  guard(s,45000,()=>fail('timeout'))
 }
 r.onaudiostart=()=>{if(active()&&!finishing){displayCall(s,'Listening');guard(s,10000,finishInput)}}
 r.onspeechstart=()=>{if(active()&&!finishing){displayCall(s,'Speech detected…');guard(s,16000,finishInput)}}
 r.onspeechend=()=>{if(active()&&!finishing){displayCall(s,'Processing speech…');guard(s,900,finishInput)}}
 r.onerror=fail
 r.onend=()=>fail('no-result')
 r.onresult=async e=>{
  if(!active())return
  const rows=Array.from(e.results||[])
  const start=performance.now(),q=rows.map(row=>row[0]&&row[0].transcript||'').join(' ').trim().slice(0,400)
  if(!q)return
  if(rows.some(row=>row.isFinal===false)){
   partial=q;$('#status').textContent='Hearing “'+q+'”'
   if(!finishing)guard(s,2600,finishInput)
   return
  }
  finish.hidden=true;s.last=q
  $('#voiceResult').textContent='You said “'+q+'”'
  s.r=null;try{r.abort()}catch{}
  if(/^(stop|goodbye|hang up|end (the )?(call|conversation))[.!?]*$/i.test(q)){endCall();return}
  s.n++
  guard(s,24000,()=>endCall('Reply timed out'))
  try{
   const response=send(q,true)
   displayCall(s,'Finding an answer')
   const answer=await response
   if(session!==s)return
   if(!answer){endCall();return}
   if(answer[1]&&answer[1]['Draft email']){endCall('Review the options in chat. Nothing was sent.');return}
   const options=answer[2]?' '+answer[2].map((name,i)=>(i+1)+'. '+name).join('. '):''
   speakTurn(s,answer[0]+options,start)
  }catch{endCall('Unable to process the request')}
 }
 guard(s,14000,()=>fail('timeout'))
 r.start()
 }catch(e){endCall('Voice session ended');issue(e)}
}
interrupt.onclick=()=>{
 const s=session
 if(!s||s.phase!=='Speaking')return
 s.cut++;s.utter=null;synth.cancel();listenTurn(s)
}
callBtn.onclick=()=>{
 if(session){endCall();return}
 const R=voiceEngine()
 if(!R&&decoder)return
 if(!R){stop();issue('unsupported');return}
 if(!synth||!window.SpeechSynthesisUtterance){voiceInfo.textContent='Voice unavailable here. Use text or try a speech-enabled browser.';return}
 if(!confirm(localReady?'Start local voice? Final transcripts go directly to chat. The microphone reopens after replies for up to 10 inputs or 3 minutes. Spoken replies may use an online voice. Avoid private details.':'Start a voice session? Your browser may process audio online. Final transcripts go straight to chat without review. The microphone reopens after replies for up to 10 inputs or 3 minutes. Avoid private details.'))return
 stop();$('#voiceResult').textContent='';turn++;if(read)$('#sound').click()
 const controls=Array.from(document.querySelectorAll('#mic,#language,#checkMic,#engine,#sound,#capture,form input,form button,#quick button,#log button')).filter(x=>!x.disabled)
 const s=session={R,controls,n:0,cut:0,times:[]}
 controls.forEach(b=>b.disabled=true)
 s.deadline=setTimeout(()=>{if(session===s)endCall('Three-minute limit reached')},180000)
 callBtn.textContent='End conversation';interrupt.hidden=false
 voiceInfo.textContent='Voice session active · Say “goodbye” while listening to stop.'
 speakTurn(s,'Karibu. I’m Poom-bah, an automated portfolio assistant. Which project would you like to explore?')
}
$('#reset').addEventListener('click',()=>{endCall();voiceInfo.textContent='Auto-send · Up to 3 minutes · No phone call'})
$('#lab').addEventListener('toggle',()=>{if($('#lab').open)endCall()})
function silence(){
 endCall('Ended when tab was hidden')
 stop()
 $('#status').textContent='Microphone off'
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
window.addEventListener('pagehide',silence)
