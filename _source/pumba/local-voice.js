// Explicit opt-in. Keep the speech model in a worker, separate from the chat UI.
let decoder=null,localReady=false,localJob=null,jobNumber=0,loadTimer
const localButton=$('#localVoice'),localNote=$('#localNote')
function resetDecoder(note){
 clearTimeout(loadTimer)
 if(decoder)decoder.terminate()
 decoder=null;localReady=false;localJob=null
 localButton.textContent='Enable local voice · Brave'
 localNote.textContent=note
 $('#language').hidden=false
}
localButton.onclick=()=>{
 if(decoder){
  endCall();stop()
  resetDecoder('Browser recognition selected.');return
 }
 if(location.protocol==='file:'){localNote.textContent='Use the hosted demo or launch.py for local voice.';return}
 if(!confirm('Download the English Whisper model and runtime from Hugging Face and jsDelivr (about 60 MB)? Speech input is processed on this device. Spoken replies may use your browser’s online voice.'))return
 endCall();stop()
 localNote.textContent='Loading Whisper… No microphone access yet.'
 localButton.textContent='Cancel download'
 const failure='Could not load Whisper. Check your connection or use device dictation below.'
 try{
 const w=decoder=new Worker('transcribe.js',{type:'module'})
 loadTimer=setTimeout(()=>{if(w===decoder)resetDecoder(failure)},150000)
 w.onerror=()=>{
  if(w!==decoder)return
  const current=localJob
  resetDecoder(failure)
  if(current)current.onerror('decoder')
 }
 w.onmessage=({data})=>{
  if(w!==decoder)return
  if(data.progress!=null){localNote.textContent='Loading '+data.file+' · '+data.progress+'%';return}
  if(data.ready){
   clearTimeout(loadTimer);localReady=true
   localButton.textContent='Switch to browser recognition'
   localNote.textContent='Whisper ready · English. Start a conversation or dictate one message.'
   $('#language').hidden=true;$('#voiceResult').textContent=''
   $('#status').textContent='Local voice ready.';return
  }
  if(!data.id){resetDecoder(failure);return}
  const job=localJob
  if(!job||job.id!==data.id)return
  localJob=null
  if(data.error||!data.text){job.onerror(data.error?'decoder':'no-result');return}
  job.onresult({resultIndex:0,results:[Object.assign([{transcript:data.text}],{isFinal:true})]})
 }
 w.postMessage({})
 }catch{resetDecoder(failure)}
}
function voiceEngine(){
 if(decoder&&!localReady){localNote.textContent='Download in progress. Wait for Whisper ready.';return null}
 return localReady?LocalSpeech:window.SpeechRecognition||window.webkitSpeechRecognition
}
class LocalSpeech{
 constructor(){this.local=true;this.frames=[];this.id=++jobNumber}
 async start(){
  try{
   const ctx=this.ctx=new (window.AudioContext||window.webkitAudioContext)({sampleRate:16000})
   await ctx.resume()
   if(this.done)return
   const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true}})
   if(this.done){stream.getTracks().forEach(t=>t.stop());return}
   this.stream=stream
   this.source=ctx.createMediaStreamSource(stream)
   const processor=this.processor=ctx.createScriptProcessor(2048,1,1)
   let quiet=0
   processor.onaudioprocess=e=>{
    if(this.done)return
    const frame=e.inputBuffer.getChannelData(0).slice()
    this.frames.push(frame)
    const rms=Math.sqrt(frame.reduce((v,x)=>v+x*x,0)/frame.length)
    $('#level').value=Math.min(1,rms*12)
    if(rms>.006){
     quiet=0
     if(!this.heard){this.heard=true;if(this.onspeechstart)this.onspeechstart()}
    }else quiet+=frame.length
    if(this.frames.length*frame.length>=ctx.sampleRate*12||(this.heard&&quiet>=ctx.sampleRate*1.35))this.stop()
   }
   this.source.connect(processor);processor.connect(ctx.destination)
   $('#level').hidden=false;$('#level').value=0
   this.onaudiostart()
  }catch(e){if(!this.done)this.onerror(e)}
 }
 release(){
  this.done=true
  if(this.processor){this.processor.onaudioprocess=null;this.processor.disconnect();this.processor=null}
  if(this.source){this.source.disconnect();this.source=null}
  if(this.stream){this.stream.getTracks().forEach(t=>t.stop());this.stream=null}
  if(this.ctx){this.ctx.close().catch(()=>{});this.ctx=null}
  $('#level').hidden=true
 }
 abort(){
  if(localJob===this)localJob=null
  this.release();this.frames=[]
 }
 stop(){
  if(this.done)return
  const rate=this.ctx&&this.ctx.sampleRate
  this.release()
  if(!this.heard||!this.frames.length){this.onerror('no-speech');return}
  const size=this.frames[0].length
  const audio=new Float32Array(Math.floor(this.frames.length*size*16000/rate))
  for(let i=0;i<audio.length;i++){
   const n=Math.floor(i*rate/16000)
   audio[i]=this.frames[Math.floor(n/size)][n%size]
  }
  this.frames=[];localJob=this;this.processing()
  try{decoder.postMessage({id:this.id,audio},[audio.buffer])}catch{this.onerror('decoder')}
 }
}
