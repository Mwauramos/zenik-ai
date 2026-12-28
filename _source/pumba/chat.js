const engine=$('#engine')
engine.disabled=location.hostname!=='127.0.0.1'
$('#engineNote').textContent=engine.disabled?'Open with launch.py to enable Ollama.':'Optional Ollama uses the current message and recent project IDs for unmatched requests.'
engine.onchange=()=>{turn++;$('#status').textContent='Mode changed.'}
async function send(t,voiceTurn=false){
 if(!t.trim())return
 if(!voiceTurn)stop();field.value='';$('#status').textContent='Microphone off';add(t,null,null,true)
 const n=++turn
 let out=converse(t)
 const scheduling=!intentBoundary(t)&&/\b(book|schedule|appointments?|meetings?|availability|reschedule|booking|slots?)\b/i.test(t)&&!out[0].includes('No action taken')&&typeof navigate==='function'
 if(scheduling)out=['The local demo lets you request or cancel a time. For a real meeting, review the email draft and contact Amos directly.',draft(last)[1]]
 if(out[3]===true&&engine.value==='model'){
  $('#status').textContent='Checking the local model…'
  try{
   const response=await fetch('/match',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:t,context:recent.map(d=>docs.indexOf(d))})})
   if(!response.ok)throw Error()
   const data=await response.json()
   if(n!==turn)return
   const picked=modelReply(data.ids)
   if(picked)out=picked
   $('#status').textContent=picked?'Ollama suggestion · Catalogue sources':'No model match'
  }catch(e){if(n!==turn)return;$('#status').textContent='Ollama unavailable · Catalogue search active'}
 }
 if(out[3]){pending=[];last=null}
 if(typeof track==='function')track(out)
 add(...out.slice(0,3))
 if(scheduling){
  const row=element($('#log').lastChild,'div','','row')
  action(row,'Open local calendar',()=>navigate('book'))
  $('#log').scrollTop=$('#log').scrollHeight
 }
 return out
}
