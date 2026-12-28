const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const ui={},$=id=>ui[id]??={classList:{add(){},remove(){}}}
let engine,sample=0,released=0,closed=0,measure,done
class Recognizer{start(){engine=this}abort(){this.onend()}}
class Context{
 async resume(){}
 async close(){closed++}
 createAnalyser(){return {getFloatTimeDomainData(a){a.fill(sample)}}}
 createMediaStreamSource(){return {connect(){}}}
}
const stream={getTracks:()=>[{stop(){released++}}]}
const mediaDevices={getUserMedia:async()=>stream}
const ctx={localReady:false,voiceEngine:()=>Recognizer,$,window:{SpeechRecognition:Recognizer,AudioContext:Context},navigator:{mediaDevices},
 setTimeout:(fn,n)=>{if(n===6000)done=fn},clearTimeout(){},setInterval:fn=>{measure=fn},clearInterval(){},
 field:{value:'',focus(){}},confirm:()=>true,endCall(){},synth:null}
const html=fs.readFileSync('public/index.html','utf8')
vm.runInNewContext('let rec=null,listening=null;'+html.match(/function stop\(\).*?\n/)[0]+fs.readFileSync('input.js','utf8'),ctx)
async function test(){
 const check=$('#checkMic').onclick,mic=$('#mic').onclick,status=$('#status')
 await check();measure();done();assert.match(status.textContent,/little sound/)
 sample=.03;await check();measure();assert.ok($('#level').value>0);done()
 assert.match(status.textContent,/Sound detected/);assert.equal(released,2);assert.equal(closed,2)
 let resolve
 mediaDevices.getUserMedia=()=>new Promise(r=>resolve=r)
 const pending=check();await new Promise(setImmediate);await check();resolve(stream);await pending
 assert.equal(released,3)
 mediaDevices.getUserMedia=async()=>{throw {name:'NotAllowedError'}}
 await check();assert.match(status.textContent,/blocked/);assert.equal(closed,4)
 $('#language').value='en-KE';mic();assert.equal(engine.lang,'en-KE')
 assert.match(status.textContent,/Starting/);engine.onaudiostart();assert.match(status.textContent,/Listening/)
 engine.onresult({results:[Object.assign([{transcript:'invoice'}],{isFinal:false})]})
 assert.equal(ctx.field.value,'')
 engine.onresult({results:[[{transcript:'invoice OCR'}]]});assert.equal(ctx.field.value,'invoice OCR')
 for(const [error,re] of [['network',/unreachable/],['audio-capture',/input/],['not-allowed',/settings/],['no-speech',/No speech/]]){
 mic();engine.onerror({error});engine.onend();assert.match(status.textContent,re)
 }
 console.log('Microphone level, cancellation, dictation and error checks passed')
}
test().catch(e=>{console.error(e);process.exit(1)})
