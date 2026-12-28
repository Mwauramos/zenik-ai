const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const ui={},messages=[]
let utter,recognizer,allow=true,clock=0
const $=name=>ui[name]??={classList:{toggle(){},remove(){}},addEventListener(){},disabled:false}
const synth={speak(u){utter=u;u.onstart()},cancel(){}}
class Utterance{constructor(t){this.text=t}}
class Recognition{start(){recognizer=this;this.onaudiostart()}abort(){this.aborted=true}}
const env={localReady:false,voiceEngine:()=>Recognition,reviewSpeech:q=>messages.draft=q,language:()=>"en-US",issue:e=>messages.error=e.error,assert,$,synth,window:{SpeechSynthesisUtterance:Utterance,SpeechRecognition:Recognition,addEventListener(){}},SpeechSynthesisUtterance:Utterance,document:{querySelectorAll:()=>[$('#mic')],addEventListener(){}},confirm:()=>allow,read:false,turn:0,stop(){},performance:{now:()=>clock++},setTimeout,clearTimeout,send:async q=>{messages.push(q);return q==='human'?['Draft',{'Draft email':'test'}]:['Found '+q]},console}
const inspect=()=>vm.runInContext('session',env)
vm.createContext(env);vm.runInContext(fs.readFileSync('voice-mode.js','utf8'),env)
const btn=$('#talk'),speak=q=>recognizer.onresult({results:[[{transcript:q}]]})
async function run(){
 allow=false;btn.onclick();assert.equal(inspect(),null);allow=true
 btn.onclick();assert.equal(inspect().phase,'Speaking')
 assert.match(utter.text,/I’m Poom-bah,/)
 const old=utter;$('#interrupt').onclick();assert.equal(inspect().phase,'Listening')
 const r=recognizer;old.onend();assert.equal(recognizer,r)
 assert.equal(r.lang,'en-US')
 await r.onresult({results:[Object.assign([{transcript:'partial'}],{isFinal:false})]})
 assert.equal(messages.length,0)
 await speak('retail sales');assert.equal(utter.text,'Found retail sales')
 assert.equal(inspect().times.length,1)
 assert.ok(r.aborted);r.onend();assert.equal(inspect().phase,'Speaking')
 utter.onend();await speak('goodbye');assert.equal(inspect(),null)
 assert.equal(messages.length,1);assert.equal($('#mic').disabled,false)
 btn.onclick();utter.onend();btn.onclick();await speak('late result');assert.equal(messages.length,1)
 btn.onclick();utter.onend();recognizer.onerror({error:'not-allowed'});assert.equal(messages.error,'not-allowed');assert.equal(inspect(),null)
 btn.onclick();utter.onend();await speak('human');assert.equal(inspect(),null)
 btn.onclick();utter.onend();for(let i=0;i<10;i++){await speak('invoice');utter.onend()}
 assert.equal(inspect(),null);assert.match($('#voiceInfo').textContent,/Ten-turn/)
 btn.onclick();utter.onerror();assert.equal(inspect(),null)
 const count=messages.length
 btn.onclick();utter.onend()
 await recognizer.onresult({results:[Object.assign([{transcript:'invoice OCR'}],{isFinal:false})]})
 recognizer.stop=()=>recognizer.onend()
 $('#finishVoice').onclick()
 assert.equal(messages.draft,'invoice OCR');assert.equal(messages.length,count)
 assert.equal(inspect(),null)
 btn.onclick();utter.onend();recognizer.onend()
 assert.match($('#voiceResult').textContent,/No words received/)
 assert.equal(inspect(),null)
 btn.onclick();utter.onend()
 const previous=recognizer
 previous.stop=()=>previous.onresult({results:[[{transcript:'retail'}],[{transcript:'sales'}]]})
 $('#finishVoice').onclick()
 await new Promise(setImmediate)
 previous.onend()
 assert.equal(messages.at(-1),'retail sales')
 assert.equal(messages.length,count+1)
 assert.match($('#voiceResult').textContent,/Found retail sales/)
 btn.onclick()
 console.log('Speech lifecycle fixture checks passed')
}
run().catch(e=>{console.error(e);process.exit(1)})
