const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const ui={},$=id=>ui[id]??={}
let recorder,packet,worker,stopped=0,answer,issue
class Worker{
 constructor(){worker=this}
 postMessage(m){packet=m}
 terminate(){}
}
class AudioContext{
 constructor(){this.sampleRate=48000}
 async resume(){}
 createMediaStreamSource(){return {connect(){},disconnect(){}}}
 createScriptProcessor(){return recorder={connect(){},disconnect(){}}}
 async close(){}
}
const env=vm.createContext({$,Worker,location:{protocol:'https:'},setTimeout,clearTimeout,window:{AudioContext},navigator:{mediaDevices:{getUserMedia:async()=>({getTracks:()=>[{stop(){stopped++}}]})}},endCall(){},stop(){},confirm:()=>true})
vm.runInContext(fs.readFileSync('local-voice.js','utf8'),env)
const frame=n=>recorder.onaudioprocess({inputBuffer:{getChannelData:()=>new Float32Array(2048).fill(n)}})
async function begin(){
 const r=vm.runInContext('new (voiceEngine())()',env)
 Object.assign(r,{onaudiostart(){},processing(){},onresult:e=>answer=e.results[0][0].transcript,onerror:e=>issue=e})
 await r.start();return r
}
async function run(){
 $('#localVoice').onclick();worker.onmessage({data:{ready:true}})
 let r=await begin()
 for(let i=0;i<12;i++)frame(.035)
 for(let i=0;i<32;i++)frame(0)
 assert.equal(stopped,1);assert.equal(packet.audio.length,Math.floor(44*2048/3))
 worker.onmessage({data:{id:r.id,text:'retail sales'}});assert.equal(answer,'retail sales')
 r=await begin();frame(0);r.stop();assert.equal(issue,'no-speech')
 r=await begin();frame(.03);r.stop();r.abort();worker.onmessage({data:{id:r.id,text:'late'}})
 assert.equal(answer,'retail sales');assert.equal(stopped,3)
 console.log('Local speech capture, resampling, end of speech, silence, cleanup and cancellation passed')
}
run().catch(e=>{console.error(e);process.exit(1)})
