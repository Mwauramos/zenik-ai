const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const s=fs.readFileSync('Pumba-Receptionist.html','utf8').split('<script>')[1]
const ui={},outputs=[]
const $=key=>ui[key]||(ui[key]={})
const env={console,assert,$,outputs,field:{},location:{hostname:'127.0.0.1'},stop(){},add(...args){outputs.push(args)}}
const code=s.slice(0,s.indexOf('const $='))+'let last=null;'+s.slice(s.indexOf('function tokens'),s.indexOf('function choices'))+fs.readFileSync('chat.js','utf8')
vm.runInNewContext(code+`
(async()=>{
engine.value='model'
await send('retail sales')
let calls=0
fetch=async (url,o)=>{
 calls++
 assert.equal(url,'/match')
 assert.equal(JSON.parse(o.body).context[0],7)
 return {ok:true,json:async()=>({ids:[1]})}
}
await send('extract line amounts from a scan')
assert.equal(calls,1)
assert.equal(last,docs[1])
await send('its demo')
assert.match(outputs.at(-1)[0],/Invoice/)
assert.equal(calls,1)
fetch=async()=>({ok:false})
await send('unrecognized words')
assert.match($('#status').textContent,/unavailable/)
assert.equal(last,null)
let resolve
fetch=()=>new Promise(r=>resolve=r)
let task=send('unrecognized words')
resetChat()
const count=outputs.length
resolve({ok:true,json:async()=>({ids:[2]})})
await task
assert.equal(outputs.length,count)
assert.equal(last,null)
console.log('Model fixture, fallback and stale response checks passed')
})()`,env).catch(e=>{console.error(e);process.exitCode=1})
