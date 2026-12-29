const prompts=[
 ['Show me the invoice demo','Invoice Document'],
 ['I want to see retail sales','Retail Sales'],
 ['Find Kenya health surveillance','Kenya Health Surveillance'],
 ['Show me the Kenya data lake','Kenya Health Data Lake'],
 ['Open the evaluation dashboard','AI Evaluation'],
 ['Show me the enterprise document project','Enterprise Document'],
 ['Tell me about credit default','Credit Default'],
 ['Find the customer churn project','Customer Churn'],
 ['Show me the flight delay analysis','NYC Flight'],
 ['Show me the Olist pipeline','Olist E-commerce Data'],
 ['Can I contact Amos','handoff'],
 ['What is your hourly rate','unknown rates']
]
function classify(q){
 const saved=[last,pending,recent,turn];last=null;pending=[];recent=[]
 try{
  let [answer,links,choices,miss]=converse(q)
  if(miss)return 'unmatched'
  if(answer.includes('verified rates'))return 'unknown rates'
  if(choices)return 'clarify'
  if(links&&links['Draft email'])return 'handoff'
  if(last)return last.name
  return answer.includes('verified rates')?'unknown rates':'unmatched'
 }finally{[last,pending,recent,turn]=saved}
}
function words(s){return s.toLowerCase().match(/[a-z0-9]+/g)||[]}
function distance(a,b){
 let row=Array.from({length:b.length+1},(_,i)=>i)
 for(const x of a){
  let next=[row[0]+1]
  b.forEach((y,j)=>next.push(Math.min(next[j]+1,row[j+1]+1,row[j]+Number(x!==y))))
  row=next
 }
 return row[b.length]
}
let runs=[],attempts=[],listening=null,timer
function total(){
 const sum=k=>runs.reduce((v,r)=>v+r[k],0)
 return {completed:runs.length,attempts:attempts.length,correct_routes:sum('correct'),reference_words:sum('count'),word_errors:sum('errors'),word_error_rate:runs.length?sum('errors')/sum('count'):null}
}
function trialID(){return Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('')}
let trial=trialID()
let labLocal=false
const chooseLocal=$('#trialLocal')
function trialEngine(){return labLocal?(typeof localReady!=='undefined'&&localReady?LocalSpeech:null):window.SpeechRecognition||window.webkitSpeechRecognition}
chooseLocal.onclick=()=>{
 if(attempts.length||listening)return
 labLocal=!labLocal
 refresh()
}
$('#trialLoad').onclick=()=>{
 if(!listening&&!decoder)localButton.click()
}
function exportData(){return {version:5,engine:labLocal?'whisper-tiny.en':'browser',build:'pumba-8',session:trial,locale_requested:labLocal?'en':'en-KE',runs,attempts}}
function refresh(){
 let s=total(),n=s.completed
 $('#guide').textContent=n===prompts.length?'Session complete':prompts[n][0]
 $('#step').textContent=n===prompts.length?'All prompts complete':'Read aloud · '+(n+1)+' of '+prompts.length
 $('#meter').value=n
 const available=trialEngine()
 chooseLocal.textContent=labLocal?'Use browser recognition':'Use on-device Whisper'
 chooseLocal.disabled=!!attempts.length||!!listening
 $('#trialLoad').hidden=!labLocal||!!available
 $('#trialLoad').disabled=typeof decoder!=='undefined'&&!!decoder
 $('#trialLoad').textContent=$('#trialLoad').disabled?'Preparing Whisper…':'Load Whisper on this device'
 $('#support').textContent=available?'Speech interface detected · English (Kenya) requested. Recognition depends on your device.':'No speech interface detected. Use a supported browser, or record this limitation below.'
 if(labLocal)$('#support').textContent=available?'On-device Whisper · English · Ready':'On-device Whisper · Load the model before recording.'
 $('#result').textContent=''
 const ratio=(a,b)=>b?a+' / '+b:'—'
 for(const [label,value] of [['Recognised',ratio(n,s.attempts)],['Correct routes',ratio(s.correct_routes,n)],['Correct / attempts',ratio(s.correct_routes,s.attempts)],['Word error rate',n?(100*s.word_error_rate).toFixed(1)+'%':'—']]){
  const block=document.createElement('div');block.style.cssText='border:1px solid var(--edge);padding:10px;border-radius:10px'
  const name=document.createElement('small');name.textContent=label
  const number=document.createElement('strong');number.style.display='block';number.textContent=value
  block.append(name,number);$('#result').append(block)
 }
 const failures={}
 for(const a of attempts)if(a.kind!=='recognized')failures[a.kind]=(failures[a.kind]||0)+1
 $('#failures').textContent=Object.entries(failures).map(([k,v])=>k+' × '+v).join(' · ')
 $('#capture').textContent=available?'Record one prompt':'Log unsupported browser'
 if(labLocal)$('#capture').textContent='Record one prompt'
 $('#capture').disabled=n===prompts.length||(labLocal&&!available)
 $('#export').disabled=!attempts.length
}
function closeLabMic(){
 const old=listening;listening=null;clearTimeout(timer)
 if(old)try{old.abort()}catch{}
 $('#capture').textContent='Record one prompt'
}
function finish(kind,raw=''){
 if(!listening)return
 const n=runs.length,[reference,expected]=prompts[n],elapsed=Math.round(performance.now()-started)
 closeLabMic()
 if(kind==='recognized'&&!words(raw).length)kind='empty'
 attempts.push({prompt:n+1,kind,elapsed_ms:elapsed})
 if(kind==='recognized'){
  let actual=classify(raw),correct=Number(actual.startsWith(expected))
  let a=words(reference),errors=distance(a,words(raw))
  runs.push({prompt:n+1,expected,actual,correct,count:a.length,errors})
  $('#heard').textContent='Heard “'+raw+'” · '+errors+' word edits · '+(correct?'Correct route':'Expected '+expected)+' · '+actual
 }else $('#heard').textContent=kind==='cancelled'?'Cancelled.':(typeof speechIssue==='function'?speechIssue(kind):kind)
 refresh()
}
let started=0
$('#capture').onclick=()=>{
 if(listening){finish('cancelled');return}
 const R=trialEngine()
 if(labLocal&&!R){refresh();return}
 if(!R){attempts.push({prompt:runs.length+1,kind:'unsupported',elapsed_ms:0});refresh();$('#heard').textContent='Unsupported browser logged. Save results and try another browser.';return}
 if(!confirm(labLocal?'Record this one prompt using on-device Whisper? Read only the displayed sentence.':'Use the microphone for this prompt? Your browser may process audio online. Read only the displayed words.'))return
 endCall();stop();$('#status').textContent='Chat microphone off'
 started=performance.now()
 try{
 const r=listening=new R();r.lang=labLocal?'en':'en-KE';r.interimResults=false;r.continuous=false
 chooseLocal.disabled=true;$('#export').disabled=true;$('#capture').textContent='Cancel';$('#heard').textContent='Starting microphone…';r.onaudiostart=()=>{if(r===listening)$('#heard').textContent='Listening…'}
 r.onspeechstart=()=>{if(r===listening)$('#heard').textContent='Speech detected…'}
 r.processing=()=>{
   if(r!==listening)return
   $('#heard').textContent='Transcribing on device…'
   clearTimeout(timer)
   timer=setTimeout(()=>{if(r===listening)finish('timeout')},45000)
 }
 r.onresult=e=>{if(r===listening){const row=e.results&&e.results[0];finish('recognized',row&&row[0]&&row[0].transcript||'')}}
 r.onerror=e=>{if(r!==listening)return; if(labLocal){finish(({'NotAllowedError':'not-allowed','NotFoundError':'audio-capture','no-speech':'no-speech','no-result':'no-result'})[e.name||e]||'error');return} finish(['not-allowed','no-speech','network','audio-capture','language-not-supported'].includes(e.error)?e.error:'error')}
 r.onend=()=>{if(r===listening)finish('no-result')}
 timer=setTimeout(()=>{if(r===listening)finish('timeout')},20000)
 r.start()
 }catch{if(listening)finish('start-error');else $('#heard').textContent='Speech recognition could not start.'}
}
$('#lab').ontoggle=()=>{if(!$('#lab').open&&listening)finish('cancelled')}
$('#clear').onclick=()=>{closeLabMic();trial=trialID();runs=[];attempts=[];$('#heard').textContent='';refresh()}
$('#export').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(exportData(),null,2)],{type:'application/json'}))
 a.download='pumba-session-'+trial.slice(0,8)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
refresh()

if(location.hash==='#lab'){$('#lab').open=true;$('#lab').scrollIntoView()}
