// Browser calls are explicitly started, half-duplex and bounded.
let session=null
const callBtn=$('#talk'),interrupt=$('#interrupt'),voiceInfo=$('#voiceInfo')
function displayCall(s,phase){
 if(session!==s)return
 s.phase=phase
 $('#status').textContent=phase
 interrupt.disabled=phase!=='Speaking'
 $('#wave').classList.toggle('active',phase==='Speaking'||phase==='Listening')
}
function endCall(reason='Conversation ended'){
 const s=session
 if(!s)return
 session=null;turn++;clearTimeout(s.deadline);clearTimeout(s.timer)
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
 utter.onstart=()=>{if(session===s&&s.utter===utter&&start!==null)s.times.push(performance.now()-start)}
 utter.onend=()=>{if(session===s&&s.utter===utter){s.utter=null;listenTurn(s)}}
 utter.onerror=()=>{if(session===s&&s.utter===utter)endCall('Speech output failed. Use text chat.')}
 guard(s,60000,()=>endCall('Speech timed out'))
 try{synth.speak(utter)}catch{endCall('Speech output unavailable')}
}
function listenTurn(s){
 if(session!==s)return
 if(s.n>=10){endCall('Ten-turn limit reached');return}
 displayCall(s,'Starting microphone…')
 try{
 const r=s.r=new s.R()
 r.lang=language();r.continuous=false;r.interimResults=true
 r.onaudiostart=()=>{if(session===s&&s.r===r){displayCall(s,'Listening');guard(s,22000,()=>fail('timeout'))}}
 function fail(e){if(session===s&&s.r===r){endCall('Voice session ended');issue(e)}}
 r.onerror=fail
 r.onend=()=>fail('no-result')
 r.onresult=async e=>{
  if(session!==s||s.r!==r)return
  const row=e.results[e.resultIndex||0]
  if(!row||!row[0])return
  const start=performance.now(),q=row[0].transcript.slice(0,400).trim()
  if(row.isFinal===false){$('#status').textContent='Hearing “'+q.slice(0,65)+'”';return}
  s.r=null;try{r.abort()}catch{}
  if(!q||/^(stop|goodbye|hang up|end (the )?(call|conversation))[.!?]*$/i.test(q)){endCall();return}
  s.n++
  guard(s,24000,()=>endCall('Reply timed out'))
  try{
   const response=send(q)
   displayCall(s,'Finding an answer')
   const answer=await response
   if(session!==s)return
   if(!answer){endCall();return}
   if(answer[1]&&answer[1]['Draft email']){endCall('Review the options in chat. Nothing was sent.');return}
   const options=answer[2]?' '+answer[2].map((name,i)=>(i+1)+'. '+name).join('. '):''
   speakTurn(s,answer[0]+options,start)
  }catch{endCall('Unable to process the request')}
 }
 guard(s,30000,()=>fail('timeout'))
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
 const R=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!R){stop();issue('unsupported');return}
 if(!synth||!window.SpeechSynthesisUtterance){voiceInfo.textContent='Voice unavailable here. Use text or try a speech-enabled browser.';return}
 if(!confirm('Start a voice session? Your browser may process audio online. Final transcripts go straight to chat without review. The microphone reopens after replies for up to 10 inputs or 3 minutes. Avoid private details.'))return
 stop();turn++;if(read)$('#sound').click()
 const controls=Array.from(document.querySelectorAll('#mic,#language,#checkMic,#engine,#sound,#capture,form input,form button,#quick button,#log button')).filter(x=>!x.disabled)
 const s=session={R,controls,n:0,cut:0,times:[]}
 controls.forEach(b=>b.disabled=true)
 s.deadline=setTimeout(()=>{if(session===s)endCall('Three-minute limit reached')},180000)
 callBtn.textContent='End conversation';interrupt.hidden=false
 voiceInfo.textContent='Voice session active · Say “goodbye” while listening to stop.'
 speakTurn(s,'Karibu. I’m Pumba, an automated portfolio assistant. Which project would you like to explore?')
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
